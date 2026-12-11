# Show-at-Clinic / 30-Day Doctor Summary: design

Status: implemented on branch `feat/clinic-summary`, 2026-12-09. Provides a printable, deterministic 7/14/30-day summary that a patient can show directly to a doctor or health worker on screen or as a PDF.

## 1. Goals & Constraints

- **Deterministic & read-only:** Built directly from existing `health_profiles`, `open_signs`, `user_answers`, `health_reports`, and `HabitBuildUpService` data. Never calls an AI model and never renders a medical diagnosis.
- **Zero database migrations:** Uses existing tables and columns only (`organ_track` live DB schema untouched).
- **Scoped by `Auth::id()`:** Served behind `auth:sanctum`.
- **Bilingual & accessible:** Full English/Burmese UI with an on-page `LanguageToggle` (useful when the patient uses Burmese and the clinician reads English), `48px+` tap targets, `leading-[1.8]` for Burmese text, and zero horizontal overflow at `360px+`.

## 2. Backend Contract (`ClinicSummaryService` & `GET /api/clinic-summary`)

- **Endpoint:** `GET /api/clinic-summary?today=YYYY-MM-DD&days=7|14|30` (defaults to `days=30` and server today if omitted).
- **Service:** `App\Services\ClinicSummaryService::build(User $user, CarbonImmutable $today, int $days = 30)` returns:
  - Window metadata: `days`, `start_date`, `end_date`, `check_in_days` (unique answered/reported dates in the window).
  - `profile`: `has_profile`, `age`, `gender`, `pregnant`, `pregnancy_weeks`, `conditions`, `medicines`, `allergies`, `removed_organs`.
  - `open_signs`: active and fever-watch `OpenSign` rows with `label_en`, `label_mm`, `opened_on`, `status`, and `sensitive`.
  - `recent_warnings`: warning triggers in the window ordered by urgency (`emergency_now`, `urgent_today`, `within_2_days`, `within_2_weeks`, `see_soon`, `watch`) then date desc (capped at 20), with `sensitive`.
  - `measurements`: `bp` (`systolic`, `diastolic`), `sugar` (`mg_dl`, `timing_en`, `timing_mm`), `hba1c` (`percent`), `weight` (`kg`), `waist` (`cm`), each dated.
  - `mood`: PHQ-2 (`MOOD-PHQ-01`) and GAD-2 (`MOOD-GAD-01`) scores out of `6`, `elevated` flag (`score >= 3`), and `sensitive: true`.
  - `habits`: `watch` and `helping` lists grouped across non-removed organs with `count_text_en`/`count_text_mm`, `organs`, and `sensitive`.

## 3. Frontend (`/clinic-summary`)

- **Route & Navigation:**
  - `App.jsx`: `<Route path="/clinic-summary" element={<PrivateRoute><ClinicSummary /></PrivateRoute>} />` inside `<Layout />`.
  - `navItems.js`: `/clinic-summary` highlights `home` in the navigation shell.
  - **1-tap entries:** CTA card on `Home.jsx` (`Show at clinic (30-day summary)`) and `"Show at clinic"` row link in `Settings.jsx`.
- **Controls (`print-hidden`):**
  - Back button (`min-h-12`), `LanguageToggle` (`en`/`mm`), `7 / 14 / 30 days` segmented toggle (`aria-pressed`), Privacy Mask toggle (`usePrivacyMask`), and **Print / Save PDF** (`window.print()`).
- **Printable Sheet & Sections:**
  - Header with date range, `"Checked in X of Y days"` pill, and prominent **"Not a medical diagnosis"** callout repeated at the top and bottom.
  - **1. Patient background:** Age, Gender, Pregnant + weeks, Conditions, Medicines, Allergies, Removed organs; if `!profile.has_profile`, shows a link button to `/health-profile`.
  - **2. Open & recent warning signs:** Open signs + recent triggers with urgency badges (`red` for `emergency_now`/`urgent_today`, `amber` for `within_2_days`/`within_2_weeks`/`see_soon`, `slate` for `watch`).
  - **3. Measurements & mood screenings:** Responsive grid for BP, blood sugar, HbA1c, weight, waist, plus PHQ-2/GAD-2 mood cards (`score >= 3` highlighted with `"Book a visit soon"`).
  - **4. Habit build-up:** `watch` and `helping` buckets with period counts and localized organ pills.
- **Privacy Mask:**
  - `shouldMaskItem(item, maskOn, revealedKeys, key)` hides sensitive open signs, warning signs, mood screenings, and habits behind a `min-h-12` `"Private item — tap to reveal"` button while `maskOn` is active.
- **Print Styles (`organ-track-fe/src/index.css`):**
  - `@media print` hides `aside`, `nav`, `header:has(~ main)`, `.report-bubble`, and `.print-hidden`, resets shell padding and shadows, and forces a clean white background with readable black text.
