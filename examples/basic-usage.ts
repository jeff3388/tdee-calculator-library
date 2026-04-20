/**
 * Basic usage examples for @twjojo/tdee-calculator-library
 */

import { calculateBMR, calculateTDEE, calculateMacros, fullCalculation } from '../src/index'

// ─── Example 1: Step-by-step calculation ──────────────────────────────────────

console.log('=== Example 1: Step-by-step ===')

const bmr = calculateBMR({
  weightKg: 68,
  heightCm: 170,
  ageYears: 30,
  sex: 'female',
  formula: 'mifflin-st-jeor',
})
console.log('BMR:', bmr.kcal, 'kcal/day')
// → BMR: 1489 kcal/day

const tdee = calculateTDEE({
  bmr: bmr.kcal,
  activityLevel: 'moderate',
})
console.log('TDEE:', tdee.kcal, 'kcal/day')
console.log('Activity:', tdee.descriptionZh)
// → TDEE: 2307 kcal/day
// → Activity: 中度活動，每週運動 3–5 次

const macros = calculateMacros({
  tdeeKcal: tdee.kcal,
  goal: 'weight-loss',
  weightKg: 68,
})
console.log('\nWeight-loss targets:')
console.log('  Calories:', macros.targetKcal, 'kcal')
console.log('  Protein:', macros.protein_g, 'g')
console.log('  Carbs:', macros.carbs_g, 'g')
console.log('  Fat:', macros.fat_g, 'g')

// ─── Example 2: Full pipeline ─────────────────────────────────────────────────

console.log('\n=== Example 2: Full pipeline ===')

const result = fullCalculation({
  weightKg: 75,
  heightCm: 178,
  ageYears: 28,
  sex: 'male',
  activityLevel: 'active',
  goal: 'muscle-gain',
})

console.log('BMR:', result.bmr.kcal, 'kcal')
console.log('TDEE:', result.tdee.kcal, 'kcal')
console.log('Target (muscle gain):', result.macros.targetKcal, 'kcal')
console.log('Protein:', result.macros.protein_g, 'g')

// ─── Example 3: Compare formulas ─────────────────────────────────────────────

console.log('\n=== Example 3: Formula comparison ===')

const baseParams = { weightKg: 70, heightCm: 175, ageYears: 35, sex: 'male' as const }

const formulas = ['mifflin-st-jeor', 'harris-benedict', 'harris-benedict-revised'] as const
for (const formula of formulas) {
  const r = calculateBMR({ ...baseParams, formula })
  console.log(`${formula}: ${r.kcal} kcal/day`)
}
// Typical output (male, 70kg, 175cm, 35y):
// mifflin-st-jeor: 1,736 kcal
// harris-benedict: 1,773 kcal
// harris-benedict-revised: 1,754 kcal

// ─── Example 4: Activity levels ───────────────────────────────────────────────

console.log('\n=== Example 4: TDEE at all activity levels ===')

const bmr2 = calculateBMR({ weightKg: 65, heightCm: 165, ageYears: 32, sex: 'female' })
const levels = ['sedentary', 'light', 'moderate', 'active', 'very-active', 'athlete'] as const

for (const level of levels) {
  const t = calculateTDEE({ bmr: bmr2.kcal, activityLevel: level })
  console.log(`${level.padEnd(12)} ${t.kcal} kcal  (×${t.multiplier})  ${t.descriptionZh}`)
}
