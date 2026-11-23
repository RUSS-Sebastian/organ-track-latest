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
} from "./profileLogic.js";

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
