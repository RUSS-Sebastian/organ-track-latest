// Run with: node --test "src/components/report/*.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { reportProgress, ensureStartedAt, STARTED_AT_KEY, SLOW_AFTER_MS } from "./reportProgress.js";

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
