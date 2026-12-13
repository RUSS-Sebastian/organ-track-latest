import { afterEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { clearUserClientData } from "./clearUserClientData.js";

const origLocalStorage = globalThis.localStorage;
const origSessionStorage = globalThis.sessionStorage;
const origWindow = globalThis.window;

function installMockLocalStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  globalThis.localStorage = {
    get length() {
      return store.size;
    },
    key: (i) => Array.from(store.keys())[i] ?? null,
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  return store;
}

function installMockSessionStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  globalThis.sessionStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  return store;
}

afterEach(() => {
  globalThis.localStorage = origLocalStorage;
  globalThis.sessionStorage = origSessionStorage;
  globalThis.window = origWindow;
});

describe("clearUserClientData", () => {
  test("removes tokens, pending report keys, privacyMask, all draft prefixes, and sessionStorage flag", () => {
    const local = installMockLocalStorage({
      token: "secret-token",
      pendingReportId: "42",
      pendingReportStartedAt: "1700000000000",
      privacyMask: "1",
      emergencyRegion: "yangon",
      draft_organ_3_user_7: '{"answers":{}}',
      draft_organ_12_user_99: '{"answers":{}}',
      draft_daily_user_7: '{"answers":{}}',
      "checkin-v3-draft-7-2026-12-10": '{"entries":{}}',
      "checkin-v3-draft-anon-2026-12-10": '{"entries":{}}',
      landingLang: "mm",
      day_reset_hour_7: "6",
    });
    const session = installMockSessionStorage({
      privacyMaskHydratedFor: "7",
      otherSessionKey: "keep",
    });
    const events = [];
    globalThis.window = {
      dispatchEvent: (ev) => events.push(ev.type),
    };

    clearUserClientData(7);

    assert.equal(local.has("token"), false);
    assert.equal(local.has("pendingReportId"), false);
    assert.equal(local.has("pendingReportStartedAt"), false);
    assert.equal(local.has("privacyMask"), false);
    assert.equal(local.has("emergencyRegion"), false);
    assert.equal(local.has("draft_organ_3_user_7"), false);
    assert.equal(local.has("draft_organ_12_user_99"), false);
    assert.equal(local.has("draft_daily_user_7"), false);
    assert.equal(local.has("checkin-v3-draft-7-2026-12-10"), false);
    assert.equal(local.has("checkin-v3-draft-anon-2026-12-10"), false);

    // Non-sensitive preferences remain untouched
    assert.equal(local.get("landingLang"), "mm");
    assert.equal(local.get("day_reset_hour_7"), "6");

    assert.equal(session.has("privacyMaskHydratedFor"), false);
    assert.equal(session.get("otherSessionKey"), "keep");

    assert.deepEqual(events, ["privacyMaskChanged"]);
  });

  test("handles missing or throwing storage and missing window gracefully", () => {
    globalThis.localStorage = {
      get length() {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    globalThis.sessionStorage = {
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    globalThis.window = undefined;

    assert.doesNotThrow(() => clearUserClientData());
  });
});
