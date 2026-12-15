// Pure helpers for /clinic-summary and measurement sparklines (no React, no network).
import { formatShortDate } from "../home/homeText.js";

export const DAYS_OPTIONS = [7, 14, 30];

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];
const KG_PER_LB = 0.45359237;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const SENSITIVE_MEDICINE_KEYS = new Set([
  "sleep_mental",
  "hiv",
  "hepatitis",
  "tb",
  "hormones",
  "sleep or mental health medicine",
  "sleep or mental-health medicine",
  "hiv medicine",
  "hepatitis medicine",
  "tb medicine",
  "hormones or birth-control pills",
]);

export const SENSITIVE_CONDITION_KEYS = new Set([
  "hiv",
  "tuberculosis",
  "tb",
  "tuberculosis (tb)",
  "hepatitis_b",
  "hepatitis b",
  "hepatitis_c",
  "hepatitis c",
  "depression",
  "anxiety",
]);

const SENSITIVE_CONDITION_SUBSTRINGS = [
  "hiv",
  "tuberculosis",
  "(tb)",
  "hepatitis b",
  "hepatitis c",
  "depression",
  "anxiety",
];

/** Whether a health-profile condition key or label is private under Privacy Shield. */
export function isSensitiveCondition(raw) {
  const norm = String(raw ?? "").trim().toLowerCase();
  if (!norm) return false;
  const underscored = norm.replace(/\s+/g, "_");
  if (SENSITIVE_CONDITION_KEYS.has(norm) || SENSITIVE_CONDITION_KEYS.has(underscored)) return true;
  return SENSITIVE_CONDITION_SUBSTRINGS.some((sub) => norm.includes(sub));
}

/** Normalize condition strings into display items with sensitivity flags. */
export function normalizeConditionItems(conditions) {
  if (!Array.isArray(conditions)) return [];
  const items = [];
  for (const entry of conditions) {
    const raw = String(entry ?? "").trim();
    if (!raw) continue;
    items.push({
      key: raw.toLowerCase().replace(/\s+/g, "_"),
      rawLabel: raw,
      sensitive: isSensitiveCondition(raw),
    });
  }
  return items;
}

/** Convert ASCII digits to Burmese digits when lang === "mm". */
export function formatClinicDigits(val, lang) {
  if (val === null || val === undefined) return "";
  const text = String(val);
  return lang === "mm" ? text.replace(/[0-9]/g, (d) => MY_DIGITS[d]) : text;
}

/** Round to 1 decimal place. */
const round1 = (value) => Math.round(value * 10) / 10;

/** Convert kg to lb rounded to 1 decimal place. */
export function kgToLb(kg) {
  const n = Number(kg);
  if (kg === null || kg === undefined || kg === "" || !Number.isFinite(n)) return null;
  return round1(n / KG_PER_LB);
}

/** Format weight with both kg and lb: "64.5 kg (142.2 lb)". */
export function formatWeightDual(kg, lang) {
  const n = Number(kg);
  if (kg === null || kg === undefined || kg === "" || !Number.isFinite(n)) return "";
  const lb = kgToLb(n);
  return `${formatClinicDigits(round1(n), lang)} kg (${formatClinicDigits(lb, lang)} lb)`;
}

/** Format a blood pressure reading as "142/92 mmHg" (Burmese digits in "mm"). */
export function formatBp(entry, lang) {
  if (!entry || entry.systolic === undefined || entry.diastolic === undefined) return "";
  return `${formatClinicDigits(entry.systolic, lang)}/${formatClinicDigits(entry.diastolic, lang)} mmHg`;
}

/** Format a mood screen score as "3 / 6" (Burmese digits in "mm"). */
export function formatMoodScore(entry, lang) {
  if (!entry || entry.score === undefined || entry.score === null) return "";
  const max = entry.max ?? 6;
  return `${formatClinicDigits(entry.score, lang)} / ${formatClinicDigits(max, lang)}`;
}

/** Whether a sensitive item should currently be hidden behind a tap-to-reveal button. */
export function shouldMaskItem(item, maskOn, revealedKeys, key) {
  return Boolean(maskOn && item?.sensitive && !revealedKeys?.[key]);
}

/** Whether any measurement bucket has at least one reading. */
export function hasAnyMeasurement(measurements) {
  if (!measurements || typeof measurements !== "object") return false;
  return ["bp", "sugar", "hba1c", "weight", "waist"].some(
    (k) => Array.isArray(measurements[k]) && measurements[k].length > 0,
  );
}

