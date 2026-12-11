# Progress — Question Delivery v3

Status: PHASE 1 BUILT on branch `feat/check-in-v3` (2026-12-06/07); design `docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md` approved by the owner; plan `docs/superpowers/plans/2026-12-06-check-in-v3.md`. Not merged to `develop`.
Last updated: 2026-12-07

## Done (Phase 1)
- Fixes: multi-select answers save every option; profile requires 18+.
- Migration `add_check_in_columns`; bank parser (`php artisan check-in:parse-bank`); `CheckInQuestionSeeder` (68 entries, 31 active; old daily questions switched off).
- `CheckInScheduleService` (due list, cap 12, sweep every 7 calendar days) with 90-day simulations at 7, 5 and 2 check-ins a week.
- `GET /api/check-in/today`; `POST /api/submit-daily` takes numbers and "Not sure" and returns `warnings`; AI prompt never advises extra water and treats "Not sure" as missing.
- Frontend: `DailyCheckIn.jsx` (opener, warning-signs list, cards, warning banner), privacy mask (Home and check-in).
- Checked on a throwaway MariaDB 10.11: migration keeps the foreign keys and collations; seeding twice adds nothing; a real submit saved a number, "Not sure" and a sweep option.

## Results: habit build-up (2026-12-07)
Built on branch `feat/habit-build-up` (not merged): habit counts per organ on Home and the organ page, "today your answers touched" plus one short AI note after the check-in; organ scores no longer generated or shown. Design `2026-12-07-habit-build-up-results-design.md`. Owner step before live use: back up, then run the `health_reports.note` migration **before** serving the new code (otherwise reports stay in "processing"). Known gap: tobacco in a betel quid is not counted (the follow-up is not asked). New Burmese is unreviewed.

## Next (Phase 2, spec §10)
- Done 2026-12-08: `user_open_signs`, the fever follow-up questions and the open-sign flow (design `2026-12-06-open-signs-fever-watch-design.md`). Still to do: the other 22 follow-up drills; show-at-clinic card; night-shift day clock; same-day edit.
- Mood screens (two scored items + rule), blood pressure, sugar, weight, waist, paracetamol (numeric warning rules); `ACT-DRINK-02`, `ACT-FOOD-01`, `ACT-TOB-01`, `ACT-ALC-02` (several numbers on one card); heart-failure and pregnancy-week eligibility.
- Owner-gated before real users: doctor review of the bank, native Burmese review (all Burmese here is unreviewed; 5 urgency phrases are drafted), `192` check, WHO AUDIT-C licensing.
