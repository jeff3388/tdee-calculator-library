# TDEE Calculator Library

A zero-dependency TypeScript/JavaScript library for calculating **Total Daily Energy Expenditure (TDEE)** using published equations, with support for multiple formulas, activity level coefficients, and goal-based calorie adjustments.

Designed for health and fitness web applications, nutrition trackers, and research tools.

> Used in production at [metabolab.tw TDEE Calculator](https://metabolab.tw/calculators/tdee)

---

## Why This Exists

Most TDEE calculator implementations:
- Use a single hardcoded formula without letting users choose
- Don't document the scientific source of their coefficients
- Mix BMR calculation with goal adjustment logic (hard to test)
- Lack TypeScript types

This library separates concerns cleanly: BMR calculation → activity multiplier → goal adjustment. Every coefficient is documented with its source paper.

---

## Features

- **Multiple BMR formulas**: Mifflin–St Jeor (recommended), Harris–Benedict (original + revised), Katch–McArdle (lean mass-based)
- **Activity level coefficients**: 6 levels from sedentary to athlete, with Taiwan HPA description mapping
- **Goal adjustments**: weight loss, maintenance, muscle gain with configurable deficit/surplus
- **Macro split calculator**: protein/carbs/fat ratios for each goal
- **Zero dependencies**: pure TypeScript, works in browser and Node.js
- **Fully typed**: TypeScript interfaces for all inputs and outputs
- **Tested**: unit tests for all formula implementations against published reference values

---

## Installation

```bash
npm install @twjojo/tdee-calculator-library
```

Or use directly in the browser:

```html
<script type="module">
  import { calculateTDEE } from 'https://cdn.jsdelivr.net/npm/@twjojo/tdee-calculator-library/dist/index.js'
</script>
```

---

## Quick Start

```typescript
import { calculateBMR, calculateTDEE, calculateMacros } from '@twjojo/tdee-calculator-library'

// Step 1: Calculate BMR (Basal Metabolic Rate)
const bmr = calculateBMR({
  weightKg: 68,
  heightCm: 170,
  ageYears: 30,
  sex: 'female',
  formula: 'mifflin-st-jeor',  // recommended default
})
// → { kcal: 1,489, formula: 'mifflin-st-jeor', ... }

// Step 2: Apply activity multiplier → TDEE
const tdee = calculateTDEE({
  bmr: bmr.kcal,
  activityLevel: 'moderate',  // 3x/week exercise
})
// → { kcal: 2,307, activityLevel: 'moderate', multiplier: 1.55, ... }

// Step 3: Goal-based calorie targets
const macros = calculateMacros({
  tdeeKcal: tdee.kcal,
  goal: 'weight-loss',
  weightKg: 68,
})
// → { targetKcal: 1,807, protein_g: 136, carbs_g: 181, fat_g: 60 }
```

---

## API Reference

### `calculateBMR(options)`

Calculates Basal Metabolic Rate.

```typescript
interface BMROptions {
  weightKg: number
  heightCm: number
  ageYears: number
  sex: 'male' | 'female'
  formula?: 'mifflin-st-jeor' | 'harris-benedict' | 'harris-benedict-revised' | 'katch-mcardle'
  leanMassKg?: number  // required for katch-mcardle formula
}

interface BMRResult {
  kcal: number
  formula: string
  inputs: BMROptions
}
```

**Formula reference values (female, 68kg, 170cm, 30y):**

| Formula | Result |
|---------|--------|
| Mifflin–St Jeor | 1,489 kcal |
| Harris–Benedict (original) | 1,519 kcal |
| Harris–Benedict (revised) | 1,493 kcal |

---

### `calculateTDEE(options)`

Applies Physical Activity Level (PAL) multiplier to BMR.

```typescript
interface TDEEOptions {
  bmr: number
  activityLevel: ActivityLevel
}

type ActivityLevel =
  | 'sedentary'      // BMR × 1.2  — desk job, no exercise
  | 'light'          // BMR × 1.375 — light exercise 1–3x/week
  | 'moderate'       // BMR × 1.55  — moderate exercise 3–5x/week
  | 'active'         // BMR × 1.725 — hard exercise 6–7x/week
  | 'very-active'    // BMR × 1.9   — physical job + hard exercise
  | 'athlete'        // BMR × 2.0–2.4 — professional athlete / twice daily

interface TDEEResult {
  kcal: number
  activityLevel: ActivityLevel
  multiplier: number
  bmr: number
}
```

---

### `calculateMacros(options)`

Returns calorie target and macro split for a given goal.

```typescript
interface MacroOptions {
  tdeeKcal: number
  goal: 'weight-loss' | 'maintenance' | 'muscle-gain'
  weightKg: number
  deficitKcal?: number  // default: 500 for weight-loss
  surplusKcal?: number  // default: 300 for muscle-gain
}

interface MacroResult {
  targetKcal: number
  protein_g: number   // 2.0 g/kg for weight-loss, 1.6 g/kg for others
  carbs_g: number
  fat_g: number
  fatKcal: number
  carbsKcal: number
  proteinKcal: number
}
```

---

## Scientific Basis

### BMR Formulas

**Mifflin–St Jeor (1990) — Recommended**
```
Male:   BMR = 10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5
Female: BMR = 10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161
```
> Mifflin MD et al. (1990). "A new predictive equation for resting energy expenditure in healthy individuals." *American Journal of Clinical Nutrition* 51(2):241–247.

**Harris–Benedict (1919, revised 1984)**
```
Male:   BMR = 88.362 + (13.397 × kg) + (4.799 × cm) − (5.677 × age)
Female: BMR = 447.593 + (9.247 × kg) + (3.098 × cm) − (4.330 × age)
```
> Harris JA, Benedict FG. (1919). *A Biometric Study of Human Basal Metabolism.* PNAS 4(12):370–373.  
> Roza AM, Shizgal HM. (1984). "The Harris Benedict equation reevaluated." *AJCN* 40(1):168–182.

**Katch–McArdle (lean mass-based)**
```
BMR = 370 + (21.6 × lean body mass in kg)
```
> Katch FI, McArdle WD. (1975). *Nutrition, Weight Control, and Exercise.* Houghton Mifflin.

### Activity Multipliers

PAL (Physical Activity Level) values based on:
> FAO/WHO/UNU. (2001). *Human Energy Requirements: Report of a Joint FAO/WHO/UNU Expert Consultation.* Food and Agriculture Organization.

| Level | PAL | Description (Taiwan HPA wording) |
|-------|-----|----------------------------------|
| sedentary | 1.2 | 久坐、幾乎不運動（辦公室族、無運動習慣） |
| light | 1.375 | 輕度活動（每週運動 1–3 次、散步為主） |
| moderate | 1.55 | 中度活動（每週運動 3–5 次） |
| active | 1.725 | 高度活動（每週運動 6–7 次、較高強度） |
| very-active | 1.9 | 非常活躍（體力勞動工作 + 每天運動） |
| athlete | 2.0–2.4 | 職業運動員或兩次日訓練 |

---

## Development

```bash
git clone https://github.com/twjojo/tdee-calculator-library
cd tdee-calculator-library
npm install
npm test
npm run build
```

---

## Health Disclaimer

**This library is for educational and informational purposes only. TDEE estimates have an accuracy range of ±10–15% for most individuals. The calculated values do not constitute medical or nutritional advice. Individuals with specific health conditions should consult a registered dietitian or physician before adjusting caloric intake.**

---

## Related

- [taiwan-health-standards](https://github.com/twjojo/taiwan-health-standards) — official Taiwan BMI, blood pressure, blood sugar reference values
- [Interactive TDEE Calculator with activity level explanations at metabolab.tw](https://metabolab.tw/calculators/tdee)

---

## License

[MIT](LICENSE) — free to use, modify, and embed in commercial projects.