/** Whether Home's compact measurements card should render (bp, sugar, or weight). */
export function hasRecentHomeMeasurements(measurements) {
  if (!measurements || typeof measurements !== "object") return false;
  return ["bp", "sugar", "weight"].some(
    (k) => Array.isArray(measurements[k]) && measurements[k].length > 0,
  );
}

/** True when the summary payload has any profile, sign, warning, measurement, mood, adherence, or habit data. */
export function hasAnyClinicalData(summary) {
  if (!summary || typeof summary !== "object") return false;
  if (summary.profile?.has_profile) return true;
  if (Array.isArray(summary.open_signs) && summary.open_signs.length > 0) return true;
  if (Array.isArray(summary.recent_warnings) && summary.recent_warnings.length > 0) return true;
  if (hasAnyMeasurement(summary.measurements)) return true;
  if ((summary.medication_adherence?.answered_days ?? 0) > 0) return true;
  if (Array.isArray(summary.mood) && summary.mood.length > 0) return true;
  if (Array.isArray(summary.habits?.watch) && summary.habits.watch.length > 0) return true;
  if (Array.isArray(summary.habits?.helping) && summary.habits.helping.length > 0) return true;
  return false;
}

/** Badge tone for warning urgency levels. */
export function warningTone(level) {
  if (level === "emergency_now" || level === "urgent_today") return "red";
  if (level === "within_2_days" || level === "within_2_weeks" || level === "see_soon") return "amber";
  return "slate";
}

/** Format "YYYY-MM-DD" as "14 Feb 2027" / "ဖေဖော်ဝါရီ ၁၄ ၂၀၂၇". */
export function formatClinicDate(ymd, lang) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(String(ymd))) return String(ymd ?? "");
  const year = formatClinicDigits(String(ymd).slice(0, 4), lang);
  return `${formatShortDate(String(ymd), lang)} ${year}`;
}

