# Clinician & Native Burmese Review Checklist

Release-readiness checklist consolidating all provisional clinical warning rules and unreviewed / machine-drafted Burmese strings across the backend and frontend.

---

## 1. Provisional Clinical Rules (Clinician Sign-Off Required)

### 1.1 Numeric & Cross-Answer Warning Rules (`organ-track-be/app/Services/NumericWarningService.php`, `WarningFactory.php`)

- [ ] **Paracetamol & Painkillers (`ACT-PAIN-01`, `ACT-PAIN-02`, `ACT-PAIN-02B`):**
  - [ ] `ACT-PAIN-02B#901` (`see_soon`): Doubling paracetamol-containing cold/flu/pain products.
  - [ ] `ACT-PAIN-02#902` (`see_soon` / `watch`): Paracetamol dosing caution — isolated weight `< 50 kg` without other risks emits calm `watch` (adjusted Phase 1); `< 50 kg` or liver/kidney condition (`fatty_liver`, `cirrhosis`, `hepatitis_b`, `hepatitis_c`, `kidney_disease`) or regular/heavy alcohol (`ACT-ALC-01 >= 3`, `ACT-ALC-02 >= 5`, or profile `alcohol.status === "current"`) with liver/kidney/alcohol risks emits `see_soon`.
  - [ ] `ACT-PAIN-01#901` (`see_soon`): NSAID use in pregnancy `>= 20` weeks (or unknown weeks).
  - [ ] `ACT-PAIN-01#902` (`watch`): NSAID use in pregnancy `< 20` weeks.
  - [ ] `ACT-PAIN-01#904` (`watch`): NSAID use when pregnancy status is `"unknown"` (female user without known status).
  - [ ] `ACT-PAIN-01#903` (`watch`): NSAID use alongside profile risk conditions (`gastritis_ulcer`, `heart_attack`, `heart_failure`, `irregular_heartbeat`, `high_bp`, `stroke`, `fatty_liver`, `cirrhosis`, `hepatitis_b`, `hepatitis_c`, `kidney_disease`, `bleeding`, `asthma`).
- [ ] **Sleep Position (`ACT-SLEEP-04`):**
  - [ ] `ACT-SLEEP-04#901` / `#902` (`watch`): Late-pregnancy (`>= 28` weeks) calm side-sleep guidance when user selects back-sleeping or unsure.
- [ ] **Weight, BMI & Waist (`TREND-WEIGHT-01`, `TREND-WEIGHT-01B`, `TREND-WAIST-01`):**
  - [ ] `TREND-WEIGHT-01#901` (`within_2_weeks`): Unexplained `> 5%` weight drop within 6 months (skipped when pregnant).
  - [ ] `TREND-WEIGHT-01#902` (`urgent_today`): Very low BMI `< 16.0`.
  - [ ] `TREND-WEIGHT-01#903` (`see_soon`): Low BMI `< 17.0`.
  - [ ] `TREND-WEIGHT-01#904` (`see_soon`): BMI `>= 23.0` combined with waist `> height/2` or metabolic comorbidity.
  - [ ] `TREND-WEIGHT-01B#1` (`WarningFactory::SIGN_LABELS`): Sudden weight gain over a few days alongside heart failure.
  - [ ] `TREND-WAIST-01#901` (`watch`): Waist `> height/2` (when not already covered by `TREND-WEIGHT-01#904`).
- [ ] **Blood Pressure (`TREND-BP-01A`, `TREND-BP-01B`, `TREND-BP-01C`, `TREND-BP-01D`):**
  - [ ] `TREND-BP-01A#901` (`watch`): No BP reading recorded in `>= 40` age group (or unknown age) without a profile BP within 365 days.
  - [ ] `TREND-BP-01B#901` (`urgent_today`): Severe hypertension `>= 180/120 mmHg` without red-flag symptoms (`TREND-BP-01C`).
  - [ ] `TREND-BP-01B#902` (`urgent_today`): Pregnancy BP `>= 140/90 mmHg`.
  - [ ] `TREND-BP-01B#903` (`see_soon`): Pregnancy home BP `>= 135/85 mmHg`.
  - [ ] `TREND-BP-01B#904` (`see_soon`) / `#905` (`watch`): Elevated home (`135/85`, or `145/85` for age `>= 80` with known high BP) or clinic (`140/90`, or `150/90` for age `>= 80` with known high BP) BP across check-ins vs. single day.
  - [ ] `TREND-BP-01B#906` (`watch`): Low BP `< 90/60 mmHg` (when `TREND-BP-01D#2` not already triggered).
  - [ ] `TREND-BP-01D#2` (`WarningFactory::SIGN_LABELS`): Standing dizziness/falling prompt for orthostatic BP check.
