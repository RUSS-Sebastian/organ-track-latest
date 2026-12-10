import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_REMINDER_PREFS,
  REMINDER_HOURS,
  formatReminderHour,
  getReminderPrefs,
  getTextSize,
  isReminderDueToday,
  setReminderPrefs,
  setTextSize,
} from "./displayPrefs.js";

function installMockWindowAndStorage() {
  const store = new Map();
  const events = [];
  const prevStorage = globalThis.localStorage;
  const prevWindow = globalThis.window;
  const prevCustomEvent = globalThis.CustomEvent;

  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  globalThis.CustomEvent = class MockCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  };
  globalThis.window = {
    dispatchEvent: (evt) => events.push(evt),
  };

  return {
    events,
    restore() {
      globalThis.localStorage = prevStorage;
      globalThis.window = prevWindow;
      globalThis.CustomEvent = prevCustomEvent;
    },
  };
}

test("getTextSize defaults to normal and scopes preferences per user with fallback", () => {
  const env = installMockWindowAndStorage();
  try {
    assert.equal(getTextSize(42), "normal");
    assert.equal(getTextSize(null), "normal");

    assert.equal(setTextSize(42, "large"), "large");
    assert.equal(getTextSize(42), "large");
    assert.equal(getTextSize(99), "normal");

    assert.equal(setTextSize(null, "large"), "large");
    assert.equal(getTextSize(undefined), "large");

    assert.equal(setTextSize(42, "unexpected"), "normal");
    assert.equal(getTextSize(42), "normal");

    assert.equal(env.events.filter((e) => e.type === "textSizeChanged").length, 3);
  } finally {
    env.restore();
  }
});

test("getReminderPrefs defaults and setReminderPrefs normalizes + dispatches reminderPrefsChanged", () => {
  const env = installMockWindowAndStorage();
  try {
    assert.deepEqual(getReminderPrefs(7), DEFAULT_REMINDER_PREFS);
    assert.deepEqual(REMINDER_HOURS, [8, 12, 18, 20, 21]);

    const saved = setReminderPrefs(7, { enabled: true, hour: 18 });
    assert.deepEqual(saved, { enabled: true, hour: 18 });
    assert.deepEqual(getReminderPrefs(7), { enabled: true, hour: 18 });
    assert.deepEqual(getReminderPrefs(8), DEFAULT_REMINDER_PREFS);

    const clamped = setReminderPrefs(7, { enabled: 1, hour: 99 });
    assert.deepEqual(clamped, { enabled: true, hour: 23 });

    assert.equal(env.events.filter((e) => e.type === "reminderPrefsChanged").length, 2);
  } finally {
    env.restore();
  }
});

test("isReminderDueToday checks enabled, checkinState === 'todo', and local hour >= prefs.hour", () => {
  const at1959 = new Date(2026, 11, 10, 19, 59, 0);
  const at2000 = new Date(2026, 11, 10, 20, 0, 0);
  const at2130 = new Date(2026, 11, 10, 21, 30, 0);

  assert.equal(isReminderDueToday({ enabled: false, hour: 20 }, "todo", at2130), false);
  assert.equal(isReminderDueToday({ enabled: true, hour: 20 }, "done", at2130), false);
  assert.equal(isReminderDueToday({ enabled: true, hour: 20 }, "loading", at2130), false);
  assert.equal(isReminderDueToday({ enabled: true, hour: 20 }, "todo", at1959), false);
  assert.equal(isReminderDueToday({ enabled: true, hour: 20 }, "todo", at2000), true);
  assert.equal(isReminderDueToday({ enabled: true, hour: 20 }, "todo", at2130), true);
});

test("formatReminderHour returns bilingual labels", () => {
  assert.equal(formatReminderHour(8, "en"), "8:00 AM");
  assert.equal(formatReminderHour(8, "mm"), "မနက် ၈:၀၀");
  assert.equal(formatReminderHour(20, "en"), "8:00 PM");
  assert.equal(formatReminderHour(20, "mm"), "ည ၈:၀၀");
});
