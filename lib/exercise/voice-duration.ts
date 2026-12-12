function positiveNumber(value: unknown) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

export function estimateVoiceExerciseDurationMinutes(params: {
  exerciseName?: unknown
  steps?: unknown
  caloriesKcal?: unknown
  distanceKm?: unknown
  speedKph?: unknown
}) {
  const name = String(params.exerciseName || '').toLowerCase()
  const steps = positiveNumber(params.steps)
  const caloriesKcal = positiveNumber(params.caloriesKcal)

  if (steps) {
    const stepsPerMinute = /run|jog/.test(name) ? 160 : 100
    return Math.max(1, Math.min(24 * 60, Math.round(steps / stepsPerMinute)))
  }

  if (caloriesKcal) {
    const caloriesPerMinute = /run|jog/.test(name)
      ? 10
      : /cycl|bike|ride/.test(name)
      ? 8
      : /gym|strength|weight|workout/.test(name)
      ? 7
      : 5
    return Math.max(1, Math.min(24 * 60, Math.round(caloriesKcal / caloriesPerMinute)))
  }

  const distance = positiveNumber(params.distanceKm)
  if (distance && /^walking\b/.test(name)) {
    const pace = params.speedKph ?? name.match(/^walking, (?:brisk, )?(\d+(?:\.\d+)?) km\/h$/)?.[1]
    const speed = positiveNumber(pace)
    if (!speed) return null
    const minutes = Math.round(distance * 60 / speed)
    return minutes >= 1 && minutes <= 24 * 60 ? minutes : null
  }

  return null
}