- [ ] **Blood Sugar & HbA1c (`TREND-SUGAR-01A`, `TREND-SUGAR-01B`, `TREND-SUGAR-01R`, `TREND-SUGAR-01C`, `TREND-SUGAR-02`, `TREND-SUGAR-02B`):**
  - [ ] `TREND-SUGAR-01A#901` (`watch`): Prompt to confirm home blood sugar testing schedule with doctor.
  - [ ] `TREND-SUGAR-01R#902` (`urgent_today`): Severe hypoglycaemia `< 54 mg/dL`.
  - [ ] `TREND-SUGAR-01R#903` (`see_soon`): Low blood sugar `< 70 mg/dL`.
  - [ ] `TREND-SUGAR-01R#904` (`watch`): Elevated reading during pregnancy (refer to personal targets).
  - [ ] `TREND-SUGAR-01R#905` (`see_soon`) / `#906` (`watch`): Above target (`> 130 mg/dL` fasting, `>= 180 mg/dL` non-fasting) across check-ins vs. single day without DKA symptoms (`TREND-SUGAR-01C`).
  - [ ] `TREND-SUGAR-02#901` (`watch`): Prompt to request HbA1c test at least twice yearly.
  - [ ] `TREND-SUGAR-02B#902` (`see_soon`, `> 7.0%`) / `#903` (`watch`, `>= 6.5%`), including pregnancy / anaemia / thalassaemia / kidney / liver accuracy caveat.
- [ ] **Mood Screening (`MOOD-PHQ-01`, `MOOD-GAD-01`):**
  - [ ] `MOOD-PHQ-01#901` & `MOOD-GAD-01#901` (`see_soon`): PHQ-2 / GAD-2 score `>= 3/6`, plus support-line note (`192` emergency number in `checkinV3Text.js`).

### 1.2 Warning Signs & Open Signs (`SIGN-*` in `check_in_bank.json`, `check_in_overlay.json`, `config/check_in.php`)

