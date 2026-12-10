// Pure helpers for the health profile form: unit conversion, danger-reading
// rules and step navigation. No React, no network, so they run under node --test.
//
// The danger thresholds are provisional until a clinician reviews them
// (spec sections 5.4 and 9). They must stay in line with the backend ranges.

import { STEPS } from "./profileSchema.js";

/** A finite number, or null for anything missing, empty or not numeric. */
function toNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

const round1 = (x) => Math.round(x * 10) / 10;

const CM_PER_INCH = 2.54;
const KG_PER_LB = 0.45359237;
const MG_DL_PER_MMOL_SUGAR = 18;
const MG_DL_PER_MMOL_CHOLESTEROL = 38.67;

export function inchToCm(inch) {
  const n = toNumber(inch);
  return n === null ? null : round1(n * CM_PER_INCH);
}

export function cmToInch(cm) {
  const n = toNumber(cm);
  return n === null ? null : round1(n / CM_PER_INCH);
}

/** Feet and inches to cm. Inches may be empty (5 ft alone is 152.4 cm). */
export function ftInToCm(ft, inch) {
  const feet = toNumber(ft);
  const inches = toNumber(inch);
  if (feet === null && inches === null) return null;
  return round1(((feet ?? 0) * 12 + (inches ?? 0)) * CM_PER_INCH);
}

export function lbToKg(lb) {
  const n = toNumber(lb);
  return n === null ? null : round1(n * KG_PER_LB);
}

/** Blood sugar to mg/dL (mmol/L gives a whole number, so 22.2 is 400 not 399.6). unit is "mg_dl" (default) or "mmol_l". */
export function sugarToMgDl(value, unit) {
  const n = toNumber(value);
  if (n === null) return null;
  return unit === "mmol_l" ? Math.round(n * MG_DL_PER_MMOL_SUGAR) : round1(n);
}

/** Total cholesterol to mg/dL. unit is "mg_dl" (default) or "mmol_l". */
export function cholesterolToMgDl(value, unit) {
  const n = toNumber(value);
  if (n === null) return null;
  return unit === "mmol_l" ? round1(n * MG_DL_PER_MMOL_CHOLESTEROL) : round1(n);
}

/** pregnant: true or the stored answer "yes". "today" | "soon" | null. Missing inputs never throw; they just do not trigger a rule. */
export function bpWarning(systolic, diastolic, pregnant = false) {
  const s = toNumber(systolic);
  const d = toNumber(diastolic);

  const high = (limitS, limitD) => (s !== null && s >= limitS) || (d !== null && d >= limitD);

  if (high(180, 120)) return "today";
  if ((pregnant === true || pregnant === "yes") && high(140, 90)) return "today";
  if (high(160, 100)) return "soon";
  if (s !== null && s < 90) return "soon";
  return null;
}

/** fastingMgDl in mg/dL, hba1c in %. */
export function sugarWarning(fastingMgDl, hba1c) {
  const f = toNumber(fastingMgDl);
  const h = toNumber(hba1c);

  if (f !== null && (f >= 400 || f < 70)) return "today";
  if (f !== null && f >= 250) return "soon";
  if (h !== null && h >= 10) return "soon";
  return null;
}

export function cholesterolWarning(totalMgDl) {
  const t = toNumber(totalMgDl);
  return t !== null && t >= 300 ? "soon" : null;
}

/**
 * "under13" | "under18" | null. `now` is a year or a Date (default: today).
 * Age is year minus birth year, as the form only asks for the year.
 */
export function ageNote(birthYear, now = new Date()) {
  const born = toNumber(birthYear);
  if (born === null) return null;
  const year = now instanceof Date ? now.getFullYear() : toNumber(now);
  if (year === null) return null;

  const age = year - born;
  if (age < 13) return "under13";
  if (age < 18) return "under18";
  return null;
}

/** Women's and men's health is shown only when the gender is known. */
export function isSectionVisible(section, gender) {
  if (section === "sex_health") return gender === "female" || gender === "male";
  return true;
}

/**
 * Index (0-8) of the first visible step with no saved date, or STEPS.length (9,
 * the review page) when every visible step is saved.
 */
