/**
 * TDEE Calculator Library
 * Formulas based on published research — see README.md for citations
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type Sex = 'male' | 'female'

export type BMRFormula =
  | 'mifflin-st-jeor'
  | 'harris-benedict'
  | 'harris-benedict-revised'
  | 'katch-mcardle'

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very-active'
  | 'athlete'

export type Goal = 'weight-loss' | 'maintenance' | 'muscle-gain'

export interface BMROptions {
  weightKg: number
  heightCm: number
  ageYears: number
  sex: Sex
  formula?: BMRFormula
  /** Required when formula is 'katch-mcardle' */
  leanMassKg?: number
}

export interface BMRResult {
  kcal: number
  formula: BMRFormula
  inputs: BMROptions
}

export interface TDEEOptions {
  bmr: number
  activityLevel: ActivityLevel
}

export interface TDEEResult {
  kcal: number
  activityLevel: ActivityLevel
  multiplier: number
  bmr: number
  description: string
  descriptionZh: string
}

export interface MacroOptions {
  tdeeKcal: number
  goal: Goal
  weightKg: number
  /** Override default 500 kcal deficit for weight-loss */
  deficitKcal?: number
  /** Override default 300 kcal surplus for muscle-gain */
  surplusKcal?: number
}

export interface MacroResult {
  targetKcal: number
  goal: Goal
  protein_g: number
  carbs_g: number
  fat_g: number
  proteinKcal: number
  carbsKcal: number
  fatKcal: number
}

// ─── Constants ────────────────────────────────────────────────────────────────

/**
 * PAL multipliers from FAO/WHO/UNU (2001) Human Energy Requirements report.
 */
const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary:    1.2,
  light:        1.375,
  moderate:     1.55,
  active:       1.725,
  'very-active': 1.9,
  athlete:      2.2,
}

const ACTIVITY_DESCRIPTIONS: Record<ActivityLevel, { en: string; zh: string }> = {
  sedentary:    { en: 'Desk job, little or no exercise',           zh: '久坐、幾乎不運動（辦公室族）' },
  light:        { en: 'Light exercise 1–3 days/week',              zh: '輕度活動，每週運動 1–3 次' },
  moderate:     { en: 'Moderate exercise 3–5 days/week',           zh: '中度活動，每週運動 3–5 次' },
  active:       { en: 'Hard exercise 6–7 days/week',               zh: '高度活動，每週運動 6–7 次' },
  'very-active': { en: 'Physical job + hard daily exercise',       zh: '非常活躍，體力勞動 + 每天高強度運動' },
  athlete:      { en: 'Professional athlete / twice-daily training', zh: '職業運動員或每天兩次訓練' },
}

// ─── BMR ──────────────────────────────────────────────────────────────────────

/**
 * Calculate Basal Metabolic Rate (BMR).
 *
 * Default formula: Mifflin–St Jeor (1990) — most accurate for general populations.
 * Source: Mifflin MD et al. AJCN 51(2):241–247.
 */
export function calculateBMR(options: BMROptions): BMRResult {
  const { weightKg, heightCm, ageYears, sex, leanMassKg } = options
  const formula = options.formula ?? 'mifflin-st-jeor'

  let kcal: number

  switch (formula) {
    case 'mifflin-st-jeor':
      // Male:   10W + 6.25H − 5A + 5
      // Female: 10W + 6.25H − 5A − 161
      kcal = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + (sex === 'male' ? 5 : -161)
      break

    case 'harris-benedict':
      // Original Harris–Benedict (1919)
      if (sex === 'male') {
        kcal = 66.5 + 13.75 * weightKg + 5.003 * heightCm - 6.755 * ageYears
      } else {
        kcal = 655.1 + 9.563 * weightKg + 1.850 * heightCm - 4.676 * ageYears
      }
      break

    case 'harris-benedict-revised':
      // Roza & Shizgal revision (1984)
      if (sex === 'male') {
        kcal = 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * ageYears
      } else {
        kcal = 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.330 * ageYears
      }
      break

    case 'katch-mcardle':
      // Requires lean body mass
      if (leanMassKg === undefined) {
        throw new Error('katch-mcardle formula requires leanMassKg')
      }
      kcal = 370 + 21.6 * leanMassKg
      break

    default:
      throw new Error(`Unknown formula: ${formula}`)
  }

  return {
    kcal: Math.round(kcal),
    formula,
    inputs: options,
  }
}

