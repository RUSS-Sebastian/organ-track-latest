import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ftInToCm,
  lbToKg,
  inchToCm,
  cmToInch,
  sugarToMgDl,
  cholesterolToMgDl,
  bpWarning,
  sugarWarning,
  cholesterolWarning,
  ageNote,
  isSectionVisible,
  firstUnsavedStep,
  parseNumberText,
  toStoredUnit,
  fromStoredUnit,
  cleanSection,
  readingErrors,
  stripPaths,
  defaultUnitForField,
  ageFromBirthYear,
  birthYearFromAge,
} from "./profileLogic.js";
import { STEPS } from "./profileSchema.js";

test("unit conversions round to one decimal", () => {
  assert.equal(ftInToCm(5, 5), 165.1);
  assert.equal(lbToKg(150), 68);
  assert.equal(inchToCm(36), 91.4);
  assert.equal(cmToInch(91.4), 36);
  assert.equal(sugarToMgDl(7, "mmol_l"), 126);
  assert.equal(cholesterolToMgDl(6, "mmol_l"), 232);
});

test("mg/dL values pass through unchanged", () => {
  assert.equal(sugarToMgDl(126, "mg_dl"), 126);
  assert.equal(cholesterolToMgDl(200, "mg_dl"), 200);
});

test("conversions return null for missing or non-numeric input", () => {
  assert.equal(ftInToCm(undefined, undefined), null);
  assert.equal(lbToKg(""), null);
  assert.equal(inchToCm(null), null);
  assert.equal(cmToInch("abc"), null);
  assert.equal(sugarToMgDl(null, "mmol_l"), null);
  assert.equal(cholesterolToMgDl(undefined, "mg_dl"), null);
});

test("ftInToCm accepts feet without inches", () => {
  assert.equal(ftInToCm(5, undefined), 152.4);
  assert.equal(ftInToCm(5, ""), 152.4);
});

test("bpWarning", () => {
  assert.equal(bpWarning(180, 80), "today");
  assert.equal(bpWarning(170, 120), "today");
  assert.equal(bpWarning(179, 99), "soon");
  assert.equal(bpWarning(160, 80), "soon");
  assert.equal(bpWarning(150, 100), "soon");
  assert.equal(bpWarning(89, 60), "soon");
  assert.equal(bpWarning(140, 90, true), "today");
  assert.equal(bpWarning(139, 89, true), null);
  assert.equal(bpWarning(130, 85), null);
  assert.equal(bpWarning(140, 90, false), null);
  assert.equal(bpWarning(150, 95, "yes"), "today");
  assert.equal(bpWarning(140, 80, true), "today");
  assert.equal(bpWarning(130, 90, "yes"), "today");
  assert.equal(bpWarning(150, 95, "no"), null);
  assert.equal(bpWarning(150, 95, "not_sure"), null);
});

test("bpWarning never throws on missing input", () => {
  assert.equal(bpWarning(), null);
  assert.equal(bpWarning(null, null), null);
  assert.equal(bpWarning("", 80), null);
  assert.equal(bpWarning(180, null), "today");
  assert.equal(bpWarning(null, 120), "today");
});

test("sugarWarning", () => {
  assert.equal(sugarWarning(400), "today");
  assert.equal(sugarWarning(69), "today");
  assert.equal(sugarWarning(70), null);
  assert.equal(sugarWarning(250), "soon");
  assert.equal(sugarWarning(249), null);
  assert.equal(sugarWarning(null, 10), "soon");
  assert.equal(sugarWarning(null, 9.9), null);
  assert.equal(sugarWarning(), null);
  assert.equal(sugarWarning(400, 10), "today");
});

test("cholesterolWarning", () => {
  assert.equal(cholesterolWarning(300), "soon");
  assert.equal(cholesterolWarning(299), null);
  assert.equal(cholesterolWarning(), null);
});

test("ageNote", () => {
  assert.equal(ageNote(2014, 2026), "under13");
  assert.equal(ageNote(2010, 2026), "under18");
  assert.equal(ageNote(2008, 2026), null);
  assert.equal(ageNote(undefined, 2026), null);
  assert.equal(ageNote(2014, new Date("2026-06-01")), "under13");
});

test("isSectionVisible", () => {
  assert.equal(isSectionVisible("sex_health", undefined), false);
  assert.equal(isSectionVisible("sex_health", "female"), true);
  assert.equal(isSectionVisible("sex_health", "male"), true);
  assert.equal(isSectionVisible("body", undefined), true);
  assert.equal(isSectionVisible("readings", "male"), true);
});

