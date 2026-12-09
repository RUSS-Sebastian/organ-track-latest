// Pure helpers for /clinic-summary (no React, no network).
import { formatShortDate } from "../home/homeText.js";

export const DAYS_OPTIONS = [7, 14, 30];

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

/** Convert ASCII digits to Burmese digits when lang === "mm". */
export function formatClinicDigits(val, lang) {
  if (val === null || val === undefined) return "";
  const text = String(val);
  return lang === "mm" ? text.replace(/[0-9]/g, (d) => MY_DIGITS[d]) : text;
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

/** True when the summary payload has any profile, sign, warning, measurement, mood, or habit data. */
export function hasAnyClinicalData(summary) {
  if (!summary || typeof summary !== "object") return false;
  if (summary.profile?.has_profile) return true;
  if (Array.isArray(summary.open_signs) && summary.open_signs.length > 0) return true;
  if (Array.isArray(summary.recent_warnings) && summary.recent_warnings.length > 0) return true;
  if (hasAnyMeasurement(summary.measurements)) return true;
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
