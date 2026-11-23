# Gender-specific daily questions: design

Date: 2026-11-23. Status: **awaiting owner approval** (short design for a small change).

## Intent

The daily check-in asks all 62 questions to everyone. Three questions are about women's bodies (#208, #214, #216) and one is about men's (#235). Today the app works around this with an "I am Male" option on the three women's questions. Nothing handles the men's question for women.

The owner wants men to see only men's and common questions, and women only women's and common ones, with no "I am Male" answers anywhere. Each person should get a questionnaire that fits them. The system already knows each user's gender (`users.gender`, required at sign-up).

## Goals

- A male user is asked 59 daily questions; a female user 61 (62 minus the other gender's).
- "Done for today", the "X of N" figures and the submit checks all use the same per-user list.
- The AI receives no "I am Male" answers and no answers to the other gender's questions.
- Old answers and reports stay exactly as they are.

## Non-goals and anti-goals

- No new tables (the live database has none for this). No admin screen for editing questions.
- No change to scoring, the AI prompt, or the symptom questionnaires.
- No new UI text, so nothing to translate.
- Anti-goal: the feature works on screen but the server still accepts or counts the wrong questions.
- Out of scope, noted for later: `GET /organs/{id}` does not check gender, so a man can fetch Uterus symptom questions through the API (the UI hides them).

## Approaches considered

| Approach | Verdict |
|---|---|
| **A. `gender` column on `questions`** (`common`/`male`/`female`), the same pattern as `organs.gender` | **Picked.** One new column, no new table, easy to extend, the same rule everywhere. |
| B. New link table between questions and gender | Rejected. Needs a table the live database lacks, for four rows of data. |
| C. Hard-coded question IDs in code | Rejected. Hidden rules that break when the question bank changes. |
| D. Filter in the frontend only | Rejected. The server's counts and checks would still be wrong. |

## Decisions

**Data (the owner's choices).** Women only: #208, #214, #216. Men only: #235. Everything else is common, including #215, #206 and #190. The "I am Male" options (ids 748, 749, 750) are switched off, not deleted, because past answers point to them.

**Schema.** Migration `add_gender_to_questions_table`: `questions.gender` as `enum('common','male','female') NOT NULL DEFAULT 'common'`, matching `organs.gender`. In the same migration, set the four questions above and switch off the three options, so the live database changes without a re-seed. The seeder only inserts missing rows. `database/seeders/data/questions.json` gets `gender` on every question, and `question_options.json` gets `is_active: 0` for 748–750, so a fresh database matches. `down()` drops the column and re-activates the three options. As with earlier migrations, never run `migrate:rollback` on the dev database without a backup.

**Backend.**
- A reusable scope on `Question` (for example `forGender($gender)`): `gender` is `common` or equals the user's gender.
- `GET /daily-questions` returns only that user's questions, and only active options.
- `GET /daily-check` counts total and today's answers against the same list. "Answered today" means today's daily answers to applicable questions are at least the number of applicable questions. This also covers a user who changes gender in Settings during the day.
- `DailyCheckInService::collectAnswers` skips answers to questions that are inactive or do not apply to the user, the same way it already skips unknown IDs.
- The symptom endpoint `GET /organs/{id}` also returns only active options. All are active today, so nothing changes there.

**Frontend.** No new screens. `Questions.jsx` and `Countdown.jsx` already take the question list and total from the API. The builder confirms that a saved draft is trimmed to the current question list (see `Countdown.jsx` line 55, which reads the draft directly), so a gender change never inflates "X of N".

**Documentation.** Update `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md` and `FEATURES_AND_USER_FLOWS.md` in the same change.

## Tests (left to the builder to write)

- A male user gets 59 questions, a female user 61, and neither sees options 748–750.
- A male user who answers all 59 counts as done; a female user answering 61 likewise.
- A submission containing the other gender's question is accepted, but that answer is not saved or sent to the AI.
- A user who changes gender after answering still gets a consistent "done" state.
- The migration leaves the live-database schema otherwise unchanged.

## Calls I made (not discussed with the owner)

- Answers to the wrong gender's questions are skipped silently rather than rejected with an error, to match how unknown IDs are already treated.
- The column is named `gender` with the same values as `organs.gender`, for consistency.
- The `forGender` scope lives on the `Question` model, since three endpoints share it.
