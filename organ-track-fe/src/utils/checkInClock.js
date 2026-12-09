// Night-shift day-boundary helpers for daily check-in, build-up, and clinic summary.
// Zero React dependencies so it can be unit-tested with node --test.

export const DAY_RESET_PRESETS = [0, 4, 6, 12];

const STORAGE_PREFIX = "day_reset_hour_";

const PRESET_LABELS = {
  0: { en: "12:00 AM (Midnight)", mm: "ည ၁၂:၀၀ (သန်းခေါင်)" },
  4: { en: "4:00 AM", mm: "မနက် ၄:၀၀" },
  6: { en: "6:00 AM", mm: "မနက် ၆:၀၀" },
  12: { en: "12:00 PM (Noon)", mm: "နေ့လယ် ၁၂:၀၀" },
};

function clampHour(hour) {
  const n = Number(hour);
  if (!Number.isFinite(n)) return 0;
  return Math.min(23, Math.max(0, Math.trunc(n)));
}

export function getDayResetHour(userId) {
  if (!userId) return 0;
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (raw === null || raw === undefined) return 0;
    const trimmed = String(raw).trim();
    if (!/^\d+$/.test(trimmed)) return 0;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isInteger(parsed) && parsed >= 0 && parsed <= 23 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function setDayResetHour(userId, hour) {
  const clamped = clampHour(hour);
  if (userId) {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${userId}`, String(clamped));
    } catch {
      // ignore storage failures (private mode / blocked storage)
    }
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("dayResetHourChanged"));
  }
  return clamped;
}

export function localDateString(date = new Date()) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function checkInDateString(date = new Date(), resetHour = 0) {
  const h = clampHour(resetHour);
  if (h <= 0 || date.getHours() >= h) {
    return localDateString(date);
  }
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() - 1);
  return localDateString(shifted);
}

export function nextDayReset(from = new Date(), resetHour = 0) {
  const h = clampHour(resetHour);
  const target = new Date(from);
  if (from.getHours() >= h) {
    target.setDate(target.getDate() + 1);
  }
  target.setHours(h, 0, 0, 0);
  return target;
}

export function formatResetHour(hour, lang = "en") {
  const h = clampHour(hour);
  const entry = PRESET_LABELS[h];
  if (entry) {
    return entry[lang] ?? entry.en;
  }
  return `${String(h).padStart(2, "0")}:00`;
}
