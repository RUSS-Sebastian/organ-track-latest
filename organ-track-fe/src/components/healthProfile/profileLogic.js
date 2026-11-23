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

/** Blood sugar to mg/dL. unit is "mg_dl" (default) or "mmol_l". */
export function sugarToMgDl(value, unit) {
  const n = toNumber(value);
  if (n === null) return null;
  return unit === "mmol_l" ? round1(n * MG_DL_PER_MMOL_SUGAR) : round1(n);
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
