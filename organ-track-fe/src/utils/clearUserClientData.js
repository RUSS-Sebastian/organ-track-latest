// Clears auth tokens, pending report flags, privacy mask state, and
// questionnaire drafts from browser storage on logout, 401, password reset,
// or account deletion so a shared phone never leaks the previous user's data.
// Zero React dependencies so it can be unit-tested with node --test.

const EXACT_KEYS = ["token", "pendingReportId", "pendingReportStartedAt", "privacyMask", "emergencyRegion"];
const DRAFT_PREFIXES = ["draft_organ_", "draft_daily_user_", "checkin-v3-draft-"];
const STORAGE_PROPS = new Set(["getItem", "setItem", "removeItem", "clear", "key", "length"]);

function collectStorageKeys(storage) {
  const keys = new Set();
  if (typeof storage.length === "number" && typeof storage.key === "function") {
    for (let i = 0; i < storage.length; i += 1) {
      const k = storage.key(i);
      if (k) keys.add(k);
    }
  }
  for (const k of Object.keys(storage)) {
    if (!STORAGE_PROPS.has(k)) {
      keys.add(k);
    }
  }
  return keys;
}

export function clearUserClientData() {
  if (typeof localStorage !== "undefined" && localStorage) {
    try {
      for (const key of EXACT_KEYS) {
        localStorage.removeItem(key);
      }
      for (const key of collectStorageKeys(localStorage)) {
        if (DRAFT_PREFIXES.some((prefix) => key.startsWith(prefix))) {
          localStorage.removeItem(key);
        }
      }
    } catch {
      // Ignore storage errors (private mode / blocked storage).
    }
  }

  if (typeof sessionStorage !== "undefined" && sessionStorage) {
    try {
      sessionStorage.removeItem("privacyMaskHydratedFor");
    } catch {
      // Ignore storage errors (private mode / blocked storage).
    }
  }

  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    const event = typeof Event === "function" ? new Event("privacyMaskChanged") : { type: "privacyMaskChanged" };
    window.dispatchEvent(event);
  }
}
