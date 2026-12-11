# Habit build-up results: design

Status: draft for owner approval, 2026-12-07 (builder check done). Replaces the AI organ score as what users see after the daily check-in. No clinician reviews this; only bank-sourced organ links are used, with cautious wording. Related: `2026-12-06-question-delivery-v3-design.md` (questions and warnings), `docs/PRODUCT_REVIEW_DAILY_QUESTIONS_AND_RESULTS.md` (why the old scores fail).

## 1. Why

The owner's goal: small daily habits and ignored small signs build up over years into serious disease; help people in Myanmar notice that early and act. The check-in questions (v3) and warnings are built. What users see afterwards is still the old AI organ score: the AI returns 15 scores that move at most ±2 from 75, so "Good" and "Moderate" flip on noise, the number and its explanation disagree, and dozens of generic tips come out (review §3, R1–R9). It also claims to measure organs, which habit answers cannot do.

This design shows the **build-up of habits per organ** instead of a number, using rules and the bank's sourced organ links. The AI only writes one short friendly note.

## 2. Goals

- Each organ shows which habits are building up on it (hurting or helping), counted from the user's own answers over the last 30 days.
- Counts come from rules and a hand-written link file taken only from the bank's "Organ links" text. Same answers always give the same result.
- Right after the check-in the user sees which organs today's answers touched, instantly.
- One short AI note per check-in, written around the rule results. If the AI fails, a fixed text is shown.
- Bilingual (English/Burmese) everywhere, readable at 360px.

## 3. Non-goals

The per-organ symptom questionnaire and its AI report (unchanged). A "this month vs last month" view (later). The show-at-clinic card, follow-up drills, numeric warning rules, same-day edit (separate Phase 2 pieces). Mood screens (`MOOD-*`), body measurements (`TREND-*`), gates (`GATE-*`) and warning signs (`SIGN-*`) are not counted as habits. Deleting old scores or reports.

## 4. Anti-goals (a failure even if it works)

- Any number, grade or "Good/Moderate" label per organ.
- An organ or habit shown as fine because answers are missing, skipped or "Not sure".
- The AI changing, adding or contradicting a count, a link or a warning.
- Any link, organ or claim not in the bank's "Organ links" row for that entry.
- Advice to drink more water (CLAUDE.md rule), a diagnosis, or fear wording ("you will get…"). Use "can raise the risk of…".
- Results hiding or reordering warning banners or open signs.

## 5. Constraints

- Live DB `organ_track` is the schema source of truth. No new tables. One new nullable column (§8) needs a migration matching live collation and naming.
- AI only through `OpenRouterClient`, prompts in `app/Prompts/`, config from `config('services.openrouter')`.
- Logic in `app/Services/`, thin controllers, response shaping in `app/Http/Resources/`, every query scoped by `Auth::id()`.
- Frontend calls through `src/api/axios.js`; every new string in both languages.
- Demo on 2026-12-17.
- Every build is verified by `php artisan test`, `npm test`, `npm run build`, lint on touched files and a Chrome check at 360px in English and Burmese on a throwaway DB.

## 6. Approaches considered

1. **Count when a page opens (chosen by the owner).** A service reads the last 30 days of answers plus the link file on each request. No new table, always current; a fix to the link file shows at once. Cost: one query over ~30 days of answers per page load, small at pilot scale.
2. Compute on submit and store per-organ counts in a new table. Slightly faster reads, but a new table, a matching migration, and stored counts go stale whenever the link file changes. Rejected.
3. Let the AI produce the counts from rules we give it. Facts would depend on the AI again (the noise we remove), slower, a call per page. Rejected.

## 7. The link file

`organ-track-be/database/seeders/data/check_in_links.json`, hand-written, committed, reviewed by hand. It turns each `ACT-*` entry's "Organ links" row in `docs/research/check-in-questions.md` into data. There are 30 `ACT-*` entries; entries whose row is "—" get no links.