- [ ] Review all `SIGN-*` sweep items (`SIGN-SCREEN-01`) and follow-up drill chains (`SIGN-STROKE-01`, `SIGN-CHEST-01A`, `SIGN-COUGH-01A`, `SIGN-FEVER-01` / `SIGN-FEVER-01A` / `SIGN-FEVER-01B`, `SIGN-HEAT-01A`, `SIGN-PREG-01A`, `SIGN-WOMEN-02A`, etc.) and their `warning_level` mappings (`emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`).
- [ ] Review `fever_days_after = 3` (`config/check_in.php`) and `open_signs` persistence until `"I saw a doctor"` (or 30-day doctor-known snooze limited strictly to `OpenSignService::SNOOZEABLE_CODES`).
- [ ] Review `organ-track-be/app/Services/SymptomRedFlagRules.php` deterministic Symptom Tracker red-flag rules (`#1`, `#2`, `#73`, `#132`, `#135`, etc.) and all-`"Not sure"` → `Unknown` non-all-clear guard (`SymptomReportService.php`).
- [ ] **Symptom Check v2 Catalog & Triage Rules (`symptom_check_v2.json`, `SymptomTriageService.php`):** review all 15 everyday symptom topics (including `mouth_teeth` & `EYE_E4` sudden flashes / shower of new floaters) + female/male health red flags (including `breast_health`), context/profile modifier floors, `"Not sure"` emergency floor (`urgent_today`), Myanmar-specific safety cautions (dengue NSAID/*ဆေးစပ်* avoidance, steroid eye-drop caution, malaria RDT cue, leptospirosis/SJS/heat stroke), and Burmese wording (`symptomCheckV2Text.js`, `symptom_check_v2.json`).
- [ ] **New Organs Expansion (`docs/reviews/research/new-organs-research.md` — provisional):** clinician & native Burmese sign-off on **Mouth & Teeth** (`17`, common: betel quid/alcohol/toothbrushing/smoking/vaping/sweet drinks links + 8 bilingual symptom questions + full-denture `ACT-HYG-02` option `4` handling), **Eyes** (`18`, common: smoking/shade-hat `ACT-HEAT-02` `[1,2,3]`/sweet drinks/salt links + 7 bilingual symptom questions + `မြင်လွှာ` retina terminology), and **Breasts** (`19`, female: alcohol/movement/weak-smoking links + 8 bilingual symptom questions aligned with `SIGN-BREAST-01` + darker-skin phrasing + Privacy Shield card/header masking).
- [ ] **Live Emergency & ပရဟိတ Directory Phone Verification (`organ-track-fe/src/data/myanmarEmergencyDirectory.js`):** call and confirm every listed hotline, Red Cross branch, general hospital ER, and *Parahita* charity ambulance phone number is currently active and reaches the stated team before public launch (and re-check every 6 months to refresh `lastChecked`).

### 1.3 Health Profile Reading Warnings (`organ-track-fe/src/components/healthProfile/profileLogic.js` & `profileSchema.js`)

- [ ] **Blood Pressure (`bpWarning`):**
  - [ ] `"today"`: `>= 180/120 mmHg`, or `>= 140/90 mmHg` when pregnant (`yes`).
  - [ ] `"soon"`: `>= 160/100 mmHg`, or systolic `< 90 mmHg`.
- [ ] **Blood Sugar & HbA1c (`sugarWarning`):**
  - [ ] `"today"`: Fasting `< 70 mg/dL` or `>= 400 mg/dL`.
  - [ ] `"soon"`: Fasting `>= 250 mg/dL` or HbA1c `>= 10%`.
- [ ] **Total Cholesterol (`cholesterolWarning`):**
  - [ ] `"soon"`: `>= 300 mg/dL`.
- [ ] **Under-13 / Under-18 Guidance (`ageNote`, `MESSAGES.under13`, `MESSAGES.under18`):**
  - [ ] Verify age-based wording and guardian guidance.

---

## 2. Burmese Translation Files (Native Speaker & Medical Terminology Review)

### 2.1 Backend Seeders, Config & Warning Services

- [ ] `organ-track-be/database/seeders/data/check_in_overlay.json` — All check-in v3 question texts, option texts, hints, and `SIGN-*` wording.
- [ ] `organ-track-be/database/seeders/data/check_in_links.json` — Habit titles (`title_mm`) and organ-link descriptions shown on results & clinic summary.
- [ ] `organ-track-be/config/check_in.php` — Urgency level action phrases (`levels.*.mm`: `emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`).
- [ ] `organ-track-be/app/Services/NumericWarningService.php` — All drafted Burmese numeric/cross-answer warning strings (`#901`–`#906`, mood strings, caveats).
- [ ] `organ-track-be/app/Services/WarningFactory.php` — `SIGN_LABELS` overrides (`TREND-BP-01D#2`, `TREND-WEIGHT-01B#1`).

### 2.2 Frontend UI & Schema Text Files

- [ ] `organ-track-fe/src/components/checkin/checkinV3Text.js` — v3 check-in copy, units, body-area headings, mood support note, privacy mask, and same-day edit labels (`editAnswers`, `editingBadge`, `revisedTitle`).
- [ ] `organ-track-fe/src/components/clinic/clinicSummaryText.js` — Show-at-clinic summary headings, condition/medicine/allergy/organ translations, and disclaimer.
- [ ] `organ-track-fe/src/components/organ/organText.js` & `organ-track-fe/src/components/home/homeText.js` — Habit build-up labels, evidence-strength badges, removed-organ card, `"Private organ"` Privacy Shield labels, and non-diagnostic footer.
- [ ] `organ-track-fe/src/components/settings/settingsText.js` — Settings copy, clinic-summary link strings, and night-shift day-reset strings (`dayResetTitle`, `dayResetHint`, `dayResetSaved`).
- [ ] `organ-track-fe/src/components/checkin/checkinText.js` — Check-in start/countdown copy, quick check-in fallback labels, v3 draft progress, night-shift reset time messages, and edit button label.
- [ ] `organ-track-be/app/Services/CaregiverShareService.php` — Burmese weekly summary text and privacy/non-diagnosis disclaimers (`DISCLAIMER_MM`, `formatWeeklyTextMm`).
- [ ] `organ-track-fe/src/components/healthProfile/profileSchema.js` — All 9 health-profile step labels, everyday-first medical terms, and reading warnings (`warnToday`, `warnSoon`).
- [ ] `organ-track-fe/src/components/checkin/smallStepText.js` — "One Small Step Today" daily prompts and 7-day streak labels.
- [ ] `organ-track-fe/src/components/caregiver/caregiverText.js` — Settings caregiver card and public `/caregiver/:token` Burmese copy.
