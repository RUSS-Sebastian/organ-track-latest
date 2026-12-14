import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_SELECTED_TOPICS,
  collectQuickEmergencies,
  collectTopicChecks,
  hasEmergencyShortCircuit,
  pruneStep2Selections,
  shouldMaskSensitive,
  toggleAreaSelection,
  toggleTopicSelection,
  topicsForAreas,
  urgencyMeta,
} from "./symptomCheckV2Logic.js";

test("toggleAreaSelection enforces a 2-area maximum cleanly", () => {
  let areas = toggleAreaSelection([], "head_brain");
  assert.deepEqual(areas, ["head_brain"]);

  areas = toggleAreaSelection(areas, "chest_heart");
  assert.deepEqual(areas, ["head_brain", "chest_heart"]);

  // Adding a 3rd area does nothing until one is removed
  areas = toggleAreaSelection(areas, "fever_general");
  assert.deepEqual(areas, ["head_brain", "chest_heart"]);

  // Toggling off an existing area works
  areas = toggleAreaSelection(areas, "head_brain");
  assert.deepEqual(areas, ["chest_heart"]);
});

test("toggleTopicSelection enforces a 2-topic maximum cleanly", () => {
  assert.equal(MAX_SELECTED_TOPICS, 2);
  let topics = toggleTopicSelection([], "headache");
  topics = toggleTopicSelection(topics, "dizziness");
  topics = toggleTopicSelection(topics, "eye");
  assert.deepEqual(topics, ["headache", "dizziness"]);
  topics = toggleTopicSelection(topics, "headache");
  assert.deepEqual(topics, ["dizziness"]);
});

test("topicsForAreas and collectTopicChecks filter and deduplicate correctly", () => {
  const catalog = {
    areas: [
      { id: "head_brain", quick_emergencies: [{ id: "HEAD_E1" }] },
      { id: "fever_general", quick_emergencies: [{ id: "FEV_E1" }] },
    ],
    topics: [
      {
        id: "headache",
        area: "head_brain",
        sensitive: false,
        emergency_checks: [{ id: "HEAD_E1" }],
        urgent_checks: [{ id: "HEAD_U1" }],
      },
      {
        id: "urine_bladder",
        area: "urine_private",
        sensitive: true,
        emergency_checks: [{ id: "URIN_E1" }],
        urgent_checks: [],
      },
    ],
  };

  const picked = topicsForAreas(catalog, ["head_brain"]);
  assert.equal(picked.length, 1);
  assert.equal(picked[0].id, "headache");

  const checks = collectTopicChecks(picked, "emergency_checks");
  assert.equal(checks.length, 1);
  assert.equal(checks[0].id, "HEAD_E1");

  const quick = collectQuickEmergencies(catalog, ["fever_general"]);
  assert.deepEqual(quick.map((q) => q.id), ["FEV_E1"]);
});

test("emergency short-circuit and urgency metadata enforce safety", () => {
  assert.equal(hasEmergencyShortCircuit([]), false);
  assert.equal(hasEmergencyShortCircuit(["PALP_E1"]), true);

  assert.equal(urgencyMeta("emergency_now").hideComfortTips, true);
  assert.equal(urgencyMeta("emergency_now").isSerious, true);
  assert.equal(urgencyMeta("urgent_today").hideComfortTips, false);
  assert.equal(urgencyMeta("urgent_today").isSerious, true);
  assert.equal(urgencyMeta("watch").isSerious, false);
});

test("shouldMaskSensitive hides sensitive checks until revealed", () => {
  assert.equal(shouldMaskSensitive(true, true, {}, "item1"), true);
  assert.equal(shouldMaskSensitive(true, true, { item1: true }, "item1"), false);
  assert.equal(shouldMaskSensitive(true, false, {}, "item1"), false);
  assert.equal(shouldMaskSensitive(false, true, {}, "item1"), false);
});

test("pruneStep2Selections drops stale emergency and urgent checks when areas or topics change", () => {
  const catalog = {
    areas: [
      { id: "head_brain", quick_emergencies: [{ id: "HEAD_QE" }] },
      { id: "chest_heart", quick_emergencies: [{ id: "CHEST_QE" }] },
    ],
    topics: [
      {
        id: "headache",
        area: "head_brain",
        emergency_checks: [{ id: "HEAD_E1" }],
        urgent_checks: [{ id: "HEAD_U1" }],
      },
      {
        id: "chest_pain",
        area: "chest_heart",
        emergency_checks: [{ id: "CHEST_E1" }],
        urgent_checks: [{ id: "CHEST_U1" }],
      },
    ],
  };

  // Switch from chest_heart/chest_pain to head_brain/headache: stale chest selections are pruned.
  const switched = pruneStep2Selections(
    catalog,
    ["head_brain"],
    ["headache"],
    ["CHEST_QE", "CHEST_E1", "HEAD_E1"],
    ["CHEST_U1", "HEAD_U1"],
  );
  assert.deepEqual(switched.emergencyIds, ["HEAD_E1"]);
  assert.deepEqual(switched.urgentIds, ["HEAD_U1"]);

  // Deselecting a topic drops topic-specific urgent & emergency checks while keeping area quick emergencies.
  const topicRemoved = pruneStep2Selections(
    catalog,
    ["head_brain"],
    [],
    ["HEAD_QE", "HEAD_E1"],
    ["HEAD_U1"],
  );
  assert.deepEqual(topicRemoved.emergencyIds, ["HEAD_QE"]);
  assert.deepEqual(topicRemoved.urgentIds, []);
});