test("firstUnsavedStep", () => {
  assert.equal(firstUnsavedStep({ body: "2026-11-24" }, "female"), 1);
  assert.equal(firstUnsavedStep({}, "female"), 0);
  assert.equal(firstUnsavedStep(undefined, "female"), 0);
  const all = Object.fromEntries(
    ["body", "conditions", "medicines", "operations", "sex_health", "allergies", "lifestyle", "family", "readings"].map(
      (k) => [k, "2026-11-24"],
    ),
  );
  assert.equal(firstUnsavedStep(all, "female"), 9);
});

test("firstUnsavedStep skips the hidden section", () => {
  const dates = { body: "d", conditions: "d", medicines: "d", operations: "d" };
  assert.equal(firstUnsavedStep(dates, undefined), 5);
  assert.equal(firstUnsavedStep(dates, "male"), 4);
});

// ---- Form helpers (Task 7) ----

test("parseNumberText reads Latin and Burmese digits, comma decimals, and flags bad text", () => {
  assert.equal(parseNumberText("165"), 165);
  assert.equal(parseNumberText(" 72.5 "), 72.5);
  assert.equal(parseNumberText("72,5"), 72.5);
  assert.equal(parseNumberText("၁၉၈၅"), 1985);
  assert.equal(parseNumberText(""), null);
  assert.equal(parseNumberText("   "), null);
  assert.ok(Number.isNaN(parseNumberText("abc")));
  assert.ok(Number.isNaN(parseNumberText("1.2.3")));
});

test("toStoredUnit converts typed units to the stored cm, kg and mg/dL", () => {
  assert.equal(toStoredUnit("cm", 170), 170);
  assert.equal(toStoredUnit("inch", 36), 91.4);
  assert.equal(toStoredUnit("ft_in", 5, { inch: 5 }), 165.1);
  assert.equal(toStoredUnit("lb", 150), 68);
  assert.equal(toStoredUnit("mmol_l", 7, { fieldKey: "fasting_mg_dl" }), 126);
  assert.equal(toStoredUnit("mmol_l", 6, { fieldKey: "total_mg_dl" }), 232);
  assert.equal(toStoredUnit(undefined, 42), 42);
  assert.equal(toStoredUnit("inch", null), null);
});

test("fromStoredUnit shows a stored value in the chosen unit", () => {
  assert.equal(fromStoredUnit("inch", 91.4), 36);
  assert.equal(fromStoredUnit("lb", 68), 149.9);
  assert.deepEqual(fromStoredUnit("ft_in", 165.1), { ft: 5, inch: 5 });
  assert.equal(fromStoredUnit("mmol_l", 126, "fasting_mg_dl"), 7);
  assert.equal(fromStoredUnit("cm", 170), 170);
  assert.equal(fromStoredUnit("inch", undefined), null);
});

test("cleanSection drops empty answers, the server-set due date and hidden follow-ups", () => {
  assert.deepEqual(
    cleanSection("sex_health", {
      pregnant: "no",
      pregnancy_weeks: 12,
      due_date: "2027-01-01",
      periods: "regular",
      menopause_age: 50,
      breastfeeding: "",
    }),
    { pregnant: "no", periods: "regular" },
  );
  assert.deepEqual(
    cleanSection("sex_health", { pregnant: "yes", pregnancy_weeks: 12, periods: "stopped", menopause_age: 50 }, { birthYear: 1970 }),
    { pregnant: "yes", pregnancy_weeks: 12, periods: "stopped", menopause_age: 50 },
  );
  // Menopause age is hidden (and dropped) under 18.
  const year = new Date().getFullYear();
  assert.deepEqual(
    cleanSection("sex_health", { periods: "stopped", menopause_age: 50 }, { birthYear: year - 15 }),
    { periods: "stopped" },
  );
});

test("cleanSection keeps condition follow-ups only for a yes", () => {
  assert.deepEqual(
    cleanSection("conditions", {
      diabetes: { status: "yes", treated: "yes", type: "type2" },
      cancer: { status: "no", treated: "yes", detail: "x", when: "past" },
      other: { status: "yes", detail: "   " },
      none_groups: ["lungs"],
      high_bp: {},
    }),
    {
      diabetes: { status: "yes", treated: "yes", type: "type2" },
      cancer: { status: "no" },
      other: { status: "yes" },
      none_groups: ["lungs"],
    },
  );
  assert.deepEqual(cleanSection("conditions", { none_groups: [] }), {});
});

