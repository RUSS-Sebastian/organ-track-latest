// Display & reminder preferences stored locally per user.
// Zero React dependencies so helpers can be unit-tested with node --test.

export const TEXT_SIZE_OPTIONS = ["normal", "large"];
export const REMINDER_HOURS = [8, 12, 18, 20, 21];
export const DEFAULT_REMINDER_PREFS = Object.freeze({ enabled: false, hour: 20 });

const TEXT_SIZE_PREFIX = "text_size_";
const REMINDER_PREFIX = "checkin_reminder_";
const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

const PRESET_HOUR_LABELS = {
  8: { en: "8:00 AM", mm: "မနက် ၈:၀၀" },
  12: { en: "12:00 PM", mm: "နေ့လယ် ၁၂:၀၀" },
  18: { en: "6:00 PM", mm: "ညနေ ၆:၀၀" },
  20: { en: "8:00 PM", mm: "ည ၈:၀၀" },
  21: { en: "9:00 PM", mm: "ည ၉:၀၀" },
};

function textSizeKey(userId) {
  return userId ? `${TEXT_SIZE_PREFIX}${userId}` : `${TEXT_SIZE_PREFIX}default`;
}

function reminderKey(userId) {
  return userId ? `${REMINDER_PREFIX}${userId}` : `${REMINDER_PREFIX}default`;
}

function normalizeTextSize(size) {
  return size === "large" ? "large" : "normal";
}

function normalizeHour(hour, fallback = DEFAULT_REMINDER_PREFS.hour) {
  if (hour === null || hour === undefined || hour === "") return fallback;
  const n = Number(hour);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(23, Math.max(0, Math.trunc(n)));
}

export function getTextSize(userId) {
  if (typeof localStorage === "undefined") return "normal";
  try {
    const raw = localStorage.getItem(textSizeKey(userId));
    return normalizeTextSize(raw);
  } catch {
    return "normal";
  }
}

export function setTextSize(userId, size) {
  const next = normalizeTextSize(size);
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(textSizeKey(userId), next);
    } catch {
      // Ignore storage errors (private mode / quota).
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("textSizeChanged", { detail: { userId: userId ?? null, size: next } }));
  }
  return next;
}

export function getReminderPrefs(userId) {
  if (typeof localStorage === "undefined") return { ...DEFAULT_REMINDER_PREFS };
  try {
    const raw = localStorage.getItem(reminderKey(userId));
    if (!raw) return { ...DEFAULT_REMINDER_PREFS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { ...DEFAULT_REMINDER_PREFS };
    return {
      enabled: Boolean(parsed.enabled),
      hour: normalizeHour(parsed.hour),
    };
  } catch {
    return { ...DEFAULT_REMINDER_PREFS };
  }
}

export function setReminderPrefs(userId, prefs) {
  const next = {
    enabled: Boolean(prefs?.enabled),
    hour: normalizeHour(prefs?.hour),
  };
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(reminderKey(userId), JSON.stringify(next));
    } catch {
      // Ignore storage errors (private mode / quota).
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("reminderPrefsChanged", { detail: { userId: userId ?? null, prefs: next } }));
  }
  return next;
}

export function isReminderDueToday(prefs, checkinState, nowDate = new Date()) {
  if (!prefs?.enabled || checkinState !== "todo") return false;
  if (!(nowDate instanceof Date) || Number.isNaN(nowDate.getTime())) return false;
  const hour = normalizeHour(prefs.hour);
  return nowDate.getHours() >= hour;
}

export function formatReminderHour(hour, lang = "en") {
  const h = normalizeHour(hour);
  const preset = PRESET_HOUR_LABELS[h];
  if (preset) return preset[lang] ?? preset.en;
  if (lang === "mm") {
    const digits = String(h).padStart(2, "0").replace(/[0-9]/g, (d) => MY_DIGITS[d]);
    return `${digits}:၀၀`;
  }
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${period}`;
}
