# Health Profile — Design

Date: 2026-11-23 · Status: draft for owner approval · Branch: `feat/health-profile` (off `fix/quick-fixes`)

## 1. Intent

Today OrganTRACK knows only a user's name, email, gender, photo and language. The daily report AI receives that day's answers, the previous organ scores and the gender organ, nothing else. A 22-year-old and a 70-year-old with diabetes on blood-pressure pills are judged the same way for the same answers, and someone without a gallbladder still gets gallbladder advice.

The owner wants the app to know the person, so advice fits them and the app does more good for real people. The owner's rule for the form: **it must be a complete, correct medical history form that shows everything the system needs. Whether a user fills it in is the user's choice, but what we show must be right.**

## 2. Goals, non-goals, anti-goals

**Goals**
- A complete, optional, bilingual (English/Burmese) health profile covering body measures, long-term conditions, medicines, operations and removed organs, women's and men's health, allergies, lifestyle history, family history and known test readings.
- Use it (with consent) as context for the AI in the daily report and the symptom checker, so advice fits age, conditions, medicines, pregnancy and removed organs.
- Warn at once when an entered reading is dangerous.
- Keep this, the most sensitive data in the app, private: separate table, encrypted, consent-gated, deletable.

**Non-goals (this project)**
- Changing which daily questions are asked from the profile ("option B", later).
- Changing the organ list in any other way than for removed organs (section 7.1).
- Rule-based scoring, red-flag logic for daily answers, mood screening, doctor export (separate items from the 2026-11-23 audit).
- Emergency contact, doctor name, insurance, blood group: the system cannot use them.

**Anti-goals (would make this a failure even if it works)**
- Forcing the form, or blocking the app until it is filled in.
- Sending name, email or the profile without consent to the AI service.
- A user being told "No" by the AI when they answered "Not sure" or skipped.
- Medical wording older Burmese users cannot understand.
- Health data leaking through `/me`, logs, error messages or analytics.

## 3. Constraints

- Project rules in `CLAUDE.md`: the live DB `organ_track` is the schema source of truth; every schema change needs a migration that matches it; never commit DB dumps; AI calls only through `OpenRouterClient` with prompts in `app/Prompts/`; controllers thin, logic in `app/Services/`, validation in `app/Http/Requests/`, shaping in `app/Http/Resources/`; protected routes inside `auth:sanctum` and scoped with `Auth::id()`; frontend calls only through `src/api/axios.js`; every UI string in `en` and `mm`.
- Free AI models only (owner cannot pay). Prompt size matters: the profile summary must be compact.
- UI rules (memory): responsive laptop→phones, light + medical green, restrained GSAP respecting reduced motion, designed for older users, professional icons (lucide).
- Under-18 users are allowed (owner, 2026-11-23).

## 4. Approaches considered

**What the profile changes** (owner chose **A**):
- **A. Better advice only** — profile is context for the AI; questions unchanged. Small, low risk.
- B. Advice plus a tailored check-in — profile also changes what is asked. Bigger, needs a clinician-checked mapping. Deferred; A is built so B can be added.

**Where it is stored** (owner chose **2**):
1. Extra columns on `users` — quickest, but mixes health data into the account, rides on every `/me`, clearing is column by column.
2. **Separate one-row-per-user health profile table** — sensitive data apart from the account, delete-one-row clearing, room to grow for option B. Slightly more code.
3. Profile as answers to "Profile" questions in the question bank — reuses UI but a profile is not a daily answer, editing is awkward, and it pollutes the question bank.

## 5. The form

Validated against the WHO STEPS instrument (core/expanded: history and treatment of raised BP, diabetes, cholesterol, CVD; height, weight, waist; fasting glucose, cholesterol), standard hospital new-patient history forms (past medical, surgical, medications, allergies, family, social history), and Myanmar's burden (hepatitis B ≈ 6.5 %, C ≈ 2.7 % in a 2015 national survey; TB ≈ 3× the global average; thalassaemia; betel quid; traditional medicine and clinic steroid use).