// ─── TDEE ─────────────────────────────────────────────────────────────────────

/**
 * Calculate Total Daily Energy Expenditure (TDEE) by applying PAL multiplier to BMR.
 *
 * Activity multipliers from FAO/WHO/UNU (2001) Human Energy Requirements.
 */
export function calculateTDEE(options: TDEEOptions): TDEEResult {
  const { bmr, activityLevel } = options
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel]
  const desc = ACTIVITY_DESCRIPTIONS[activityLevel]

  return {
    kcal: Math.round(bmr * multiplier),
    activityLevel,
    multiplier,
    bmr,
    description: desc.en,
    descriptionZh: desc.zh,
  }
}

// ─── Macros ───────────────────────────────────────────────────────────────────

/**
 * Calculate calorie target and macronutrient split for a given goal.
 *
 * Protein targets based on:
 * - Weight loss: 2.0 g/kg — Phillips & Van Loon (2011) to preserve lean mass
 * - Maintenance: 1.6 g/kg — Morton et al. meta-analysis (2018)
 * - Muscle gain: 1.6 g/kg — same source
 *
 * Fat minimum: 0.8 g/kg (hormonal function baseline)
 * Remaining calories from carbohydrates.
 */
export function calculateMacros(options: MacroOptions): MacroResult {
  const { tdeeKcal, goal, weightKg } = options
  const deficitKcal = options.deficitKcal ?? 500
  const surplusKcal = options.surplusKcal ?? 300

  let targetKcal: number
  let proteinPerKg: number

  switch (goal) {
    case 'weight-loss':
      targetKcal = tdeeKcal - deficitKcal
      proteinPerKg = 2.0  // higher protein preserves lean mass during deficit
      break
    case 'maintenance':
      targetKcal = tdeeKcal
      proteinPerKg = 1.6
      break
    case 'muscle-gain':
      targetKcal = tdeeKcal + surplusKcal
      proteinPerKg = 1.6
      break
  }

  const protein_g = Math.round(proteinPerKg * weightKg)
  const fat_g     = Math.round(Math.max(0.8 * weightKg, targetKcal * 0.25 / 9)) // min 0.8g/kg
  const proteinKcal = protein_g * 4
  const fatKcal     = fat_g * 9
  const carbsKcal   = Math.max(0, targetKcal - proteinKcal - fatKcal)
  const carbs_g     = Math.round(carbsKcal / 4)

  return {
    targetKcal: Math.round(targetKcal),
    goal,
    protein_g,
    carbs_g,
    fat_g,
    proteinKcal,
    carbsKcal,
    fatKcal,
  }
}

// ─── Convenience ──────────────────────────────────────────────────────────────

/**
 * Full pipeline: weight + height + age + sex + activity → TDEE + macros in one call.
 */
export function fullCalculation(params: {
  weightKg: number
  heightCm: number
  ageYears: number
  sex: Sex
  activityLevel: ActivityLevel
  goal: Goal
  formula?: BMRFormula
}) {
  const bmrResult  = calculateBMR({ ...params })
  const tdeeResult = calculateTDEE({ bmr: bmrResult.kcal, activityLevel: params.activityLevel })
  const macros     = calculateMacros({ tdeeKcal: tdeeResult.kcal, goal: params.goal, weightKg: params.weightKg })

  return { bmr: bmrResult, tdee: tdeeResult, macros }
}
