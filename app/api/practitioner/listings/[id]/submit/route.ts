import { hasAiSharingConsent } from '@/lib/ai-consent'
import { practitionerReceipt } from '@/lib/practitioner-agreement'
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import type { PractitionerAiRiskLevel } from '@prisma/client'
import { screenPractitionerListing } from '@/lib/practitioner-screening'
import { detectTestSignals, lookupPlaceMatch } from '@/lib/practitioner-review'
import { validateBusinessRegistrationNumber } from '@/lib/practitioner-registration'
import {
  sendPractitionerAdminActivatedEmail,
  sendPractitionerAdminFlaggedEmail,
  sendPractitionerApprovedEmail,
  sendPractitionerReviewEmail,
} from '@/lib/practitioner-emails'

function addMonths(date: Date, months: number): Date {
  const next = new Date(date)
  next.setUTCMonth(next.getUTCMonth() + months)
  return next
}

async function getListingForUser(listingId: string, userId: string) {
  return prisma.practitionerListing.findFirst({
    where: {
      id: listingId,
      practitionerAccount: { userId },
    },
    include: {
      practitionerAccount: true,
    },
  })
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const listing = await getListingForUser(params.id, session.user.id)
  if (!listing) {
    return NextResponse.json({ error: 'Listing not found.' }, { status: 404 })
  }

  if (listing.reviewStatus === 'APPROVED' && listing.status === 'ACTIVE') {
    return NextResponse.json({ error: 'Your listing is already approved.' }, { status: 400 })
  }

  const hasContact = Boolean(listing.phone || listing.websiteUrl || listing.emailPublic)
  const hasLocation = Boolean((listing.lat && listing.lng) || listing.suburbCity || listing.country)
  if (!hasContact || !hasLocation) {
    return NextResponse.json(
      { error: 'Please add contact details and a location before submitting.' },
      { status: 400 }
    )
  }

  const registrationCheck = validateBusinessRegistrationNumber(
    listing.businessRegistrationNumber,
    listing.country
  )
  if (!registrationCheck.valid) {
    return NextResponse.json({ error: registrationCheck.error }, { status: 400 })
  }

  const body = await request.json().catch(() => null)
  const receipt = practitionerReceipt(body?.agreement, 'review', session.user.id, listing.id)
  if (!receipt) {
    return NextResponse.json({ error: 'Please review and accept the current practitioner terms.' }, { status: 400 })
  }
  await prisma.consentRecord.create({ data: receipt })

  await prisma.practitionerListing.update({
    where: { id: listing.id },
    data: {
      status: 'PENDING_REVIEW',
      visibilityReason: 'AI_REVIEW_PENDING',
      reviewStatus: 'PENDING',
      reviewDecisionAt: null,
      reviewFlagReason: null,
    },
  })

  const category = await prisma.practitionerCategory.findUnique({ where: { id: listing.categoryId } })
  const subcategory = listing.subcategoryId
    ? await prisma.practitionerCategory.findUnique({ where: { id: listing.subcategoryId } })
    : null

  const hasCoordinates = Boolean(listing.lat && listing.lng)
  const hasFullAddress = Boolean(listing.addressLine1 && listing.suburbCity && listing.country)
  const hasPhone = Boolean(listing.phone)
  const hasWebsite = Boolean(listing.websiteUrl)
  const hasPublicEmail = Boolean(listing.emailPublic)

  const addressString = [listing.addressLine1, listing.suburbCity, listing.stateRegion, listing.postcode, listing.country]
    .filter(Boolean)
    .join(', ')

  const testSignals = detectTestSignals({
    displayName: listing.displayName,
    description: listing.description,
    websiteUrl: listing.websiteUrl,
    emailPublic: listing.emailPublic,
    phone: listing.phone,
    tags: listing.tags,
    address: addressString,
  })

  const placeMatch = await lookupPlaceMatch({
    displayName: listing.displayName,
    address: addressString,
    categoryName: category?.name || null,
    subcategoryName: subcategory?.name || null,
    categorySynonyms: category?.synonyms || [],
    subcategorySynonyms: subcategory?.synonyms || [],
  })

  // Never forward an OpenAI-only grant to a configurable third-party screening service.
  const allowAI = body.agreement.screeningPermission === true && !process.env.PRACTITIONER_SCREENING_WEBHOOK_URL &&
    await hasAiSharingConsent(session.user.id).catch(() => false)
  const manualReviewReasons: string[] = []
  if (!allowAI) manualReviewReasons.push('Human review required. No AI screening permission or service available.')
  if (testSignals.length > 0) {
    manualReviewReasons.push(...testSignals)
  }
  if (placeMatch.status === 'NOT_FOUND') {
    manualReviewReasons.push('No Google business listing found for the name/address.')
  }
  if (placeMatch.status === 'MISMATCH') {
    manualReviewReasons.push(placeMatch.reason)
  }
  if (placeMatch.status === 'UNKNOWN' && placeMatch.reason === 'Google returned only generic place types.') {
    manualReviewReasons.push('Google does not show this address as a business listing.')
  }

  let screening
  try {
    if (manualReviewReasons.length > 0) {
      screening = {
        riskLevel: 'MEDIUM',
        recommendedAction: 'MANUAL_REVIEW',
        reasoning: 'Listing requires manual review based on verification checks.',
        redFlags: manualReviewReasons,
        raw: { manualReviewReasons, placeMatch },
      }
    } else {
      screening = await screenPractitionerListing({
        listingId: listing.id,
        displayName: listing.displayName,
        description: listing.description,
        category: category?.name || null,
        subcategory: subcategory?.name || null,
        tags: listing.tags,
        languages: listing.languages,
        hasCoordinates,
        hasFullAddress,
        hasPhone,
        hasWebsite,
        hasPublicEmail,
        placeMatch: {
          status: placeMatch.status,
          reason: placeMatch.reason,
          placeTypes: placeMatch.placeTypes || [],
          businessStatus: placeMatch.businessStatus || null,
        },
        testSignals,
      })
    }
  } catch (error: any) {
    screening = {
      riskLevel: 'MEDIUM',
      recommendedAction: 'MANUAL_REVIEW',
      reasoning: 'Automatic review failed; manual review required.',
      raw: { error: error?.message || 'Screening error' },
    }
  }

  const aiRiskLevel = screening.riskLevel as PractitionerAiRiskLevel
  const aiReasoning = screening.reasoning
  const aiRawJson = screening.raw || null
  const needsManualReview =
    manualReviewReasons.length > 0 || screening.recommendedAction === 'MANUAL_REVIEW' || aiRiskLevel !== 'LOW'

  if (needsManualReview) {
    const updated = await prisma.practitionerListing.update({
      where: { id: listing.id },
      data: {
        status: 'HIDDEN',
        visibilityReason: allowAI && !manualReviewReasons.length ? 'AI_FLAGGED' : null,
        reviewStatus: 'FLAGGED',
        reviewFlagReason: screening.redFlags?.join('\n') || null,
        reviewDecisionAt: new Date(),
        aiRiskLevel,
        aiReasoning,
        aiRawJson,
      },
    })

    await prisma.practitionerModerationLog.create({
      data: {
        listingId: listing.id,
        action: 'HIDE',
        reason: `Human review required. ${aiReasoning}`,
      },
    })

    sendPractitionerReviewEmail({
      practitionerAccountId: listing.practitionerAccountId,
      listingId: listing.id,
      toEmail: listing.practitionerAccount.contactEmail,
      displayName: listing.displayName,
    })
    sendPractitionerAdminFlaggedEmail({
      listingId: listing.id,
      displayName: listing.displayName,
      riskLevel: aiRiskLevel,
      reasoning: aiReasoning,
    })

    return NextResponse.json({ listing: updated, reviewStatus: 'FLAGGED' })
  }

  const now = new Date()
  const trialEnd = addMonths(now, 6)

  const updated = await prisma.practitionerListing.update({
    where: { id: listing.id },
    data: {
      status: 'ACTIVE',
      visibilityReason: 'TRIAL_ACTIVE',
      reviewStatus: 'APPROVED',
      reviewDecisionAt: new Date(),
      aiRiskLevel,
      aiReasoning,
      aiRawJson,
    },
  })

  await prisma.practitionerListingSubscription.upsert({
    where: { listingId: listing.id },
    create: {
      listingId: listing.id,
      status: 'TRIALING',
      trialStartAt: now,
      trialEndAt: trialEnd,
      currentPeriodStart: now,
      currentPeriodEnd: trialEnd,
    },
    update: {
      status: 'TRIALING',
      trialStartAt: now,
      trialEndAt: trialEnd,
      currentPeriodStart: now,
      currentPeriodEnd: trialEnd,
    },
  })

  await prisma.practitionerModerationLog.create({
    data: {
      listingId: listing.id,
      action: 'APPROVE',
      reason: 'Auto-approved by AI',
    },
  })

  sendPractitionerApprovedEmail({
    practitionerAccountId: listing.practitionerAccountId,
    listingId: listing.id,
    toEmail: listing.practitionerAccount.contactEmail,
    displayName: listing.displayName,
    slug: updated.slug,
  })
  sendPractitionerAdminActivatedEmail({
    listingId: listing.id,
    displayName: listing.displayName,
    slug: updated.slug,
  })

  return NextResponse.json({ listing: updated, reviewStatus: 'APPROVED' })
}
