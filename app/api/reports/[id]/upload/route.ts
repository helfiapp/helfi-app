/**
 * API Route: POST /api/reports/[id]/upload
 * Handles encrypted file upload
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { reportPermissionText } from '@/lib/report-consent';
import { put } from '@/lib/object-storage';
import { createAuditEvent } from '@/lib/audit';
import { AuditEventType } from '@prisma/client';
import { encryptBuffer } from '@/lib/file-encryption';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const reportId = params.id;

    // Get report
    const report = await prisma.report.findUnique({
      where: { id: reportId },
      include: { consentRecord: true },
    });

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    // Verify ownership
    if (report.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const consent = report.consentRecord;
    if (!consent || consent.userId !== user.id || consent.consentText !== reportPermissionText(report.isPasswordProtected) ||
        (report.isPasswordProtected && (!consent.passwordConsent || !consent.decryptionConsent))) {
      return NextResponse.json({ error: 'Please confirm permission for a new upload.' }, { status: 403 });
    }
    if (report.status !== 'PENDING' || report.originalDeletedAt || (report.metadata as any)?.encrypted) {
      return NextResponse.json({ error: 'Please start a new upload.' }, { status: 409 });
    }

    // Get file from form data
    // NextRequest.formData() returns a standard web FormData, but type
    // definitions can vary between runtimes and cause build-time TS errors.
    // Cast to `any` here to preserve runtime behavior without changing logic.
    const formData: any = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.name !== report.originalFileName || file.size !== report.fileSize) {
      return NextResponse.json({ error: 'Select the same file or start a new upload.' }, { status: 400 });
    }
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (!fileBuffer.subarray(0, 1024).includes('%PDF-')) {
      return NextResponse.json({ error: 'Only PDF files are allowed.' }, { status: 400 });
    }
    const encryptedPayload = encryptBuffer(fileBuffer);

    const blob = await put(report.s3Key, encryptedPayload.encrypted, {
      access: 'public',
      contentType: 'application/octet-stream',
      addRandomSuffix: false, // Use our custom path
    });

    // Update report with blob URL and pathname
    await prisma.report.update({
      where: { id: reportId },
      data: {
        s3Key: blob.pathname, // Store blob pathname for deletion
        // Store blob URL in metadata for retrieval
        metadata: {
          ...(report.metadata as any),
          blobUrl: blob.url,
          blobPathname: blob.pathname,
          encrypted: true,
          encryption: {
            algorithm: 'aes-256-gcm',
            iv: encryptedPayload.iv,
            tag: encryptedPayload.tag,
          },
          originalMimeType: report.mimeType || 'application/pdf',
        },
      },
    });

    await createAuditEvent({
      reportId,
      userId: user.id,
      eventType: AuditEventType.PDF_UPLOADED,
      eventDescription: 'Encrypted PDF uploaded',
    });

    return NextResponse.json({
      success: true,
      reportId: report.id,
    });
  } catch {
    console.error('❌ Upload error.');
    return NextResponse.json(
      {
        error: 'Failed to upload file',
      },
      { status: 500 }
    );
  }
}