Per entry (shape is the builder's to finalise):

```json
"ACT-ALC-01": {
  "rule": "any",
  "links": [
    { "organ": "Liver", "effect": "harms", "strength": "strong", "options": [2,3,4,5], "reason_en": "…", "reason_mm": "…" }
  ]
}
```

- `organ`: one of the 16 names in the `organs` table. `effect`: `harms` or `helps`. `strength`: `strong`, `moderate` or `weak`, copied from the bank.
- `options`: the option numbers that carry the link (amounts are already encoded in options, so "3+ cups of rice" becomes the options for 3+ cups). Number answers use `value: {min, max}` instead.
- **Which options carry a "harms" link when the bank names no amount (owner, 2026-12-07):** only the options whose bank option note cites a source for the higher intake or risk. Example: fried food options 3 ("2 times") and 4 ("3 times or more") cite [S029]; option 2 ("1 time", no source) carries no link. The same reading applies to salt, sitting, heat, instant noodles and processed meat, and to "helps" links.
- **Strength:** when the bank gives a mixed strength ("weak to moderate", "strong above the limit, moderate with regular drinking"), the lower one is used.
- **Inactive entries** (for example `ACT-TOB-01`, `ACT-FOOD-01`, `ACT-ALC-02`) are included in the file now, so they count as soon as they are switched on.
- **Tobacco gate:** while `ACT-TOB-01` is inactive, a "Now" answer on the tobacco gate (`GATE-TOB-01`) counts as one tobacco habit line with `ACT-TOB-01`'s links and rule `any`, so a smoker never sees "No habits to watch" on Lungs or Heart because the cigarette question is switched off.
- **Sign-like entries:** `ACT-SLEEP-03` (snoring, stopped breathing) describes signs of sleep apnoea, not a habit. It is left out of the counts, like `SIGN-*`.
- **Age and pregnancy-stage limits:** the health profile (where age lives) is not on the live DB yet. Links the bank limits by age (Bone help only at 65+) or pregnancy week (ibuprofen-type painkillers from 20 weeks) are left out. A threshold that is the same for every adult age band is used as is.
- `condition` (optional): `pregnant` only. Links the bank limits to pregnancy count only for a user the app knows is pregnant (pregnancy gate or profile). Links that depend on data the app does not hold (for example which medicine was missed, a past kidney stone) are left out in this version and listed in the file's `_omitted` notes.
- `reason_en`/`reason_mm`: one short line from the bank's wording (the disease in brackets), e.g. "Alcohol can raise the risk of liver disease." Burmese drafted by the builder and marked `needs native check`.
- `rule`: `majority` (default) or `any`. `any` is used where the bank says no amount is safe: alcohol (`ACT-ALC-*`), tobacco (`ACT-TOB-*`), betel (`ACT-BETEL-01`). Thresholds the bank states (rice 3+ cups) are expressed through `options`.

A test checks the file: every code, option number and organ exists; every strength is one of three values; and every linked organ name appears in that entry's "Organ links" row of the bank markdown (a guard against invented links).

## 8. Counting rules (`HabitBuildUpService`)

Window: the 30 days ending on the user-local report date (today). Only answers to `ACT-*` questions with a link entry count. Answers with status `unknown`, skipped or prefer-not-to-answer never count either way.

**A habit line** is one (question, organ, effect) pair for a user:

- **Day questions** (the question asks about today, yesterday or last night, whatever its cadence; some are asked only weekly, e.g. rice, sitting, caffeine):
  - Needs at least 3 answered days in the window; otherwise the habit is "not enough answers".
  - `majority`: counts when the linked options were chosen on more than half of the answered days.
  - `any`: counts when chosen on at least one answered day.
  - Shown as "Fried food: 14 of the 20 days you answered".
- **Period questions** (the question asks about the past 7 days or longer): the latest answer no older than its cadence (at least 30 days) decides. With no such answer: "not enough answers". Shown as "Drinking days: 4 of the last 7 (answered 2 Dec)".
- **Helps** lines use the same rules with the helpful options.

**Per organ:**

- `watch`: count of `harms` lines that count, strong or moderate evidence only.
- `helping`: count of `helps` lines that count, strong or moderate only.
- Weak-evidence lines are shown on the organ page labelled "weak evidence" and never counted on the tile.
- `not_enough`: the habits linked to this organ that have too few answers.
- An organ with no countable lines at all shows "Not enough answers yet". Zero `watch` lines with some countable lines shows "No habits to watch right now" (never "healthy" or "good").
- Removed organs (profile) show "Removed (operation)" as today. The gender organ follows the user's gender as today.

**Today's effect** (after check-in): for today's answers only, each link of the chosen options (strong/moderate), grouped by habit: "↓ Liver, Heart: alcohol today", "↑ Heart, Intestine: 3+ fruit and vegetable portions". The `any`/`majority` rules do not apply here; this is today's answers only.

## 9. Screens

**After the check-in** (the existing "done" phase): warnings and open signs first (unchanged) → the pregnancy notice if any (unchanged) → today's note (AI; a short placeholder until ready, the fixed text if it fails) → "Today your answers touched" list → buttons "See your organs" and "Go home".

```
[ warning banner / open signs — unchanged ]
Today's note
  "You walked and ate vegetables today — good for your heart…"
Today your answers touched
  ↓ Liver, Heart      Alcohol today
  ↑ Heart, Intestine  Fruit and vegetables 3+
[ See your organs ]  [ Go home ]
```

**Home organ grid:** each tile shows the organ and either "N habits to watch · N helping", "No habits to watch right now · N helping", "Not enough answers yet" or "Removed (operation)". No score ring and no status colour scale; a neutral tile, with a small marker only when `watch > 0`.

**Organ page** (`EachOrgan.jsx`): "Habits to watch" (each line with count text, reason and strength), then "Helping", then "Weak evidence" lines, then "Not enough answers yet: …". The score ring, status pill, AI summary and score chart are removed from this page. A footer: "This shows your habits, not a medical test of your organ."

## 10. API

- `GET /api/organs/build-up`: all organs for the user: `[{organ_id, name, removed, watch, helping, enough}]`.
- `GET /api/organs/{organId}/build-up`: one organ's lines: `{organ_id, removed, watch:[line], helping:[line], weak:[line], not_enough:[{code, title_en, title_mm}]}`, where `line = {code, title_en, title_mm, effect, strength, count_text_en, count_text_mm, reason_en, reason_mm}`.
- `POST /api/submit-daily` response adds `today_effects: [{code, title_en, title_mm, effect, organs:[names]}]` computed by rules.
- `GET /api/report-status/{id}` adds `note: {en, mm} | null` once the job has finished.
- `GET /latest-organ-status`, `/organ-report*`, `/organ-chart/*` stay for now but the UI stops using them; old reports stay readable through them.

## 11. The AI note

- `GenerateDailyHealthReportJob` keeps its queue, retries and status flow but builds a new short prompt (`app/Prompts/DailyNotePrompt.php`) instead of `DailyHealthReportPrompt`, and stops writing `health_report_organs` and `organ_score_histories`.
- Input: today's effects, the tile counts, whether any warning was shown (level only), the consented profile summary and removed organs (as today). Not the raw answers.
- Output: JSON `{en, mm}`, 2–3 sentences each, calm, at most one small concrete step.
- Rules in the prompt: never a diagnosis; never a number or grade; never say the user is healthy or that an organ is fine; never contradict or downplay a warning; never advise drinking more water; mention only habits in the input.
- Stored in a new nullable JSON column `health_reports.note` (migration matching live collation and naming).
- If the AI fails after retries, the report is still `completed` with `note = null`, and the frontend shows a fixed bilingual text: "Thanks for checking in. Your habit counts are below." (Burmese marked `needs native check`).

## 12. Testing

- Link file test (§7).
- `HabitBuildUpService` unit tests: majority vs any, minimum 3 answers, period questions use the latest answer, unknown answers ignored, weak lines not counted, pregnancy-only links, removed organs, no all-clear wording when answers are missing.
- Feature tests for the two endpoints and `today_effects`, scoped to the signed-in user.
- Job test: new prompt used, no organ score rows written, AI failure leaves `note = null` and status `completed`.
- Prompt test: contains the forbidden-advice rules.
- Frontend `node --test` for any pure formatting; Chrome walk at 360px, English and Burmese, on the throwaway DB.

## 13. Landing page

The marketing previews (`components/landing/Results.jsx`, `DashboardPreview.jsx`) show sample organ scores. They are changed to show the same tile text as Home ("2 habits to watch · 1 helping"), so the landing page does not promise a score the app no longer gives.

## 13a. Left to the builder

The exact JSON shape of the link file and API lines, component structure, Burmese drafts (flagged), the placeholder while the note loads, and the order of lines within a group (suggested: strong before moderate, then by count).

## 14. My calls the owner may overrule

1. 30-day window; 3 answered days minimum for daily questions.
2. Weak-evidence links shown but not counted on tiles.
3. Links that need data the app lacks (which medicine, past kidney stones) are left out for now.
4. Old scores stay in the DB and old endpoints stay, but nothing shows them.
5. The AI note is written in both languages in one call.
6. The note is stored in a new nullable column on `health_reports`, not a new table.
7. Day questions are judged by their wording, not their cadence (a weekly "today" question counts its answered days).
8. Mixed bank strengths take the lower value.
9. A "Now" tobacco gate answer counts as a tobacco habit while the cigarette question is off.
10. `ACT-SLEEP-03` (sleep apnoea signs) is not counted as a habit.
11. Age- and pregnancy-week-limited links are left out until the health profile is live.
12. The landing page previews switch from scores to habit counts.

## 15. Owner decisions

- B: no number per organ; show the build-up (2026-12-07).
- B: one short AI note per check-in (2026-12-07).
- B: tiles show a count of habits (2026-12-07).
- C: "to watch" = more than half of answered days, or the bank's stricter rule where it has one (2026-12-07).
- Approach 1: count when a page opens (2026-12-07).
- A: with no amount in the bank, only options whose bank note cites a source carry a link (2026-12-07).