export function firstUnsavedStep(sectionDates, gender) {
  const dates = sectionDates ?? {};
  for (let i = 0; i < STEPS.length; i += 1) {
    const key = STEPS[i].key;
    if (isSectionVisible(key, gender) && !dates[key]) return i;
  }
  return STEPS.length;
}

// ---- Form helpers (the 9-step page) ----

const MY_DIGITS = "၀၁၂၃၄၅၆၇၈၉";

/**
 * Text typed into a number box -> a number, null when empty, NaN when it is not
 * a number. Burmese digits and a comma as the decimal mark are accepted.
 */
export function parseNumberText(text) {
  const raw = String(text ?? "")
    .trim()
    .replace(/[၀-၉]/g, (d) => String(MY_DIGITS.indexOf(d)))
    .replace(",", ".");
  if (raw === "") return null;
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(raw)) return Number.NaN;
  return Number(raw);
}

/**
 * A value typed in `unit` -> the stored unit (cm, kg, mg/dL). Units without a
 * conversion (cm, kg, mg_dl, none) pass the value through. For "ft_in" the
 * value is the feet and `inch` the inches; for "mmol_l" `fieldKey` tells sugar
 * (fasting_mg_dl) from cholesterol (total_mg_dl).
 */
export function toStoredUnit(unit, value, { inch, fieldKey } = {}) {
  switch (unit) {
    case "inch":
      return inchToCm(value);
    case "ft_in":
      return ftInToCm(value, inch);
    case "lb":
      return lbToKg(value);
    case "mmol_l":
      return fieldKey === "total_mg_dl" ? cholesterolToMgDl(value, "mmol_l") : sugarToMgDl(value, "mmol_l");
    default:
      return toNumber(value);
  }
}

/** The reverse of toStoredUnit, for showing a saved value. "ft_in" gives {ft, inch}. */
export function fromStoredUnit(unit, stored, fieldKey) {
  const n = toNumber(stored);
  if (n === null) return null;
  switch (unit) {
    case "inch":
      return cmToInch(n);
    case "ft_in": {
      const total = round1(n / CM_PER_INCH);
      const ft = Math.floor(total / 12);
      return { ft, inch: round1(total - ft * 12) };
    }
    case "lb":
      return round1(n / KG_PER_LB);
    case "mmol_l":
      return round1(n / (fieldKey === "total_mg_dl" ? MG_DL_PER_MMOL_CHOLESTEROL : MG_DL_PER_MMOL_SUGAR));
    default:
      return n;
  }
}

const isText = (v) => typeof v === "string" && v.trim() !== "";
const isNum = (v) => typeof v === "number" && Number.isFinite(v);

/** Keep one extra/field value: text trimmed, choices as strings, numbers, dates. */
function cleanValue(def, value) {
  if (def.kind === "number") return isNum(value) ? value : undefined;
  if (def.kind === "text") return isText(value) ? value.trim() : undefined;
  return isText(value) ? value : undefined;
}

function cleanObject(item, value) {
  if (!value || typeof value !== "object") return undefined;
  const out = {};

  if (item.kind === "reading") {
    for (const field of item.fields) {
      const v = cleanValue(field, value[field.key]);
      if (v !== undefined) out[field.key] = v;
    }
    return Object.keys(out).length ? out : undefined;
  }

  if (!isText(value.status)) return undefined;
  out.status = value.status;

  if (item.kind === "habit") {
    for (const field of item.fields) {
      if (field.showIf && value.status !== field.showIf.status) continue;
      const v = cleanValue(field, value[field.key]);
      if (v !== undefined) out[field.key] = v;
    }
    return out;
  }

  // condition, tick, allergy, yesno_detail: follow-ups only belong to a "yes".
  if (value.status !== "yes") return out;
  if (item.treated && isText(value.treated)) out.treated = value.treated;
  for (const extra of item.extras ?? []) {
    const v = cleanValue(extra, value[extra.key]);
    if (v !== undefined) out[extra.key] = v;
  }
  return out;
}

