# Daily Report Progress Card Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the round "fake percentage" report bubble with a small labelled card that shows the daily report's real stage in words, in English and Burmese, and opens the results when ready.

**Architecture:** The rules (which step, which message, "taking longer") live in a small pure module tested with Node's built-in test runner. `ReportBubble.jsx` keeps its name, mount point, polling and storage events, and only renders the new card and step panel from that module's output. Text sits in a bilingual text file like the other redesigned pages.

**Tech Stack:** React 19, Tailwind 4 (theme tokens `brand-*`, `ink`, `line` in `src/index.css`), lucide-react icons, GSAP + `@gsap/react`, Node 24 `node --test` (built in, no new dependency).

**Spec:** `docs/superpowers/specs/2026-11-23-report-progress-card-design.md`

## Global Constraints

- Frontend only. No API change: poll `GET /report-status/{id}` every **3 s**; retry with `POST /retry-report/{id}`.
- Keep the contract with the rest of the app: `localStorage["pendingReportId"]`, the `pendingReportChanged` window event (listen), the `reportCompleted` window event (fire when the user opens a ready report), mount in `App.jsx` unchanged.
- Three steps, no percentage: 1 "Answers saved", 2 "Writing your report", 3 "Ready".
- "Taking longer" after **5 minutes** (`300000` ms) still `pending`/`processing`.
- Positions: phones bottom-right above the bottom menu, laptops (≥1024 px) top-right — the existing `.report-bubble` rules in `src/index.css`.
- Owner's UI rules: light + medical green, lucide icons (no emoji or ✓/↻ characters), every string in `en` and `mm`, GSAP only on transform/opacity, nothing looping except the small spinner, everything still under `prefers-reduced-motion`, tap targets ≥ 48 px, keyboard and screen-reader usable.
- No new npm dependency. `npm run lint` already fails on old errors: touched files must not gain problems.
- Work on branch `feat/report-progress-card` off `fix/quick-fixes`. Every commit message ends with a blank line and `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. A page refresh or app reopen mid-generation keeps the same start time (does not restart the 5-minute clock) and shows the same step. Test in Task 1 (`ensureStartedAt`).
2. A new check-in on a later day must not inherit yesterday's start time and show "taking longer" at once. Test in Task 1.
3. Before the first poll answers (status unknown) the card shows "Waiting to start", never "Ready" or an error. Test in Task 1.
4. Long Burmese text must not overflow the card at 360 px. Screenshot check in Task 3.
5. The ready card must not stay on screen after the user opens the results, and Home must reload. Manual check in Task 3 (click View in the screenshot run, card gone, `reportCompleted` fired → Home refetch is existing behaviour).

## File Structure

| File | Responsibility |
|---|---|
| `organ-track-fe/src/components/report/reportProgress.js` (new) | Pure: status → stage/step/detail; start-time storage helpers |
| `organ-track-fe/src/components/report/reportProgress.test.js` (new) | `node --test` tests for the module |
| `organ-track-fe/src/components/report/reportText.js` (new) | Bilingual strings |
| `organ-track-fe/src/components/ReportBubble.jsx` (rewrite) | Polling + card + step panel + motion |
| `organ-track-fe/src/components/ProgressRing.jsx` (delete) | No longer used |
| `organ-track-fe/src/pages/Questions.jsx` (~line 285, 294) | Record the start time when a report id is stored |
| `docs/FEATURES_AND_USER_FLOWS.md` §6 | Describe the card |

---

### Task 1: Progress rules module

**Files:**
- Create: `organ-track-fe/src/components/report/reportProgress.js`
- Test: `organ-track-fe/src/components/report/reportProgress.test.js`

**Interfaces:**
- Produces:
  - `export const SLOW_AFTER_MS = 300000`
  - `export function reportProgress(status: string|undefined, startedAt: number|null, now: number): { stage: "working"|"ready"|"failed", activeStep: 2|3, detail: "waiting"|"writing"|"slow"|null }` — `completed` → `{ready, 3, null}`; `failed` → `{failed, 2, null}`; `processing` → `writing`; anything else (`pending`, `undefined`) → `waiting`; working and `now - startedAt >= SLOW_AFTER_MS` → `slow`; `startedAt` null → never slow.
  - `export const STARTED_AT_KEY = "pendingReportStartedAt"`
  - `export function ensureStartedAt(reportId: string, storage: Storage, now: number): number` — stored value format `"<reportId>:<ms>"`; returns the stored ms when the id matches, otherwise stores and returns `now`.

- [ ] **Step 1: Branch and commit the spec and plan**

```bash
git switch -c feat/report-progress-card
git add docs/superpowers/specs/2026-11-23-report-progress-card-design.md docs/superpowers/plans/2026-11-23-report-progress-card.md
git commit -m "docs: design and plan for the daily report progress card"
```

- [ ] **Step 2: Write the failing tests** with `node:test` + `node:assert/strict`, importing from `./reportProgress.js`; a tiny in-memory storage object (`getItem`/`setItem`/`removeItem`) for the storage tests:
  - `pending right after submit is waiting on step 2` → `{stage:"working", activeStep:2, detail:"waiting"}` (startedAt = now).
  - `unknown status before the first poll is waiting` → same for `undefined`.
  - `processing is writing` → detail `"writing"`.
  - `working for 5 minutes is slow` → detail `"slow"` at `now - startedAt === 300000`; `"waiting"` at `299999`.
  - `no start time is never slow` → `startedAt null`, detail `"waiting"`.
  - `completed is ready on step 3` → `{stage:"ready", activeStep:3, detail:null}`.
  - `failed stays on step 2` → `{stage:"failed", activeStep:2, detail:null}`.
  - `ensureStartedAt stores now for a new report`, `keeps the time for the same report` (second call with a later `now` returns the first), `replaces the time of an older report` (stored `"7:1000"`, call for id `"8"` returns the new now).

- [ ] **Step 3: Run, expect FAIL** — `cd organ-track-fe && node --test src/components/report/` → fails with "Cannot find module … reportProgress.js".

- [ ] **Step 4: Implement `reportProgress.js`** per Interfaces (no React, no imports).

- [ ] **Step 5: Run, expect PASS** — same command, all 10 tests pass.

- [ ] **Step 6: Commit** — `feat: add report progress rules with node tests`.

---

### Task 2: Bilingual text

**Files:**
- Create: `organ-track-fe/src/components/report/reportText.js`

**Interfaces:**
- Produces: `export const rText` with `{ en, mm }` entries, used with the existing `tr(entry, lang)` from `components/questions/questionsText.js`. Keys and English text (Burmese written in the same plain register as `questionsText.js`):
  - `preparing` "Preparing your report", `waiting` "Waiting to start", `writing` "Writing your report…", `slow` "This is taking longer than usual. You can keep using the app; we'll keep checking."
  - `ready` "Your report is ready", `view` "View", `failed` "We couldn't prepare your report", `tryAgain` "Try again", `retrying` "Trying again…", `retryError` "That didn't work. Please try again in a moment."
  - `stepSaved` "Answers saved", `stepWriting` "Writing your report", `stepReady` "Ready", `stepOf` "Step {n} of 3"
  - `panelTitle` "Your daily report", `panelNote` "You can keep using the app. We'll let you know here when it's ready."
  - `close` "Close", `hideTitle` "Hide this report?", `hideText` "You can't retry it later.", `hide` "Hide", `keep` "Keep"

- [ ] **Step 1: Write the file** (strings only).
- [ ] **Step 2: Verify** — `node -e "import('./src/components/report/reportText.js').then(m=>{const bad=Object.entries(m.rText).filter(([,v])=>!v.en||!v.mm);console.log(bad.length?bad:'ok')})"` prints `ok`.
- [ ] **Step 3: Commit** — `feat: add bilingual text for the report progress card`.

---

### Task 3: The card

**Files:**
- Modify (rewrite): `organ-track-fe/src/components/ReportBubble.jsx`
- Delete: `organ-track-fe/src/components/ProgressRing.jsx`
- Modify: `organ-track-fe/src/pages/Questions.jsx` (after each `localStorage.setItem("pendingReportId", …)`, call `ensureStartedAt(String(id), localStorage, Date.now())`)

**Interfaces:**
- Consumes: `reportProgress`, `ensureStartedAt`, `STARTED_AT_KEY` (Task 1); `rText` (Task 2); `tr` from `components/questions/questionsText.js`; `useUser` for `language_preference` (`"Bur"` → `mm`).

- [ ] **Step 1: Baseline** — `npx eslint src/components/ReportBubble.jsx src/pages/Questions.jsx` and note the count.

- [ ] **Step 2: Rewrite `ReportBubble.jsx`** with:
  - **State/polling:** same `reportId` from storage + `pendingReportChanged` listener, 3 s polling, `status` (start `undefined`), `startedAt` from `ensureStartedAt` when an id appears, a `now` that ticks every 30 s while working (only to cross the 5-minute line). Derive the view with `reportProgress(status, startedAt, now)`. On `completed`/`failed` stop polling. Remove all fake-progress code.
  - **Card** (`.report-bubble` + `fixed z-[1000] w-[min(20rem,calc(100vw-2rem))]`, white, `rounded-2xl`, `border border-line`, soft shadow): a status icon (`LoaderCircle` with `motion-safe:animate-spin [animation-duration:1.6s]` while working, `CircleCheck` brand-600 when ready, `CircleAlert` red-600 when failed), title (`preparing` / `ready` / `failed`), sub-line (`waiting` / `writing` / `slow`), a three-segment bar (segments `h-1.5 rounded-full`, filled = brand-500, active = brand-300, empty = brand-100; red tint when failed) with `stepOf` as screen-reader/visible small text, and a 48 px × button (`close`). Ready card: the whole card plus a `view` button; failed card: a `tryAgain` button (`retrying` while the request runs, `retryError` on failure).
  - **Tap while working** opens the **panel** (`role="dialog"`, `aria-labelledby` the panel title) above the card on phones / below on laptops, listing the three steps with icons (done = `CircleCheck`, active = spinner, todo = `Circle`) and `panelNote`. Closes on ×, outside click or Escape; focus moves to the panel title on open and back to the card on close.
  - **View / tap ready card:** `localStorage.removeItem("pendingReportId")` and `STARTED_AT_KEY`, `window.dispatchEvent(new Event("reportCompleted"))`, `navigate("/")`.
  - **× on working or ready card:** hide for this page session only (state flag; reappears on reload). **× on failed card:** inline confirm (`hideTitle`, `hideText`, `hide` / `keep`); `hide` clears both storage keys.
  - **Accessibility:** card wrapper has `role="status"` `aria-live="polite"` around the title + sub-line; all controls are real `<button>`s with labels.
  - **Motion (`useGSAP` + `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`):** card enters once (`autoAlpha 0→1`, `y 12→0`, 0.35 s); on `activeStep`/`stage` change the newly filled segment scales in from the left (`scaleX 0→1`, 0.4 s, `transformOrigin: "left"`); panel fades in 0.2 s; on View or hide the card fades out (`autoAlpha 1→0`, `y 0→12`, 0.25 s) before it unmounts (instant under reduced motion). No other animation.

- [ ] **Step 3: Delete `ProgressRing.jsx`**; `grep -rn ProgressRing src` prints nothing.

- [ ] **Step 4: Record the start time in `Questions.jsx`** at both places the id is stored (success and 409 path).

- [ ] **Step 5: Verify build and lint** — `npm run build` succeeds; the eslint command from Step 1 shows no more problems than the baseline; `node --test src/components/report/` still passes.

- [ ] **Step 6: Screenshot check** (method in the `reference-screenshot-workflow` memory: second Vite on port 5181 against a small mock API, temporary `public/__shot-login.html`). The mock serves `/me` (language from a CLI arg), `/daily-check`, `/latest-organ-status` and `/report-status/{id}` returning the status given on its command line. The login page also sets `pendingReportId` (and for the slow state a `pendingReportStartedAt` 6 minutes old). Capture **waiting, writing, slow, ready, failed** in **English at 390 and 1440 px** and **Burmese at 360 px**, plus the open panel once. Expected: text never overflows or overlaps the bottom menu; icons, not characters; ready shows View; failed shows Try again. Then one interaction run: click View → the card disappears and Home is shown. Delete the temporary public files and stop the extra servers afterwards.

- [ ] **Step 7: Commit** — `feat: replace the report bubble with a labelled progress card`.

---

### Task 4: Documentation and memory

**Files:**
- Modify: `docs/FEATURES_AND_USER_FLOWS.md` §6 (components table row: `ProgressRing.jsx` gone, `components/report/`; sequence diagram lines "floating progress bubble appears" / "Tap green bubble" → card / "Tap View"; edge-case rows: queue worker not running → "taking longer" message after 5 min; AI fails → failed card with Try again; page refresh → same step, start time kept; Cancel on failure → × with confirm), `docs/TESTING_GUIDE.md` (frontend now has `node --test src/components/report/`, 10 tests)
- Create: memory `project-report-progress-card.md` + one line in `MEMORY.md`

- [ ] **Step 1: Update the docs** as listed.
- [ ] **Step 2: Save the memory** (what shipped, branch/merge state, the `node --test` convention for pure frontend logic, deferred items).
- [ ] **Step 3: Commit** — `docs: document the daily report progress card`.
- [ ] **Step 4: Final run** — `cd organ-track-fe && node --test src/components/report/ && npm run build`.
