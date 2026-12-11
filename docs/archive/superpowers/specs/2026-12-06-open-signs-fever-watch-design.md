# Open signs and fever watch (check-in v3, Phase 2 first slice): design

Status: approved by the owner on 2026-12-06. Parent design: `2026-12-06-question-delivery-v3-design.md` (§6 `user_open_signs`, §10 Phase 2). No clinician reviews this; only bank-sourced content, cautious wording.

## Why

Today a serious warning sign (for example chest pain) is shown once, on the result screen. If the user closes the app, nothing brings it back. A fever is the same: the bank says the dengue danger signs often come after the fever has gone, so one question on one day is not enough. This slice keeps those signs open and asks about them every day until the user says they saw a doctor.

## Goals

- A serious sign stays open until the user taps "I saw a doctor".
- A fever opens a watch: the fever questions come back every day while the fever lasts and for 3 calendar days after the user says it has gone.
- Follow-ups come first in the check-in and never count toward the 12-card cap or push out the weekly warning-signs list.
- Nothing is ever shown as an all-clear because an answer is missing.

## Non-goals

The other 22 follow-up drills, the show-at-clinic card, the night-shift clock, mood and numeric rules, same-day edit, sending follow-up answers to the AI report, and the tip cards of the bank's fever entry (they contain fluid advice the project forbids; see CLAUDE.md).

## Approaches considered

1. **Follow-ups as part of the normal check-in (chosen).** `GET /check-in/today` returns them, `POST /submit-daily` takes the answers. Reuses the card flow, warnings and one-report-a-day rule.
2. A separate follow-up screen and endpoint. More code, a second way to submit, and a user who already sent today's check-in could not answer. Rejected.
3. Do nothing about the bank's lettered two-part questions and hard-code the fever text. Rejected: the seeder must learn to read parts anyway for the later drills.

## Design

**Data.** New table `user_open_signs` exactly as parent §6: `user_id` FK cascade, `sign_code` VARCHAR(32), `status` (`active`, `fever_watch`, `clinic_seen`, `resolved`), `opened_on`, `last_asked_on`, `fever_ended_on`, `resolved_on`, timestamps, collation matching its neighbours. `sign_code` is `SIGN-FEVER-01` for the fever and `SIGN-SCREEN-01#<option_no>` for a serious warning sign of the weekly list.

**Fever question.** The bank's `SIGN-FEVER-01` has two lettered tables (part A single choice, part B tick several). The parser learns lettered rows (`parts`). The seeder creates two questions, `SIGN-FEVER-01A` and `SIGN-FEVER-01B`, only for parts the overlay lists. They are `follow_up_only`: the normal due list never picks them. Levels: A2 `urgent_today`, A1/A3/A4 `watch`, B1 to B8 `emergency_now`, B9 `see_soon`, B10 `urgent_today`, B11 "None of these" (exclusive).

**Opening.** After a submit, for each warning of the weekly list: option 25 (a fever) opens a fever watch (one open row; ticking again clears `fever_ended_on`); any other option at `emergency_now` or `urgent_today` opens a serious sign (one open row per code).

**Asking.** Serious sign: every day after the day it opened, card "Still there / It went away / I saw a doctor". Only "I saw a doctor" closes it (`clinic_seen`). "Still there" shows the sign's own warning again. "It went away" keeps it open and shows "Even if it went away, please see a doctor". Fever: the two fever questions every day after opening. Part A option 3 ("it has gone") sets `fever_ended_on`; options 1, 2, 4 clear it. The questions are asked until `fever_ended_on` + 3 days; after that the watch becomes `resolved`.

**Delivery.** `GET /check-in/today` adds `follow_ups` (serious signs, no levels) and puts the two fever cards first in `questions`, outside the cap. `POST /submit-daily` accepts `follow_ups: [{id, answer}]` with `answer` one of `still_there`, `went_away`, `saw_doctor`; other users' ids and bad values are ignored. A user who already sent today's check-in gets no follow-ups.

## My calls the owner may overrule

1. A serious sign is asked every day, even after "It went away" (cautious; may feel naggy).
2. B9 (a cough) is `see_soon`: the bank opens a cough drill that is not built yet.
3. "3 days after" is the parent design's own choice, not the bank's ("a few days").
4. Follow-up answers are saved only on the open sign, not told to the AI.
5. The fever text is split into a part-A and a part-B sentence; the Burmese split is mine and needs a native check.
