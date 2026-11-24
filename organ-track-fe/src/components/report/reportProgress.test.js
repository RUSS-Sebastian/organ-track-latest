// Run with: node --test "src/components/report/*.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { reportProgress, ensureStartedAt, pollDecision, closeAction, STARTED_AT_KEY, SLOW_AFTER_MS } from "./reportProgress.js";

const NOW = 1_800_000_000_000;

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
}

test("pending right after submit is waiting on step 2", () => {
  assert.deepEqual(reportProgress("pending", NOW, NOW), { stage: "working", activeStep: 2, detail: "waiting" });
});

test("unknown status before the first poll is waiting", () => {
  assert.deepEqual(reportProgress(undefined, NOW, NOW), { stage: "working", activeStep: 2, detail: "waiting" });
});

test("processing is writing", () => {
  assert.deepEqual(reportProgress("processing", NOW, NOW), { stage: "working", activeStep: 2, detail: "writing" });
});

test("working for 5 minutes is slow", () => {
  assert.equal(SLOW_AFTER_MS, 300000);
  assert.equal(reportProgress("processing", NOW - 300000, NOW).detail, "slow");
  assert.equal(reportProgress("pending", NOW - 299999, NOW).detail, "waiting");
});

test("no start time is never slow", () => {
  assert.equal(reportProgress("pending", null, NOW).detail, "waiting");
});

test("completed is ready on step 3", () => {
  assert.deepEqual(reportProgress("completed", NOW - 600000, NOW), { stage: "ready", activeStep: 3, detail: null });
});

test("failed stays on step 2", () => {
  assert.deepEqual(reportProgress("failed", NOW - 600000, NOW), { stage: "failed", activeStep: 2, detail: null });
});

test("ensureStartedAt stores now for a new report", () => {
  const storage = memoryStorage();
  assert.equal(ensureStartedAt("8", storage, NOW), NOW);
  assert.equal(storage.getItem(STARTED_AT_KEY), `8:${NOW}`);
});

test("ensureStartedAt keeps the time for the same report", () => {
  const storage = memoryStorage();
  ensureStartedAt("8", storage, NOW);
  assert.equal(ensureStartedAt("8", storage, NOW + 120000), NOW);
});

test("ensureStartedAt replaces the time of an older report", () => {
  const storage = memoryStorage({ [STARTED_AT_KEY]: "7:1000" });
  assert.equal(ensureStartedAt("8", storage, NOW), NOW);
  assert.equal(storage.getItem(STARTED_AT_KEY), `8:${NOW}`);
});

// Review I1: after logout or another user's login the stored id changes or the server refuses.
test("pollDecision resets when the stored report id no longer matches", () => {
  assert.equal(pollDecision({ storedId: null, reportId: "21", httpStatus: 200, status: "processing" }), "reset");
  assert.equal(pollDecision({ storedId: "22", reportId: "21", httpStatus: 200, status: "processing" }), "reset");
});

test("pollDecision resets when the server says the report is not this user's", () => {
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: 404 }), "reset");
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: 401 }), "reset");
});

test("pollDecision stops on a final status and keeps going otherwise", () => {
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: 200, status: "completed" }), "stop");
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: 200, status: "failed" }), "stop");
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: 200, status: "processing" }), "continue");
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: 500 }), "continue");
  assert.equal(pollDecision({ storedId: "21", reportId: "21", httpStatus: null }), "continue");
});

// Review I2: closing a ready card should clear it for good.
test("closeAction clears a ready card, confirms a failed one, hides a working one", () => {
  assert.equal(closeAction("ready"), "clear");
  assert.equal(closeAction("failed"), "confirm");
  assert.equal(closeAction("working"), "hide");
});