### 5.1 General rules
- **9 steps**, each skippable ("Skip this step ›"). Changes are saved through `src/api/axios.js` about one second after the user stops editing, and again on Next, Back or Skip; nothing relies on saving while the page closes *(builder check, my call: a close-time save cannot carry the login token through axios)*. A progress line "Step n of 9". Resume at the first unvisited step.
- **Three answer states everywhere:** a value (Yes / No / a choice / a number), **Not sure**, and **not answered**. Skipped or untouched means not answered, which is different from "No" and from "Not sure".
- Condition and medicine lists have a **None** choice per group; ticking None clears that group's ticks.
- Each step records the date it was last updated.
- A short note at the top of every step: "Only you can see this. It helps OrganTrack fit its advice to you. It is not a diagnosis." (en + mm).
- Large tap targets (≥ 48 px), one column on phones, plain words with the formal term in brackets where useful, lucide icons, no emoji.
- Free-text boxes ("Other", medicine names) are short: 120 characters each.

### 5.2 Steps (in order of value to the system)

1. **Body**
   - Year of birth (realistic range: from 1900 to the current year). Age < 18 → the adult-advice note (5.4); age < 13 → "Please fill this in with a parent or guardian."
   - Height: cm, or ft + in. Weight: kg, or lb. Stored in cm and kg.
   - Waist: inches (default, as clothing is measured in Myanmar) or cm, with a "how to measure" hint (at the navel, after breathing out). Stored in cm.
2. **Long-term conditions told by a doctor** — grouped by the app's organs; each ticked item asks **Treated now? Yes / No / Not sure**.
   - Heart & blood vessels: high blood pressure; high cholesterol; heart attack or blocked heart arteries; heart failure; irregular heartbeat; stroke or mini-stroke.
   - Sugar & hormones: diabetes (type 1 / type 2 / not sure which); pre-diabetes; thyroid problem; gout or high uric acid.
   - Lungs: asthma; COPD (long-term lung disease); tuberculosis (now / in the past).
   - Liver: hepatitis B; hepatitis C; fatty liver; cirrhosis.
   - Kidneys & bladder: chronic kidney disease; kidney stones; repeated urine infections.
   - Stomach & gut: gastritis or ulcer; acid reflux; gallstones; pancreatitis; IBS or bowel inflammation.
   - Brain & mind: epilepsy; migraine; depression; anxiety; memory problems.
   - Bones & muscles: arthritis; osteoporosis.
   - Blood: anaemia; thalassaemia; bleeding problem.
   - Skin: eczema; psoriasis.
   - Other: cancer (type, text; now / in the past); HIV; other (text).
3. **Medicines & supplements** — tick, optional name and dose (text):
   blood pressure; diabetes tablets; insulin; cholesterol; blood thinner or daily aspirin; other heart medicine; painkillers most days; steroids (e.g. prednisolone, or "clinic injections"); stomach acid medicine; thyroid; inhalers; TB medicine; HIV medicine; hepatitis medicine; sleep or mental-health medicine; hormones or birth-control pills; traditional or herbal medicine; vitamins or supplements; **I take medicines but don't know what they are for**; other.
4. **Operations & hospital stays**
   - Removed organs: gallbladder; appendix; kidney (one); uterus and/or ovaries (women); prostate (men); part of stomach or bowel.
   - Heart stent or bypass; organ transplant (which, text); other operation (text).
   - A hospital stay in the last 12 months (Yes / No / Not sure).
5. **Women's health** (gender female) **or Men's health** (gender male)
   - Women: pregnant now (Yes → weeks, which sets an expected due date); breastfeeding; periods: regular / irregular / stopped (menopause, at what age — hidden under 18); ever had diabetes or high blood pressure in a pregnancy; PCOS; fibroids; endometriosis.
   - Men: enlarged prostate; prostate cancer (now / in the past); waking at night to pass urine (0 / 1 / 2+ times).