/** Parse a YYYY-MM-DD string into a UTC timestamp in ms, or null if invalid. */
function parseYmdUtc(ymd) {
  if (!ymd || typeof ymd !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return ms;
}

/** Number of calendar days from olderYmd to newerYmd, or null if either is invalid. */
export function daysBetweenYmd(olderYmd, newerYmd) {
  const older = parseYmdUtc(olderYmd);
  const newer = parseYmdUtc(newerYmd);
  if (older === null || newer === null) return null;
  return Math.round((newer - older) / MS_PER_DAY);
}

/** True when a profile section's last-updated date is strictly older than maxDays (default 180). */
export function isSectionStale(updatedYmd, referenceYmd, maxDays = 180) {
  const diff = daysBetweenYmd(updatedYmd, referenceYmd);
  if (diff === null) return false;
  return diff > maxDays;
}

/** Normalize medicine names + optional free-text details into display items with sensitivity flags. */
export function normalizeMedicineItems(medicines, medicineDetails) {
  const items = [];
  const seen = new Set();

  const detailMap = new Map();
  if (Array.isArray(medicineDetails)) {
    for (const entry of medicineDetails) {
      if (!entry || typeof entry !== "object") continue;
      const key = String(entry.key ?? entry.label ?? entry.category ?? entry.name ?? "").trim();
      if (!key) continue;
      const detail = String(entry.detail ?? entry.text ?? "").trim();
      const norm = key.toLowerCase();
      detailMap.set(norm, {
        key,
        rawLabel: String(entry.label ?? entry.category ?? entry.name ?? key).trim(),
        detail,
        sensitive: entry.sensitive,
      });
    }
  } else if (medicineDetails && typeof medicineDetails === "object") {
    for (const [key, val] of Object.entries(medicineDetails)) {
      const norm = String(key).trim().toLowerCase();
      if (!norm) continue;
      const detail =
        typeof val === "string"
          ? val.trim()
          : val && typeof val === "object"
            ? String(val.detail ?? val.text ?? "").trim()
            : "";
      const rawLabel =
        val && typeof val === "object"
          ? String(val.label ?? val.category ?? val.name ?? key).trim()
          : String(key).trim();
      detailMap.set(norm, {
        key: String(key).trim(),
        rawLabel,
        detail,
        sensitive: val && typeof val === "object" ? val.sensitive : undefined,
      });
    }
  }

  const isSensitiveKey = (keyOrLabel, explicit) => {
    if (explicit !== undefined && explicit !== null) return Boolean(explicit);
    const norm = String(keyOrLabel ?? "").trim().toLowerCase();
    const underscored = norm.replace(/\s+/g, "_");
    return SENSITIVE_MEDICINE_KEYS.has(norm) || SENSITIVE_MEDICINE_KEYS.has(underscored);
  };

  if (Array.isArray(medicineDetails) && medicineDetails.length > 0) {
    for (const entry of medicineDetails) {
      if (!entry || typeof entry !== "object") continue;
      const key = String(entry.key ?? entry.label ?? entry.category ?? entry.name ?? "").trim();
      if (!key) continue;
      const detail = entry.detail === null || entry.detail === undefined ? "" : String(entry.detail).trim();
      items.push({
        key,
        rawLabel: String(entry.label ?? entry.category ?? entry.name ?? key).trim(),
        detail,
        sensitive: isSensitiveKey(key, entry.sensitive),
      });
    }
    return items;
  }

  if (Array.isArray(medicines)) {
    for (const med of medicines) {
      const raw = String(med ?? "").trim();
      if (!raw) continue;
      const norm = raw.toLowerCase();
      const spaced = norm.replace(/_/g, " ");
      const baseSpaced = spaced.replace(/ medicine$/, "");
      const baseNorm = norm.replace(/_medicine$/, "");
      const hit =
        detailMap.get(norm) ??
        detailMap.get(spaced) ??
        detailMap.get(baseSpaced) ??
        detailMap.get(baseNorm);
      seen.add(norm);
      seen.add(spaced);
      seen.add(baseSpaced);
      seen.add(baseNorm);
      if (hit?.key) seen.add(hit.key.toLowerCase());
      items.push({
        key: hit?.key ?? raw,
        rawLabel: hit?.rawLabel || raw,
        detail: hit?.detail ?? "",
        sensitive: isSensitiveKey(hit?.key ?? raw, hit?.sensitive),
      });
    }
  }

  for (const [norm, entry] of detailMap.entries()) {
    const spaced = norm.replace(/_/g, " ");
    if (seen.has(norm) || seen.has(spaced)) continue;
    seen.add(norm);
    items.push({
      key: entry.key,
      rawLabel: entry.rawLabel,
      detail: entry.detail,
      sensitive: isSensitiveKey(entry.key, entry.sensitive),
    });
  }

  return items;
}

/** Sort measurement entries chronologically (oldest -> newest) without mutating input. */
export function sortMeasurementEntries(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const indexed = entries.map((entry, idx) => ({ entry, idx }));
  const hasAnyDate = indexed.some((x) => parseYmdUtc(x.entry?.date) !== null);
  if (!hasAnyDate) return entries.slice();

  indexed.sort((a, b) => {
    const ta = parseYmdUtc(a.entry?.date);
    const tb = parseYmdUtc(b.entry?.date);
    if (ta !== null && tb !== null && ta !== tb) return ta - tb;
    if (ta !== null && tb === null) return -1;
    if (ta === null && tb !== null) return 1;
    return a.idx - b.idx;
  });
  return indexed.map((x) => x.entry);
}

const finiteNum = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** Extract chronological numeric series for a measurement kind ("bp" | "sugar" | "weight" | "hba1c" | "waist"). */
export function extractSparklineSeries(kind, entries) {
  const ordered = sortMeasurementEntries(entries);
  const series = [];

  for (const entry of ordered) {
    if (!entry || typeof entry !== "object") continue;
    if (kind === "bp") {
      const sys = finiteNum(entry.systolic);
      const dia = finiteNum(entry.diastolic);
      if (sys !== null && dia !== null) {
        series.push({ date: entry.date ?? null, primary: sys, secondary: dia, raw: entry });
      }
    } else if (kind === "sugar") {
      const val = finiteNum(entry.mg_dl);
      if (val !== null) {
        series.push({ date: entry.date ?? null, primary: val, secondary: null, raw: entry });
      }
    } else if (kind === "weight") {
      const val = finiteNum(entry.kg);
      if (val !== null) {
        series.push({ date: entry.date ?? null, primary: val, secondary: null, raw: entry });
      }
    } else if (kind === "hba1c") {
      const val = finiteNum(entry.percent);
      if (val !== null) {
        series.push({ date: entry.date ?? null, primary: val, secondary: null, raw: entry });
      }
    } else if (kind === "waist") {
      const val = finiteNum(entry.cm);
      if (val !== null) {
        series.push({ date: entry.date ?? null, primary: val, secondary: null, raw: entry });
      }
    }
  }

  return series;
}

/** Build pure SVG polyline coordinates and paths for a normalized sparkline series. */
export function computeSparklinePoints(series, { width = 240, height = 64, padX = 6, padY = 8 } = {}) {
  const list = Array.isArray(series) ? series : [];
  if (list.length === 0) {
    return {
      hasChart: false,
      width,
      height,
      min: null,
      max: null,
      primaryCoords: [],
      secondaryCoords: [],
      primaryPoints: "",
      secondaryPoints: "",
      primaryPath: "",
      secondaryPath: "",
      latest: null,
      previous: null,
    };
  }

  const latest = list[list.length - 1];
  const previous = list.length >= 2 ? list[list.length - 2] : null;

  if (list.length < 2) {
    return {
      hasChart: false,
      width,
      height,
      min: latest.primary,
      max: latest.primary,
      primaryCoords: [],
      secondaryCoords: [],
      primaryPoints: "",
      secondaryPoints: "",
      primaryPath: "",
      secondaryPath: "",
      latest,
      previous: null,
    };
  }

  const allValues = [];
  for (const pt of list) {
    allValues.push(pt.primary);
    if (pt.secondary !== null && pt.secondary !== undefined) {
      allValues.push(pt.secondary);
    }
  }

  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const innerW = Math.max(1, width - padX * 2);
  const innerH = Math.max(1, height - padY * 2);
  const stepX = innerW / (list.length - 1);

  const mapY = (val) => {
    if (max === min) return round1(height / 2);
    const ratio = (val - min) / (max - min);
    return round1(padY + (1 - ratio) * innerH);
  };

  const primaryCoords = list.map((pt, i) => ({
    x: round1(padX + i * stepX),
    y: mapY(pt.primary),
    value: pt.primary,
    date: pt.date,
  }));

  const hasSecondary = list.every((pt) => pt.secondary !== null && pt.secondary !== undefined);
  const secondaryCoords = hasSecondary
    ? list.map((pt, i) => ({
        x: round1(padX + i * stepX),
        y: mapY(pt.secondary),
        value: pt.secondary,
        date: pt.date,
      }))
    : [];

  const toPointsAttr = (coords) => coords.map((c) => `${c.x},${c.y}`).join(" ");
  const toPathAttr = (coords) =>
    coords.map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x},${c.y}`).join(" ");

  return {
    hasChart: true,
    width,
    height,
    min,
    max,
    primaryCoords,
    secondaryCoords,
    primaryPoints: toPointsAttr(primaryCoords),
    secondaryPoints: toPointsAttr(secondaryCoords),
    primaryPath: toPathAttr(primaryCoords),
    secondaryPath: toPathAttr(secondaryCoords),
    latest,
    previous,
  };
}

/** Compute latest value, previous value, and numeric delta for a measurement array. */
export function computeMeasurementDelta(kind, entries) {
  const series = extractSparklineSeries(kind, entries);
  if (series.length === 0) {
    return {
      count: 0,
      direction: "empty",
      latest: null,
      previous: null,
      delta: null,
      systolicDelta: null,
      diastolicDelta: null,
    };
  }

  const latest = series[series.length - 1];
  if (series.length === 1) {
    return {
      count: 1,
      direction: "single",
      latest: latest.raw,
      previous: null,
      delta: null,
      systolicDelta: null,
      diastolicDelta: null,
    };
  }

  const previous = series[series.length - 2];
  const delta = round1(latest.primary - previous.primary);
  const systolicDelta = kind === "bp" ? delta : null;
  const diastolicDelta =
    kind === "bp" && latest.secondary !== null && previous.secondary !== null
      ? round1(latest.secondary - previous.secondary)
      : null;

  let direction = "flat";
  if (kind === "bp") {
    if (systolicDelta > 0 || (systolicDelta === 0 && (diastolicDelta ?? 0) > 0)) direction = "up";
    else if (systolicDelta < 0 || (systolicDelta === 0 && (diastolicDelta ?? 0) < 0)) direction = "down";
  } else {
    if (delta > 0) direction = "up";
    else if (delta < 0) direction = "down";
  }

  return {
    count: series.length,
    direction,
    latest: latest.raw,
    previous: previous.raw,
    delta,
    systolicDelta,
    diastolicDelta,
  };
}
