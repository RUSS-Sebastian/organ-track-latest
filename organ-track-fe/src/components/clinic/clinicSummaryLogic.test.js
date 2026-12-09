import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DAYS_OPTIONS,
  formatBp,
  formatClinicDate,
  formatClinicDigits,
  formatMoodScore,
  hasAnyClinicalData,
  hasAnyMeasurement,
  shouldMaskItem,
  warningTone,
} from "./clinicSummaryLogic.js";
import { translateOrganName, translateProfileItem } from "./clinicSummaryText.js";

test("DAYS_OPTIONS lists 7, 14, and 30 days", () => {
  assert.deepEqual(DAYS_OPTIONS, [7, 14, 30]);
});

test("formatClinicDigits converts digits to Burmese in mm and keeps ASCII in en", () => {
  assert.equal(formatClinicDigits(142, "en"), "142");
  assert.equal(formatClinicDigits(142, "mm"), "၁၄၂");
  assert.equal(formatClinicDigits("7.4%", "mm"), "၇.၄%");
  assert.equal(formatClinicDigits(0, "mm"), "၀");
  assert.equal(formatClinicDigits(null, "mm"), "");
  assert.equal(formatClinicDigits(undefined, "en"), "");
});

test("formatBp formats systolic/diastolic mmHg in en and mm", () => {
  assert.equal(formatBp({ systolic: 142, diastolic: 92 }, "en"), "142/92 mmHg");
  assert.equal(formatBp({ systolic: 142, diastolic: 92 }, "mm"), "၁၄၂/၉၂ mmHg");
  assert.equal(formatBp(null, "en"), "");
  assert.equal(formatBp({ systolic: 120 }, "en"), "");
});

test("formatMoodScore formats score / max in en and mm", () => {
  assert.equal(formatMoodScore({ score: 3, max: 6 }, "en"), "3 / 6");
  assert.equal(formatMoodScore({ score: 3, max: 6 }, "mm"), "၃ / ၆");
  assert.equal(formatMoodScore({ score: 0 }, "mm"), "၀ / ၆");
  assert.equal(formatMoodScore(null, "en"), "");
});

test("shouldMaskItem masks only when maskOn is true, item is sensitive, and key is unrevealed", () => {
  const sensitive = { sensitive: true };
  const nonSensitive = { sensitive: false };

  assert.equal(shouldMaskItem(sensitive, true, {}, "k1"), true);
  assert.equal(shouldMaskItem(sensitive, true, { k1: true }, "k1"), false);
  assert.equal(shouldMaskItem(sensitive, true, { k2: true }, "k1"), true);
  assert.equal(shouldMaskItem(sensitive, false, {}, "k1"), false);
  assert.equal(shouldMaskItem(nonSensitive, true, {}, "k1"), false);
  assert.equal(shouldMaskItem(null, true, {}, "k1"), false);
});

test("hasAnyClinicalData returns false for empty summaries and true when any bucket has data", () => {
  const empty = {
    days: 30,
    profile: { has_profile: false },
    open_signs: [],
    recent_warnings: [],
    measurements: { bp: [], sugar: [], hba1c: [], weight: [], waist: [] },
    mood: [],
    habits: { watch: [], helping: [] },
  };

  assert.equal(hasAnyClinicalData(null), false);
  assert.equal(hasAnyClinicalData({}), false);
  assert.equal(hasAnyClinicalData(empty), false);
  assert.equal(hasAnyClinicalData({ ...empty, profile: { has_profile: true } }), true);
  assert.equal(hasAnyClinicalData({ ...empty, open_signs: [{ id: 1 }] }), true);
  assert.equal(hasAnyClinicalData({ ...empty, recent_warnings: [{ code: "SIGN-SCREEN-01" }] }), true);
  assert.equal(
    hasAnyClinicalData({
      ...empty,
      measurements: { ...empty.measurements, bp: [{ date: "2027-02-14", systolic: 120, diastolic: 80 }] },
    }),
    true,
  );
  assert.equal(hasAnyClinicalData({ ...empty, mood: [{ code: "MOOD-PHQ-01", score: 1 }] }), true);
  assert.equal(hasAnyClinicalData({ ...empty, habits: { watch: [{ code: "ACT-ALC-01" }], helping: [] } }), true);
  assert.equal(hasAnyClinicalData({ ...empty, habits: { watch: [], helping: [{ code: "ACT-MOVE-01" }] } }), true);
});

test("hasAnyMeasurement detects populated measurement arrays", () => {
  assert.equal(hasAnyMeasurement(null), false);
  assert.equal(hasAnyMeasurement({ bp: [], sugar: [] }), false);
  assert.equal(hasAnyMeasurement({ bp: [], weight: [{ date: "2027-02-14", kg: 64.5 }] }), true);
});

test("warningTone maps levels to red, amber, and slate", () => {
  assert.equal(warningTone("emergency_now"), "red");
  assert.equal(warningTone("urgent_today"), "red");
  assert.equal(warningTone("within_2_days"), "amber");
  assert.equal(warningTone("within_2_weeks"), "amber");
  assert.equal(warningTone("see_soon"), "amber");
  assert.equal(warningTone("watch"), "slate");
});

test("formatClinicDate formats YYYY-MM-DD in en and mm", () => {
  assert.equal(formatClinicDate("2027-02-14", "en"), "14 Feb 2027");
  assert.equal(formatClinicDate("2027-02-14", "mm"), "ဖေဖော်ဝါရီ ၁၄ ၂၀၂၇");
  assert.equal(formatClinicDate("", "en"), "");
});

test("translateOrganName and translateProfileItem translate known entries and fall back gracefully", () => {
  assert.equal(translateOrganName("Gall Bladder", "mm"), "သည်းခြေအိတ်");
  assert.equal(translateOrganName("Heart", "mm"), "နှလုံး");
  assert.equal(translateOrganName("Unknown Organ", "mm"), "Unknown Organ");
  assert.equal(translateProfileItem("diabetes", "mm"), "ဆီးချို (ဒိုင်ယာဘက်တီး)");
  assert.equal(translateProfileItem("blood pressure", "mm"), "သွေးတိုးဆေး");
  assert.equal(translateProfileItem("penicillin", "mm"), "ပင်နီစလင်");
  assert.equal(translateProfileItem("Custom Condition", "mm"), "Custom Condition");
});
