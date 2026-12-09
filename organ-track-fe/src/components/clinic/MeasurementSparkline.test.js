import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeMeasurementDelta,
  computeSparklinePoints,
  extractSparklineSeries,
  formatWeightDual,
  kgToLb,
  sortMeasurementEntries,
} from "./clinicSummaryLogic.js";

test("sortMeasurementEntries orders newest-first arrays chronologically without mutating input", () => {
  const newestFirst = [
    { date: "2026-12-09", mg_dl: 112 },
    { date: "2026-12-01", mg_dl: 138 },
    { date: "2026-12-05", mg_dl: 124 },
  ];
  const sorted = sortMeasurementEntries(newestFirst);
  assert.deepEqual(
    sorted.map((x) => x.date),
    ["2026-12-01", "2026-12-05", "2026-12-09"],
  );
  assert.equal(newestFirst[0].date, "2026-12-09");
});

test("computeSparklinePoints handles <2 points and flat values without NaN", () => {
  const single = extractSparklineSeries("sugar", [{ date: "2026-12-09", mg_dl: 118 }]);
  const singleGeom = computeSparklinePoints(single);
  assert.equal(singleGeom.hasChart, false);
  assert.equal(singleGeom.latest.primary, 118);

  const flat = extractSparklineSeries("weight", [
    { date: "2026-12-01", kg: 60 },
    { date: "2026-12-08", kg: 60 },
  ]);
  const flatGeom = computeSparklinePoints(flat, { width: 240, height: 64 });
  assert.equal(flatGeom.hasChart, true);
  assert.equal(flatGeom.primaryPoints, "6,32 234,32");
});

test("computeSparklinePoints plots dual systolic and diastolic lines on a shared scale for BP", () => {
  const bp = extractSparklineSeries("bp", [
    { date: "2026-12-09", systolic: 130, diastolic: 82 },
    { date: "2026-12-01", systolic: 146, diastolic: 94 },
  ]);
  const geom = computeSparklinePoints(bp, { width: 240, height: 64, padX: 10, padY: 8 });
  assert.equal(geom.hasChart, true);
  assert.equal(geom.min, 82);
  assert.equal(geom.max, 146);
  assert.equal(geom.primaryCoords.length, 2);
  assert.equal(geom.secondaryCoords.length, 2);
  assert.equal(geom.primaryCoords[0].y, 8);
  assert.equal(geom.secondaryCoords[1].y, 56);
});

test("computeMeasurementDelta computes direction and deltas for bp, sugar, and weight", () => {
  const bpDelta = computeMeasurementDelta("bp", [
    { date: "2026-12-09", systolic: 132, diastolic: 84 },
    { date: "2026-12-02", systolic: 142, diastolic: 90 },
  ]);
  assert.equal(bpDelta.direction, "down");
  assert.equal(bpDelta.systolicDelta, -10);
  assert.equal(bpDelta.diastolicDelta, -6);

  const sugarDelta = computeMeasurementDelta("sugar", [
    { date: "2026-12-01", mg_dl: 110 },
    { date: "2026-12-08", mg_dl: 126 },
  ]);
  assert.equal(sugarDelta.direction, "up");
  assert.equal(sugarDelta.delta, 16);

  const emptyDelta = computeMeasurementDelta("weight", []);
  assert.equal(emptyDelta.direction, "empty");
  assert.equal(emptyDelta.count, 0);
});

test("kgToLb and formatWeightDual format kg and lb cleanly in en and mm", () => {
  assert.equal(kgToLb(60), 132.3);
  assert.equal(formatWeightDual(60, "en"), "60 kg (132.3 lb)");
  assert.equal(formatWeightDual(60, "mm"), "၆၀ kg (၁၃၂.၃ lb)");
});
