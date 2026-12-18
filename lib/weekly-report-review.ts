import { readHealthSetupRoutine } from './health-setup-routine'
import { interactionReviewMatches, knownInteractionCautions } from './interaction-review'

type Goal = { name: string; category: string; currentRating: number }
type Product = { id: string; name: string; dosage: string; timing: string[] }
type SavedReview = { analysisData: unknown; supplementsAnalyzed: unknown; medicationsAnalyzed: unknown }
type Item = { name: string; reason: string }
const text = (v: unknown) => typeof v === 'string' ? v.trim() : ''
const list = (v: unknown) => Array.isArray(v) ? v.map(text).filter(Boolean) : []
const number = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? v : null

function ageOn(date: string, today: string) {
  const birth = date.slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth) || birth > today || !Number.isFinite(Date.parse(birth)) ||
      new Date(birth).toISOString().slice(0, 10) !== birth) return null
  return Number(today.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(today.slice(5) < birth.slice(5))
}

// The caller orders by updatedAt DESC. Never forward whole hidden records,
// identifiers, birth dates, contact details, photos or uploaded documents.
export function weeklyIntake(user: {
  healthGoals: Goal[]; supplements: Product[]; medications: Product[]
  gender: string | null; weight: number | null; height: number | null; bodyType: string | null
  exerciseFrequency: string | null; exerciseTypes: string[]
}, today: string, saved: SavedReview | null) {
  const rows = user.healthGoals
  function snapshot(name: string) {
    const row = rows.find(g => g.name === name)
    if (!row) return {}
    const data = JSON.parse(row.category)
    if (!data || typeof data !== 'object') throw new Error('Invalid Health Setup record')
    return data
  }
  const routine = readHealthSetupRoutine(rows)
  const product = (p: Product) => ({
    name: p.name, dosage: p.dosage, timing: p.timing, scheduleInfo: routine.schedules[p.id] || null,
  })
  const supplements = user.supplements.map(product)
  const medications = user.medications.map(product)
  const matched = interactionReviewMatches(saved, supplements, medications)
  const review: any = matched ? saved?.analysisData : null
  const cautions = knownInteractionCautions(supplements, medications)
  const names = new Set([...supplements, ...medications].map(p => p.name.toLowerCase().trim()))
  for (const pair of Array.isArray(review?.interactions) ? review.interactions : []) {
    const a = text(pair?.substance1), b = text(pair?.substance2)
    if (!names.has(a.toLowerCase()) || !names.has(b.toLowerCase()) || !text(pair.description)) continue
    if (cautions.some(c => [c.substance1,c.substance2].includes(a) && [c.substance1,c.substance2].includes(b))) continue
    cautions.push({
      substance1: a, substance2: b, severity: pair.severity === 'high' ? 'high' : 'medium',
      description: text(pair.description),
      recommendation: 'Ask your pharmacist or prescriber about this combination before making changes.',
    })
  }
  cautions.sort((a,b) => Number(b.severity === 'high') - Number(a.severity === 'high'))
  const goal = snapshot('__PRIMARY_GOAL__')
  const diet = snapshot('__DIET_PREFERENCE__')
  const situations = snapshot('__HEALTH_SITUATIONS_DATA__')
  const blood = snapshot('__BLOOD_RESULTS_DATA__')
  const allergy = snapshot('__ALLERGIES_DATA__')
  if (allergy.allergies != null && (!Array.isArray(allergy.allergies) || allergy.allergies.some((v: unknown) => typeof v !== 'string'))) {
    throw new Error('Invalid allergy list')
  }
  const goals = rows.filter((g,i) => g.name.trim() && !g.name.startsWith('__') && rows.findIndex(r => r.name === g.name) === i)
    .map(g => ({ name: g.name, rating: g.currentRating }))
  if (!goals.length || !user.gender || !user.height || !user.weight) throw new Error('Health Setup changed')
  return {
    profile: {
      gender: user.gender, ageYears: ageOn(text(snapshot('__PROFILE_INFO_DATA__').dateOfBirth), today),
      weightKg: user.weight, heightCm: user.height, bodyType: user.bodyType,
      exerciseFrequency: user.exerciseFrequency, exerciseTypes: user.exerciseTypes, exerciseDurations: routine.exerciseDurations,
    },
    goals, issues: list(snapshot('__SELECTED_ISSUES__')),
    primaryGoal: {
      goalChoice: text(goal.goalChoice), goalIntensity: text(goal.goalIntensity),
      goalTargetWeightKg: number(goal.goalTargetWeightKg), goalTargetWeightUnit: text(goal.goalTargetWeightUnit),
      goalPaceKgPerWeek: number(goal.goalPaceKgPerWeek), goalCalorieTarget: number(goal.goalCalorieTarget),
      goalMacroMode: text(goal.goalMacroMode), goalMacroSplit: goal.goalMacroSplit ? {
        proteinPct: number(goal.goalMacroSplit.proteinPct), carbPct: number(goal.goalMacroSplit.carbPct), fatPct: number(goal.goalMacroSplit.fatPct),
      } : null,
      goalFiberTarget: number(goal.goalFiberTarget), goalSugarMax: number(goal.goalSugarMax),
      hydrationTargetMl: number(snapshot('__HYDRATION_GOAL__').targetMl),
    },
    dietTypes: list(diet.dietTypes ?? (Array.isArray(diet.dietType) ? diet.dietType : [diet.dietType])),
    healthSituations: situations.skipped ? null : {
      healthIssues: text(situations.healthIssues), healthProblems: text(situations.healthProblems), additionalInfo: text(situations.additionalInfo),
    },
    bloodResults: blood.skipped ? null : { notes: text(blood.notes), linkedReports: list(blood.reportIds).length },
    allergies: list(allergy.allergies), diabetesType: text(allergy.diabetesType),
    supplements, medications,
    interactionReview: {
      current: review?.reviewVersion === 2 && review.reviewComplete === true && Array.isArray(review.interactions),
      cautions,
    },
  }
}
type Intake = ReturnType<typeof weeklyIntake>