6. **Allergies** — medicines (penicillin; sulfa; painkillers; other text); foods (text); other (text); for each, the reaction: rash / swelling or breathing trouble / not sure.
7. **Lifestyle history** (background, not today's habits, which the daily questions cover)
   - Smoking, betel quid, alcohol: each never / used to (year stopped) / now (how much: cigarettes or quids per day; alcohol days per week).
   - Hepatitis B vaccine: Yes / No / Not sure.
   - Night-shift work: Yes / No.
   - Kind of work: mostly sitting / mostly standing or walking / heavy physical.
   - Limits on exercise: none / some / need help walking.
8. **Family** (parents, brothers and sisters): heart attack or stroke before 60; high blood pressure; diabetes; kidney disease; liver disease or hepatitis B; cancer (type, text).
9. **Known readings** (only if a test was done), each with the date measured:
   - Blood pressure (systolic / diastolic mmHg).
   - Blood sugar: fasting (mg/dL default, mmol/L switch) and/or HbA1c (%).
   - Total cholesterol (mg/dL default, mmol/L switch).

### 5.3 Review page
After step 9: everything entered, grouped by step, each group with "Edit". "Not sure" and "not answered" are shown as such. It also shows the consent switch in its current position (see 6). **Save** stores the answers and the switch exactly as set; Save never turns consent on by itself.

### 5.4 Messages
- **Under 18:** "OrganTrack's advice is written for adults. If you are under 18, talk to a parent or doctor about any health concern." Shown on step 1 and once on the results pages.
- **Danger readings** (shown at once under the field, en + mm; values provisional until clinician review, section 9):
  - "See a doctor **today**": systolic ≥ 180 or diastolic ≥ 120; fasting sugar ≥ 400 mg/dL (22.2 mmol/L) or < 70 mg/dL (3.9 mmol/L); pregnant and BP ≥ 140/90.
  - "See a doctor **soon**": systolic ≥ 160 or diastolic ≥ 100; systolic < 90; fasting sugar ≥ 250 mg/dL (13.9 mmol/L); HbA1c ≥ 10 %; total cholesterol ≥ 300 mg/dL (7.8 mmol/L).
  - Rejected as impossible: systolic outside 60–260, diastolic outside 30–160, diastolic ≥ systolic; sugar outside 20–900 mg/dL; HbA1c outside 3–20 %; cholesterol outside 50–1000 mg/dL; height outside 50–250 cm; weight outside 10–300 kg; waist outside 40–200 cm.

## 6. Privacy and consent

- **Consent is an explicit switch**, off by default: "Use my health profile for advice. It is sent to an AI service without your name or email." It is shown on step 1, on the review page (in its current position, so a "no" on step 1 is visible, not asked again as a new question) and in Settings. Only the user flipping it turns it on *(builder check, my call)*. Without consent the profile is stored and shown but **never sent**. The Settings switch turns it off or on at any time; off stops sending immediately.
- Stored in its own table, the health fields **encrypted at rest** (Laravel encrypted casts with the app key). Never in `/me`, never logged (including validation errors and job logs), never in analytics.
- Owner-only: every endpoint scopes with `Auth::id()`.
- **Clear all health information** (Settings) deletes the row **and** wipes the saved profile snapshots from all of the user's past daily reports (section 7); the reports themselves stay. Turning consent off also wipes those snapshots *(builder check, my call: the most private choice)*. Deleting the account deletes the profile (foreign key cascade).
- The app key decrypts the profiles: losing `APP_KEY` loses every profile. Documented in `docs/SETUP_AND_DEVELOPMENT.md` next to backups.

## 7. How the system uses it (option A)

- **AI summary.** A service builds a compact, English "About this person" block from the profile, only from answered items, e.g.:
  `Age 58 (born 1968). Female. BMI 26.1, waist 92 cm (updated 2 months ago). Conditions: high blood pressure (treated), type 2 diabetes (treated), hepatitis B (not treated). Not sure: thyroid. Removed organs: gallbladder. Medicines: blood pressure, diabetes tablets, traditional medicine; user-written names: "Amlodipine 5 mg". Allergies: penicillin (swelling). Former smoker (stopped 2015); betel quid now 5/day. Limits on exercise: some. Family: diabetes. Readings: BP 150/95 (8 months ago).`
  - It says how old each step's data is.
  - It lists **Not sure** items separately; unanswered items are left out (never written as "No").
  - Women's/men's items are included only when they match the user's current gender. A pregnancy past its expected due date is left out and the user is asked again.
  - User-typed text is quoted and marked as user-written; the prompt tells the AI it is information, not instructions.
  - No name, email or ids.
- **Where it goes:** `DailyHealthReportPrompt` and `SymptomReportPrompt` get the block plus an instruction: fit the advice to it; do not recommend what conflicts with listed conditions, medicines, allergies, pregnancy or exercise limits; for a removed organ, say it was removed and give no advice that assumes it.
- **Snapshot (daily report only).** The block is built at submission and saved in a new nullable, **encrypted** column `health_reports.profile_snapshot` (not in the plain `job_params`), so a retry uses the profile as it was then. A retry checks consent **at retry time**: with consent off, the snapshot is not sent (and was already wiped). The symptom checker calls the AI directly and has no retry, so it builds the block fresh for each request and stores nothing *(builder check, my call)*.
- Empty profile or no consent → no block; behaviour is exactly as today.

### 7.1 Removed organs (owner chose "show Removed", 2026-11-23)

Organs that can be marked removed in step 4: Gall Bladder, Kidney (one; the organ stays scored, since one kidney remains: the AI is told, the card is unchanged), Uterus (women), Prostate (men). Appendix and "part of stomach or bowel" are only told to the AI (the app has no appendix organ, and stomach/intestine remain).

For **Gall Bladder, Uterus and Prostate** when marked removed:
- **Daily report:** the job no longer expects or asks for that organ. It is left out of the prompt's organ list and out of the "every expected organ must be present" check, so a report never fails over it. No new score or report row is written for it.
- **Screens:** Home's organ grid and the organ page show the organ as **"Removed (operation)"**, with no score, status, chart or advice (en + mm). Past scores stay in the database but are not shown while it is marked removed.
- **Symptom checker:** the organ stays selectable (problems can still occur after the operation) with a short note "You told us this organ was removed"; the AI is told as well.
- **Un-marking** (the user corrects the profile): the organ is scored again from its last saved score, or the default 75 if it has none.
- This applies **whether or not consent is on**: it is how the app displays its own data, and nothing is sent anywhere *(my call)*. The `latest-organ-status` response (and any organ endpoint the screens use) gains a `removed` flag per organ.

## 8. Where it appears

- **After sign-up** (email register and Google "complete"): the user lands on step 1 of the same 9-step form, with "Finish later" on every step that goes to Home. "Resume" means the first step never saved *(builder check, my call)*.
- **Settings:** a "Health profile" card: completeness ("6 of 9 steps"), Edit, the consent switch, "Clear all health information" (with confirmation).
- **Home:** a dismissible reminder for users without a profile (all existing users).
- **Every 3 months** after the most recent update of any step: a gentle "Is your health profile still right?" on Home.
- **Pregnancy past its expected due date:** the same Home reminder slot asks "Are you still pregnant?" (Yes, update weeks / No). Until answered, pregnancy is left out of the AI summary *(builder check, my call: one reminder slot for both)*.

## 9. Before release

- A Burmese-speaking clinician reviews every Burmese medical term (everyday word first, formal term in brackets, e.g. သွေးတိုး, ဆီးချို) and the danger thresholds in 5.4.
- Documentation: `DATABASE_SCHEMA.md` (new table), `API_DOCUMENTATION.md` (endpoints), `FEATURES_AND_USER_FLOWS.md` (flow), `AUTHENTICATION_AND_AUTHORIZATION.md` (privacy), `SETUP_AND_DEVELOPMENT.md` (key), `TESTING_GUIDE.md`.

## 10. Left to the builder

- Exact table and column layout (one encrypted JSON document per step vs. a few typed columns), as long as: one row per user, cascade delete, encrypted health fields, per-step updated dates, consent flag and time, and a migration that matches the live DB.
- Endpoint shapes (e.g. `GET/PUT /health-profile`, `PUT /health-profile/consent`, `DELETE /health-profile`), Form Request validation and Resource shaping, within the project rules.
- The frontend's component split, routes (e.g. `/health-profile` and its use after sign-up) and motion.
- How the 3-month reminder and Home reminder dismissal are remembered.
- Tests: removed organs (left out of the job's expected list and prompt, report completes, screens get `removed`, un-marking resumes scoring), validation ranges and impossible values, owner scoping, consent gating (no block without consent), the summary's three answer states and gender filtering, snapshot use on retry, cascade delete, and that nothing health-related appears in `/me` or logs.