test("cleanSection handles ticks, removed organs, allergies and none", () => {
  assert.deepEqual(
    cleanSection("medicines", { insulin: { status: "yes", detail: " Mixtard 10u " }, tb: { status: "not_sure", detail: "x" }, none: false }),
    { insulin: { status: "yes", detail: "Mixtard 10u" }, tb: { status: "not_sure" } },
  );
  assert.deepEqual(cleanSection("medicines", { none: true }), { none: true });
  assert.deepEqual(
    cleanSection("operations", { removed: { gallbladder: "yes", kidney: "" }, transplant: { status: "no", detail: "x" } }),
    { removed: { gallbladder: "yes" }, transplant: { status: "no" } },
  );
  assert.deepEqual(cleanSection("operations", { removed: {} }), {});
  assert.deepEqual(
    cleanSection("allergies", { penicillin: { status: "yes", reaction: "swelling", detail: "" } }),
    { penicillin: { status: "yes", reaction: "swelling" } },
  );
});

test("cleanSection keeps habit amounts only for the matching status", () => {
  assert.deepEqual(
    cleanSection("lifestyle", {
      smoking: { status: "former", quit_year: 2015, per_day: 10 },
      betel: { status: "current", quit_year: 2000, per_day: 5 },
      alcohol: { status: "never", days_per_week: 2 },
    }),
    {
      smoking: { status: "former", quit_year: 2015 },
      betel: { status: "current", per_day: 5 },
      alcohol: { status: "never" },
    },
  );
});

test("cleanSection keeps reading values and drops empty readings", () => {
  assert.deepEqual(
    cleanSection("readings", {
      bp: { systolic: 150, diastolic: 95, date: "2026-11-01" },
      sugar: { fasting_mg_dl: undefined, date: "" },
      cholesterol: {},
    }),
    { bp: { systolic: 150, diastolic: 95, date: "2026-11-01" } },
  );
});

test("readingErrors flags diastolic not below systolic and future dates", () => {
  assert.deepEqual(readingErrors({ bp: { systolic: 120, diastolic: 80 } }, "2026-11-23"), {});
  assert.deepEqual(readingErrors({ bp: { systolic: 120, diastolic: 120 } }, "2026-11-23"), { "bp.diastolic": "diastolic" });
  assert.deepEqual(readingErrors({ sugar: { date: "2026-11-24" } }, "2026-11-23"), { "sugar.date": "future" });
  assert.deepEqual(readingErrors({ cholesterol: { date: "2026-11-23" } }, "2026-11-23"), {});
  assert.deepEqual(readingErrors(undefined, "2026-11-23"), {});
});

test("stripPaths removes the given top-level and nested answers", () => {
  assert.deepEqual(
    stripPaths({ bp: { systolic: 120, diastolic: 130 }, birth_year: 1900 }, ["bp.diastolic", "birth_year"]),
    { bp: { systolic: 120 } },
  );
  const input = { a: { b: 1 } };
  stripPaths(input, ["a.b"]);
  assert.deepEqual(input, { a: { b: 1 } }, "the input is not changed");
});

test("sugar typed in mmol/L is stored as whole mg/dL so the warning matches the spec", () => {
  assert.equal(sugarToMgDl(22.2, "mmol_l"), 400);
  assert.equal(sugarWarning(sugarToMgDl(22.2, "mmol_l")), "today");
  assert.equal(sugarWarning(sugarToMgDl(3.9, "mmol_l")), null);
  assert.equal(sugarWarning(sugarToMgDl(13.9, "mmol_l")), "soon");
});

test("defaultUnitForField picks mmDefaultUnit in Burmese and default/first unit otherwise", () => {
  const body = STEPS.find((s) => s.key === "body").items;
  const height = body.find((i) => i.key === "height_cm");
  const weight = body.find((i) => i.key === "weight_kg");
  const waist = body.find((i) => i.key === "waist_cm");

  assert.equal(defaultUnitForField(height, "en"), "cm");
  assert.equal(defaultUnitForField(height, "mm"), "ft_in");
  assert.equal(defaultUnitForField(weight, "en"), "kg");
  assert.equal(defaultUnitForField(weight, "mm"), "lb");
  assert.equal(defaultUnitForField(waist, "en"), "inch");
  assert.equal(defaultUnitForField(waist, "mm"), "inch");
  assert.equal(defaultUnitForField(null, "mm"), null);
});

test("ageFromBirthYear and birthYearFromAge convert cleanly including Burmese digits", () => {
  assert.equal(ageFromBirthYear(1960, 2026), 66);
  assert.equal(ageFromBirthYear("၁၉၆၀", 2026), 66);
  assert.equal(ageFromBirthYear(2030, 2026), null);
  assert.equal(ageFromBirthYear(null, 2026), null);

  assert.equal(birthYearFromAge(66, 1900, 2008, 2026), 1960);
  assert.equal(birthYearFromAge("၆၆", 1900, 2008, 2026), 1960);
  assert.equal(birthYearFromAge(15, 1900, 2008, 2026), null);
  assert.equal(birthYearFromAge(150, 1900, 2008, 2026), null);
  assert.equal(birthYearFromAge("abc", 1900, 2008, 2026), null);
});