// Each populated topic needs an observable explanation in the finished report.
// Keep the mapping server-side so generated text cannot redirect an item.
export function reviewTopics(input: Intake) {
  const topics: Record<string, string> = { profile: 'overview' }
  if (Object.values(input.primaryGoal).some(v => v !== null && v !== '')) topics.primaryGoal = 'overview'
  if (input.dietTypes.length) topics.dietTypes = 'nutrition'
  if (input.allergies.length) topics.allergies = 'nutrition'
  if (input.diabetesType) topics.diabetesType = 'overview'
  if (input.profile.exerciseTypes.length || input.profile.exerciseFrequency || Object.keys(input.profile.exerciseDurations).length) topics.exerciseRoutine = 'exercise'
  if (input.bloodResults?.notes || input.bloodResults?.linkedReports) topics.bloodResults = 'labs'
  for (const [key,value] of Object.entries(input.healthSituations || {})) if (value) topics[key] = 'overview'
  input.goals.forEach((_,i) => { topics['goals[' + i + ']'] = 'overview' })
  input.issues.forEach((issue,i) => {
    if (!input.goals.some(g => g.name.toLowerCase() === issue.toLowerCase())) topics['issues[' + i + ']'] = 'overview'
  })
  for (const key of ['medications','supplements'] as const) {
    input[key].forEach((_,i) => { topics[key + '[' + i + ']'] = key })
  }
  return topics
}

export function finishWeeklyReview(payload: any, input: Pick<Intake,'interactionReview'> & Record<'medications'|'supplements', {name:string}[]>, sectionKeys: readonly string[], topics: Record<string,string>) {
  const validItem = (v: any): v is Item => !!text(v?.name) && !!text(v?.reason)
  const validList = (v: any) => Array.isArray(v) && v.every(validItem)
  if (!text(payload?.summary) || !validList(payload.wins) || !validList(payload.gaps) ||
      !sectionKeys.every(key => ['working','suggested','avoid'].every(bucket => validList(payload.sections?.[key]?.[bucket])))) {
    throw new Error('Incomplete report')
  }
  const reviewed = payload.setupReview
  if (!reviewed || Object.keys(reviewed).length !== Object.keys(topics).length) throw new Error('Incomplete setup review')
  const sections = payload.sections
  for (const [key, section] of Object.entries(topics)) {
    const item = reviewed[key]
    if (!validItem(item)) throw new Error('Missing setup topic')
    const match = /^(medications|supplements)\[(\d+)\]$/.exec(key)
    const product = match ? input[match[1] as 'medications'|'supplements'][Number(match[2])] : null
    if (product && text(item.name).toLowerCase() !== product.name.trim().toLowerCase()) throw new Error('Incorrect product')
    sections[section].suggested.push({ name: product ? 'Review ' + product.name : item.name, reason: item.reason })
  }
  // Keep old web clients from synthesizing product benefits when this bucket is empty.
  for (const kind of ['medications','supplements'] as const) {
    sections[kind].working = input[kind].length ? [{
      name: 'Your ' + kind + ' list',
      reason: 'You recorded ' + input[kind].length + ' item(s) for review. This list alone cannot tell us how well they work or whether they are safe together.',
    }] : []
  }
  const { current, cautions } = input.interactionReview
  const safetySection = input.medications.length ? sections.medications : sections.supplements
  const warnings = cautions.map(c => ({
    name: c.substance1 + ' + ' + c.substance2,
    reason: c.description + ' ' + c.recommendation,
  }))
  if (input.medications.length + input.supplements.length > 0) {
    const reminder = {
      name: current ? 'Review your list with a pharmacist' : 'Interaction check needed',
      reason: (current ? 'An interaction check can miss risks.' : 'There is no complete check matching this list and schedule.') +
        ' Ask a pharmacist or prescriber to check the full list before changing anything.',
    }
    safetySection.avoid.unshift(...warnings, reminder)
    if (warnings.length || !current) {
      const first = warnings[0] || reminder
      payload.gaps.unshift(first)
      payload.summary = first.name + ' — ' + first.reason + '\n' + payload.summary
    }
  }
  return { summary: payload.summary, wins: payload.wins, gaps: payload.gaps, sections }
}

export function weeklyReportFormat(topics: Record<string,string>, sectionKeys: readonly string[]) {
  const object = (properties: Record<string, unknown>) => ({
    type: 'object', additionalProperties: false, properties, required: Object.keys(properties),
  })
  const words = { type: 'string' }
  const item = object({ name: words, reason: words })
  const items = { type: 'array', items: item }
  const section = object({ working: items, suggested: items, avoid: items })
  return {
    type: 'json_schema',
    json_schema: {
      name: 'weekly_health_report', strict: true,
      schema: object({
        summary: words, wins: items, gaps: items,
        setupReview: object(Object.fromEntries(Object.keys(topics).map(key => [key,item]))),
        sections: object(Object.fromEntries(sectionKeys.map(key => [key,section]))),
      }),
    },
  }
}
