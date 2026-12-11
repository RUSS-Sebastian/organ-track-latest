# Project analysis and roadmap

Date: 2026-11-30. Based on the docs in `docs/`, a scan of the code on `develop` (commit `1d39725`), and the test, build and lint results of that day. Not every file was read. Items marked **verified** were checked in the code or by running a command. Everything else is a judgement.

The product direction builds on [PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md](PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md) (2026-11-24) and does not replace it. That review has the details of the new questions, scoring and warning-sign rules.

---

## 1. What the project is

OrganTRACK is a bilingual (Burmese and English) web app. Users answer a daily habit questionnaire, and an AI (OpenRouter) turns the answers into scores and advice for 15 organs. A symptom checker gives an AI risk report for one organ.

**Goal** (owner, in [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)): small daily habits and ignored small signs add up to serious disease. Help people in Myanmar, including older users, notice their health every day, change one thing at a time, and see a doctor early.

**Success means:** people keep checking in, their habits improve over 30–90 days, people with warning signs go to a doctor, and users understand why each score is what it is.

## 2. Where it stands

**Working (verified):** registration, Google sign-in, email verification, the health profile, the daily check-in with background AI reports, the organ dashboard and charts, and symptom tracking with history. There are 302 backend tests, all passing, and the frontend builds.

**The core gap:** the scores do not support the goal yet (details in the product review, sections 2–3):

- The app asks about habits, then presents the result as organ health.
- An AI guesses every score. The number stays near 75 (±2 a day), so the Good/Moderate label flips for no real reason.
- 59–61 questions a day takes about 10 minutes, too long to keep doing daily.
- Warning signs only lower a score slightly. They never tell the user to see a doctor.

## 3. Suggestions, in priority order

### 3.1 Rebuild the core (product review, section 4)

1. **Warning-sign rules.** Fixed rules, no AI, with "see a doctor" or "emergency" screens. This is the biggest safety risk and small to build.
2. **About 15 daily questions** in concrete units (glasses, minutes, cigarettes), with multi-select and follow-up questions shown only when relevant. Add habits common in Myanmar: betel, sweet tea, fish paste.
3. **Rule-based scores** from the last 30 days, with the reasons shown and a "Building, N of 7 days" state for new users. The AI only writes the friendly text, so results still appear when the free AI model fails.
4. **"One thing for today"**, with a next-day "did you do it?" and a streak.

Steps 2 and 3 depend on each other and should be planned together. New tables need owner approval and migrations that match the live database (`CLAUDE.md`).

### 3.2 Retention

- **Daily reminders:** nothing reminds people to check in today (verified: no notifications or reminders in the code). Make the app installable on phones (PWA) with push notifications, or start with an email reminder.
- **Weak connections and cheap phones:** the main JavaScript chunk is 826 kB (verified by `npm run build`). Split it and cache for offline use.

### 3.3 Basic gaps

- **Forgot password** does not exist (verified). Email sending now works, so it is quick to add.
- **Report Store** was removed on 2026-12-05 (mock UI and broken endpoint). Rebuild it as the 30-day "summary to show your doctor" (product review, 4.5); see [FUTURE_WORK.md](FUTURE_WORK.md#report-store-date-range-health-analysis).
- **Account deletion and data export** were not found. The app stores health data, so check what Myanmar law and the Terms require.

### 3.4 Outside the code

- A **Burmese-speaking doctor or nurse** reviews the questions, warning-sign rules, score weights and Burmese wording before launch.
- **Test with 5–10 real users**, including older people, before building more.
- **Track outcomes:** check-in rate, "one thing" done rate and warning-sign follow-up.

### 3.5 Engineering

- **CI:** add GitHub Actions to run `php artisan test`, `npm run lint` and `npm run build` on every push. None exists (verified: no `.github` folder).
- **Lint:** 7 errors on `npm run lint` (verified, 2026-11-30).
- **Pull requests:** merge into `develop` through reviewed pull requests. The 2026-11-30 merge of `Gemini` into `develop` was direct, and its code (made with Gemini) has not been reviewed.
- **Code shape:** move logic out of the large controllers and frontend pages over time (for example `AuthController`, `Questions.jsx`, `EditProfile.jsx`).
- **Assistant rules:** the UI rules in `GEMINI.md` (48px tap targets, 360px screens, Burmese line height, reduced motion) are not in `CLAUDE.md`, so Claude does not follow them. Copy them into `CLAUDE.md`.

## 4. Recommended order

1. Warning-sign rules (3.1 step 1) and forgot password (3.3)
2. New questions and rule-based scores together (3.1 steps 2–3), with the clinician review (3.4)
3. "One thing for today" (3.1 step 4) and daily reminders (3.2)
4. Doctor summary (rebuild of the removed Report Store, [FUTURE_WORK.md](FUTURE_WORK.md)), outcome tracking, CI, and the remaining engineering items

Plan each step first and get the owner's go-ahead before coding.

## 5. Skills for this project

| Skill | Use it for |
|---|---|
| `superpowers:brainstorming` | Before each big redesign; writes a spec to `docs/superpowers/specs/` |
| `superpowers:writing-plans`, `executing-plans`, `subagent-driven-development` | Turning a spec into steps and building it |
| `superpowers:test-driven-development` | Scoring and warning-sign rules, which must be exactly right |
| `superpowers:systematic-debugging` | Bugs and unexpected behaviour |
| `superpowers:verification-before-completion` | Before saying something is done or merging |
| `/code-review`, `/security-review` | Before merging into `develop`; the `Gemini` commit (login and passwords) should get one |
| `design:accessibility-review` | Older users: contrast, tap size, screen readers |
| `design:ux-copy` | Calm, honest wording for warning signs and scores |
| `design:user-research`, `design:research-synthesis` | Planning and analysing tests with Myanmar users |
| `frontend-design:frontend-design` | The new organ result page and Home layout |
| `dataviz` | Score charts, sparklines and 30-day trends |
| `simplify` | Slimming large controllers and pages |
| `run` | Starting the app to check a change in the browser |
| `anthropic-skills:skill-creator` | Building the project skills below |

Project skills worth creating:

- **`db-migration`:** the database-first rule (migrations match the live database; ask before new tables).
- **`bilingual-ui`:** every new text in English and Burmese, with Burmese line height.
- **`question-bank`:** editing the seeder JSON safely and keeping `organ-track-fe/src/data/organ.js` in sync.
