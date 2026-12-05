# Future work

This file records features that were removed or deliberately deferred, so the design knowledge
survives the code. Read the linked feature document before rebuilding anything here.

---

## Report Store (date-range health analysis)

**Status:** removed 2026-12-05. Not reachable from the UI since the initial build (the nav tab was
hidden while the feature was unfinished). Rebuild as the 30-day "summary to show your doctor"
described in [PROJECT_ANALYSIS_AND_ROADMAP.md §3.3](PROJECT_ANALYSIS_AND_ROADMAP.md#33-basic-gaps).

### What it was meant to do

Summarize a date range of daily reports into an overall score, per-organ statistics, habit streaks
and recommendations, with a saved list of past range reports and a detail page.

### What existed before removal (all deleted)

| Piece | File |
|---|---|
| Report list (mock) | `organ-track-fe/src/pages/Report.jsx` → `components/TrackReport.jsx` |
| Date range + generate | `organ-track-fe/src/pages/ReportInput.jsx` (`/ReportInput`) |
| Report detail (hard-coded) | `organ-track-fe/src/pages/ReportDetails.jsx` (`/report-details`) |
| API endpoint | `POST /api/health-report/generate` → `Api/HealthAnalysisController::generatePrompt` |
| Prompt | `organ-track-be/app/Prompts/HealthRangeAnalysisPrompt.php` |
| Model (no table) | `organ-track-be/app/Models/HealthRangeReport.php` (`health_range_reports`) |

### Why it was removed (defects found)

1. The controller returned **no response on success** after the AI call, so the client received an
   empty `200` and treated every success as a failure (`ReportInput.jsx` required
   `response.data.success`).
2. The AI parser required an `organs` key that the prompt never asked for, so valid AI output was
   discarded.
3. `orderBy('report.report_date')` referenced a relation that was never joined (likely SQL error).
4. `$item->report->report_date->toDateString()` assumed a date cast, but `HealthReport` has no
   casts, so `report_date` is a string.
5. The report list simulated 47 reports with a delay; rename/delete only changed local state.
6. The detail page used hard-coded sample data.
7. The `health_range_reports` table never existed in migrations or the development database.

The endpoint also had no throttle and no cap on the date range (see
[DEEPSEEK.md §2.2](../DEEPSEEK.md)), so it was an AI cost/DoS risk as well as a broken feature.

### Rebuild plan

**Product**

- Replace the generic "Report Store" with a **30-day summary to show a doctor**: overall trend,
  per-organ changes, habits that improved or worsened, and a printable/shareable summary.
- Do not show a medical diagnosis; keep the existing disclaimer.

**Backend**

- One authenticated endpoint (for example `POST /api/health-reports/range`) behind
  `auth:sanctum` + `verified`, scoped with `Auth::id()`.
- Validate `start_date`, `end_date`, a maximum span (for example 31 days) and
  `end_date >= start_date`; add a per-user rate limiter in `AppServiceProvider`.
- Aggregate `health_reports` + `health_report_organs` for the caller only.
- Queue the AI call (a job, like the daily report) instead of a synchronous request; store a
  `pending`/`completed`/`failed` status and expose a status endpoint the UI can poll.
- On success return an explicit `{ "success": true, "report": { ... } }`; on AI failure return a
  clear error without losing the saved report.
- Keep prompts in `app/Prompts/`, use `OpenRouterClient`, and make the prompt and the response
  parser agree on the JSON shape (ask for `organs` if the parser needs it, or drop the check).

**Data**

- Persist to a new `health_range_reports` table (`user_id`, `start_date`, `end_date`,
  `overall_score`, `ai_report`, timestamps).
- This needs owner approval and a migration that matches the live `organ_track` database
  (`CLAUDE.md`, [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)). Do not create the table without that
  approval.

**Frontend**

- Real list page from the API (no mock data), a date picker with validation, a detail page that
  reads the saved report, and bilingual copy (`Eng` / `Bur`).
- Restore the navigation entry only when the flow works end to end.
- Add the routes back to `App.jsx` and `NAV_ITEMS` in `components/app/navItems.js`.

**Tests**

- Date-span and date-order validation, ownership (another user's reports never included), empty
  range, AI failure, successful persistence, and the status/polling flow.
- Frontend pure-logic tests for date-range formatting and report progress, matching the existing
  `node --test` style.

### References

- [FEATURES_AND_USER_FLOWS.md §9](FEATURES_AND_USER_FLOWS.md#9-report-store-date-range-health-analysis--removed-2026-12-05)
- [TECHNICAL_DECISIONS.md TD-18](TECHNICAL_DECISIONS.md#td-18-report-store-built-ui-first-with-mock-data)
- [PROJECT_ANALYSIS_AND_ROADMAP.md](PROJECT_ANALYSIS_AND_ROADMAP.md)
