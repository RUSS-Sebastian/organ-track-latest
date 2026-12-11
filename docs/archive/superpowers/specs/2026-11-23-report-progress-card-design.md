# Daily report progress card: design

Date: 2026-11-23. Status: **awaiting owner approval** (short design, frontend only).

## Intent

After the daily check-in is submitted, the AI report is made in the background. Today a 60 px round bubble ([ReportBubble.jsx](../../../organ-track-fe/src/components/ReportBubble.jsx)) shows it with a made-up percentage that climbs to 90 % and waits, sometimes for minutes. It is English only, uses ✓ / ↻ characters as icons, has unstyled buttons, and the green "done" bubble only disappears when tapped. The owner wants this UI improved and picked **option B: a small labelled card** that says in words what is happening and, when done, leads to the results.

## Goals

- Anyone, including older users, understands the state at a glance without tapping: words, not a bare ring.
- Progress is honest: it follows the server's real states, never a fake percentage.
- When ready, one tap opens the results. When failed, a clear "Try again".
- Matches the redesigned app: light + medical green, lucide icons, bilingual (English / Burmese), restrained GSAP that respects reduced motion, responsive from phones to laptops, accessible by keyboard and screen reader.

## Non-goals

- No backend or API change. Polling stays `GET /report-status/{id}` every 3 s; retry stays `POST /retry-report/{id}`.
- The questions page progress bar is not touched.
- Symptom reports (synchronous) are not involved.

## Approaches

| Approach | Verdict |
|---|---|
| A. Keep the round bubble, restyle it and its pop-up | Smallest change, but a ring without words still needs a tap to understand |
| **B. Small labelled card with a thin step bar, expandable to a step panel** | **Picked by the owner.** Readable at a glance, actionable when done |
| C. Full-page progress screen after submit | Dropped: would block the user for up to ~4 minutes |

## Design

**Steps (from real states).**

| Server status | Card text (EN) | Bar |
|---|---|---|
| just submitted / `pending` | "Preparing your report", sub-line "Waiting to start" | step 2 of 3 |
| `processing` | "Preparing your report", sub-line "Writing your report…" | step 2 of 3 |
| `completed` | "Your report is ready" + **View** | full, green |
| `failed` | "We couldn't prepare your report" + **Try again** | red accent |

Step 1 "Answers saved" is always done once the card exists. The bar is three segments (saved / writing / ready), not a percentage.

**Takes long.** The time of submission is kept in `localStorage` (`pendingReportStartedAt`, set by the questions page on submit; if missing, the card sets it the first time it sees the id). After 5 minutes still `pending`/`processing`, the sub-line becomes "This is taking longer than usual. You can keep using the app; we'll keep checking." No fake progress, no change in polling.

**Card.** Fixed, rounded white card with a soft shadow and green accent, max width ~320 px. Phones: bottom-right above the bottom menu (current `.report-bubble` position); laptops: top-right. Contents: status icon (lucide `LoaderCircle` slowly turning only while working and only without reduced motion, `CircleCheck`, `CircleAlert`), title, sub-line, the three-segment bar, and a small close (×).

**Expand.** Tapping the card (while working) opens a small panel under/over it listing the three steps with icons, plus "You can keep using the app. We'll let you know here when it's ready." Closes with ×, outside click or Escape; focus returns to the card.

**Done.** "View" (and tapping the card) clears `pendingReportId`, fires `reportCompleted` (Home already reloads on it) and navigates to `/` (Home). The card slides away.

**Failed.** "Try again" calls retry and returns to step 2. The × on a failed card asks once ("Hide this report? You can't retry it later.") before clearing it, since that is final today.

**Motion.** GSAP: card slides/fades in once, bar segments fill with a short ease on step change, card fades out when dismissed. Nothing loops except the small spinner, which stops under `prefers-reduced-motion`. Status changes are announced with `aria-live="polite"`.

**Code.** Rewrite `components/ReportBubble.jsx` (keep the name and the `App.jsx` mount); text in a new `components/report/reportText.js` (`en`/`mm` like other pages); replace the inline styles with Tailwind classes and the shared tokens; `ProgressRing.jsx` becomes unused and is removed. Behaviour kept: `pendingReportId` + `pendingReportChanged` event, 3 s polling, login's `validatePendingReport`.

## Calls I made (not discussed)

- Card positions reuse today's bubble positions.
- "View" goes to Home, where the new scores appear; no new results page.
- 5 minutes is the "taking longer" threshold.
- Hiding a failed report asks for confirmation; the old Cancel did not.

## Verification

No frontend test runner exists. Check with `npm run build`, eslint on the touched files (no new problems), and screenshots of the four states at 390 px and 1440 px using the fake-API screenshot workflow.
