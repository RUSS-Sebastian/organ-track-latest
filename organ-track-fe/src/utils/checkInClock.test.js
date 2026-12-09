import { afterEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  checkInDateString,
  DAY_RESET_PRESETS,
  formatResetHour,
  getDayResetHour,
  localDateString,
  nextDayReset,
  setDayResetHour,
} from "./checkInClock.js";

const origLocalStorage = globalThis.localStorage;
const origWindow = globalThis.window;

function installMockStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  return store;
}

afterEach(() => {
  globalThis.localStorage = origLocalStorage;
  globalThis.window = origWindow;
});

describe("DAY_RESET_PRESETS", () => {
  test("exposes expected presets [0, 4, 6, 12]", () => {
    assert.deepEqual(DAY_RESET_PRESETS, [0, 4, 6, 12]);
  });
});

describe("localDateString", () => {
  test("formats local YYYY-MM-DD with zero-padding", () => {
    assert.equal(localDateString(new Date(2026, 0, 5, 14, 30)), "2026-01-05");
    assert.equal(localDateString(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
  });
});

describe("checkInDateString", () => {
  test("with resetHour 0 always returns local calendar date", () => {
    assert.equal(checkInDateString(new Date(2026, 11, 9, 0, 15), 0), "2026-12-09");
    assert.equal(checkInDateString(new Date(2026, 11, 9, 23, 59), 0), "2026-12-09");
  });

  test("before resetHour shifts back 1 calendar day", () => {
    assert.equal(checkInDateString(new Date(2026, 11, 9, 3, 59), 4), "2026-12-08");
    assert.equal(checkInDateString(new Date(2026, 11, 9, 0, 0), 6), "2026-12-08");
    assert.equal(checkInDateString(new Date(2026, 11, 9, 11, 59), 12), "2026-12-08");
  });

  test("at or after resetHour stays on same calendar day", () => {
    assert.equal(checkInDateString(new Date(2026, 11, 9, 4, 0), 4), "2026-12-09");
    assert.equal(checkInDateString(new Date(2026, 11, 9, 6, 0), 6), "2026-12-09");
    assert.equal(checkInDateString(new Date(2026, 11, 9, 12, 0), 12), "2026-12-09");
  });

  test("handles month and year rollovers (Jan 1 02:30 -> Dec 31 previous year, Mar 1 -> Feb 28/29)", () => {
    assert.equal(checkInDateString(new Date(2027, 0, 1, 2, 30), 4), "2026-12-31");
    assert.equal(checkInDateString(new Date(2026, 2, 1, 1, 0), 4), "2026-02-28");
    assert.equal(checkInDateString(new Date(2024, 2, 1, 1, 0), 4), "2024-02-29");
  });
});

describe("nextDayReset", () => {
  test("returns today at resetHour when from is before resetHour", () => {
    const res = nextDayReset(new Date(2026, 11, 9, 2, 30, 15, 250), 4);
    assert.equal(res.getFullYear(), 2026);
    assert.equal(res.getMonth(), 11);
    assert.equal(res.getDate(), 9);
    assert.equal(res.getHours(), 4);
    assert.equal(res.getMinutes(), 0);
    assert.equal(res.getSeconds(), 0);
    assert.equal(res.getMilliseconds(), 0);
  });

  test("returns tomorrow at resetHour when from is at or after resetHour", () => {
    const atBoundary = nextDayReset(new Date(2026, 11, 9, 4, 0, 0, 0), 4);
    assert.equal(atBoundary.getDate(), 10);
    assert.equal(atBoundary.getHours(), 4);

    const midnight = nextDayReset(new Date(2026, 11, 9, 23, 45, 0, 0), 0);
    assert.equal(midnight.getDate(), 10);
    assert.equal(midnight.getHours(), 0);
  });

  test("rolls over year boundary on Dec 31 after resetHour", () => {
    const res = nextDayReset(new Date(2026, 11, 31, 22, 0, 0, 0), 6);
    assert.equal(res.getFullYear(), 2027);
    assert.equal(res.getMonth(), 0);
    assert.equal(res.getDate(), 1);
    assert.equal(res.getHours(), 6);
  });
});

describe("getDayResetHour and setDayResetHour", () => {
  test("returns 0 when userId is missing or storage is missing/invalid", () => {
    installMockStorage({
      day_reset_hour_1: "25",
      day_reset_hour_2: "-1",
      day_reset_hour_3: "abc",
      day_reset_hour_4: "4",
    });
    assert.equal(getDayResetHour(null), 0);
    assert.equal(getDayResetHour(undefined), 0);
    assert.equal(getDayResetHour(1), 0);
    assert.equal(getDayResetHour(2), 0);
    assert.equal(getDayResetHour(3), 0);
    assert.equal(getDayResetHour(99), 0);
    assert.equal(getDayResetHour(4), 4);
  });

  test("falls back safely when localStorage throws", () => {
    globalThis.localStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    assert.equal(getDayResetHour(7), 0);
  });

  test("setDayResetHour clamps 0..23, writes storage, and dispatches dayResetHourChanged", () => {
    const store = installMockStorage();
    const events = [];
    globalThis.window = {
      dispatchEvent: (ev) => events.push(ev.type),
    };

    setDayResetHour(42, 6);
    assert.equal(store.get("day_reset_hour_42"), "6");
    assert.equal(getDayResetHour(42), 6);

    setDayResetHour(42, 99);
    assert.equal(store.get("day_reset_hour_42"), "23");

    setDayResetHour(42, -5);
    assert.equal(store.get("day_reset_hour_42"), "0");

    assert.deepEqual(events, ["dayResetHourChanged", "dayResetHourChanged", "dayResetHourChanged"]);
  });
});

describe("formatResetHour", () => {
  test("returns readable English and Burmese labels for presets and generic fallback", () => {
    assert.equal(formatResetHour(0, "en"), "12:00 AM (Midnight)");
    assert.equal(formatResetHour(0, "mm"), "ည ၁၂:၀၀ (သန်းခေါင်)");
    assert.equal(formatResetHour(4, "en"), "4:00 AM");
    assert.equal(formatResetHour(4, "mm"), "မနက် ၄:၀၀");
    assert.equal(formatResetHour(6, "en"), "6:00 AM");
    assert.equal(formatResetHour(6, "mm"), "မနက် ၆:၀၀");
    assert.equal(formatResetHour(12, "en"), "12:00 PM (Noon)");
    assert.equal(formatResetHour(12, "mm"), "နေ့လယ် ၁၂:၀၀");
    assert.equal(formatResetHour(9, "en"), "09:00");
    assert.equal(formatResetHour(17, "mm"), "17:00");
  });
});
