// Rules for the daily report progress card (ReportBubble.jsx).
// Pure functions, tested with: node --test "src/components/report/*.test.js"

/** After this long still waiting or writing, the card says it is taking longer. */
export const SLOW_AFTER_MS = 5 * 60 * 1000;

/** localStorage key holding "<reportId>:<ms>", when the report was first seen. */
export const STARTED_AT_KEY = "pendingReportStartedAt";

/**
 * What the card shows for a report status from GET /report-status/{id}.
 * Steps: 1 answers saved, 2 writing, 3 ready. An unknown status (before the
 * first poll answers) counts as waiting.
 */
export function reportProgress(status, startedAt, now) {
  if (status === "completed") return { stage: "ready", activeStep: 3, detail: null };
  if (status === "failed") return { stage: "failed", activeStep: 2, detail: null };

  const slow = startedAt != null && now - startedAt >= SLOW_AFTER_MS;
  const detail = slow ? "slow" : status === "processing" ? "writing" : "waiting";
  return { stage: "working", activeStep: 2, detail };
}

/**
 * The time this report was first seen. Kept across reloads for the same
 * report; replaced when a different report id is stored.
 */
export function ensureStartedAt(reportId, storage, now) {
  const saved = storage.getItem(STARTED_AT_KEY);
  if (saved) {
    const [savedId, ms] = saved.split(":");
    if (savedId === String(reportId) && Number.isFinite(Number(ms))) return Number(ms);
  }
  storage.setItem(STARTED_AT_KEY, `${reportId}:${now}`);
  return now;
}

// After each status check: "reset" when the report is no longer ours (logout, another user,
// 401/404), "stop" on a final status, otherwise "continue" (network errors keep trying).
export function pollDecision({ storedId, reportId, httpStatus, status }) {
  if (storedId !== reportId) return "reset";
  if (httpStatus === 401 || httpStatus === 404) return "reset";
  if (status === "completed" || status === "failed") return "stop";
  return "continue";
}

// What × does: a ready card is cleared for good, a failed one asks first, a working one hides for the session.
export function closeAction(stage) {
  if (stage === "ready") return "clear";
  if (stage === "failed") return "confirm";
  return "hide";
}