/**
 * The answers of one step as the API wants them: unanswered keys left out,
 * free text trimmed, follow-up answers removed when the question they belong
 * to no longer allows them, and the server-set due date never sent.
 * `birthYear` hides items marked hideUnderAge (menopause age under 18).
 */
export function cleanSection(stepKey, data, { birthYear } = {}) {
  const step = STEPS.find((s) => s.key === stepKey);
  const src = data ?? {};
  const out = {};
  if (!step) return out;

  const born = toNumber(birthYear);
  const age = born === null ? null : new Date().getFullYear() - born;

  for (const item of step.items) {
    const value = src[item.key];
    if (item.showIf?.key && src[item.showIf.key] !== item.showIf.equals) continue;
    if (item.hideUnderAge && age !== null && age < item.hideUnderAge) continue;

    let clean;
    switch (item.kind) {
      case "derived":
        continue;
      case "number":
        clean = isNum(value) ? value : undefined;
        break;
      case "yesno":
      case "choice":
        clean = isText(value) ? value : undefined;
        break;
      case "none":
        clean = value === true ? true : undefined;
        break;
      case "none_groups":
        clean = Array.isArray(value) ? [...new Set(value.filter((g) => item.groups.includes(g)))] : [];
        if (!clean.length) clean = undefined;
        break;
      case "removed": {
        const map = {};
        for (const option of item.options) {
          if (isText(value?.[option.key])) map[option.key] = value[option.key];
        }
        clean = Object.keys(map).length ? map : undefined;
        break;
      }
      default:
        clean = cleanObject(item, value);
    }
    if (clean !== undefined) out[item.key] = clean;
  }
  return out;
}

/**
 * Checks the API would reject in the readings step: diastolic not below
 * systolic, and a date after `today` (YYYY-MM-DD). {path: "diastolic"|"future"}.
 */
export function readingErrors(readings, today) {
  const errors = {};
  const r = readings ?? {};
  const s = r.bp?.systolic;
  const d = r.bp?.diastolic;
  if (isNum(s) && isNum(d) && d >= s) errors["bp.diastolic"] = "diastolic";
  for (const key of ["bp", "sugar", "cholesterol"]) {
    const date = r[key]?.date;
    if (isText(date) && date > today) errors[`${key}.date`] = "future";
  }
  return errors;
}

/** A copy of `data` without the answers at the given "key" or "key.sub" paths. */
export function stripPaths(data, paths) {
  const copy = JSON.parse(JSON.stringify(data ?? {}));
  for (const path of paths) {
    const [key, sub] = path.split(".");
    if (sub === undefined) delete copy[key];
    else if (copy[key] && typeof copy[key] === "object") delete copy[key][sub];
  }
  return copy;
}

/** Pick the initial display unit for a number field (uses Burmese defaults like ft/in and lb when lang === "mm"). */
export function defaultUnitForField(field, lang) {
  if (!field) return null;
  if (lang === "mm" && field.mmDefaultUnit) return field.mmDefaultUnit;
  return field.defaultUnit ?? field.unitOptions?.[0]?.key ?? null;
}

/** Age in years from a birth year, or null if missing/invalid/negative. */
export function ageFromBirthYear(birthYear, currentYear = new Date().getFullYear()) {
  const born = typeof birthYear === "string" ? parseNumberText(birthYear) : toNumber(birthYear);
  const year = toNumber(currentYear);
  if (born === null || Number.isNaN(born) || !Number.isInteger(born) || year === null) return null;
  const age = Math.trunc(year) - born;
  return age >= 0 ? age : null;
}

/** Birth year from an entered age (Latin or Burmese digits), clamped to [minYear, maxYear] or null. */
export function birthYearFromAge(
  age,
  minYear = 1900,
  maxYear = new Date().getFullYear() - 18,
  currentYear = new Date().getFullYear(),
) {
  const parsed = typeof age === "string" ? parseNumberText(age) : toNumber(age);
  const yearNow = toNumber(currentYear);
  if (parsed === null || Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 0 || yearNow === null) {
    return null;
  }
  const birthYear = Math.trunc(yearNow) - parsed;
  if (birthYear < minYear || birthYear > maxYear) return null;
  return birthYear;
}
