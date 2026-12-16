import { test } from "node:test";
import assert from "node:assert/strict";
import {
  activeCardsWithFollowUps,
  buildPayload,
  convertUnitValue,
  followUpPayload,
  groupOptions,
  hasExplicitUnknownOption,
  isAnswered,
  isMoodCard,
  isMultiRowNumber,
  isPairNumberCard,
  maskedTitle,
  maskWarning,
  pickText,
  setMoodItem,
  setRowCount,
  sortWarnings,
  staleDraftKeys,
  stepRowCount,
  sweepFollowUpCards,
  sweepResultNote,
  sweepSummary,
  toggleNotSure,
  toggleOption,
  validateMoodEntry,
  validateNumber,
  validatePairCounts,
  validateRowCounts,
  validateUnitEntry,
} from "./checkinLogic.js";

const sweep = {
  id: 1,
  code: "SIGN-SCREEN-01",
  type: "multiple",
  exclusive: [37],
  private: [30, 36],
  options: [
    { id: 11, option_no: 5, text_en: "Hard to breathe", text_mm: "x", area: "Chest and breathing" },
    { id: 12, option_no: 8, text_en: "Mouth sore", text_mm: "", area: "Mouth, throat and neck" },
    { id: 13, option_no: 30, text_en: "Bleeding", text_mm: "y", area: "Private signs (optional)" },
    { id: 14, option_no: 36, text_en: "Prefer not to answer", text_mm: "y", area: "Private signs (optional)" },
    { id: 15, option_no: 37, text_en: "None of these", text_mm: "z", area: "—" },
  ],
};
const sleep = { id: 2, code: "ACT-SLEEP-01", type: "number", number: { unit: "hours", min: 0, max: 14, step: 0.5 }, options: [] };
const food = { id: 3, code: "ACT-FOOD-03", type: "single", options: [{ id: 31, option_no: 1, text_en: "A", text_mm: "" }], sensitive: false };

test("pickText falls back to English when Burmese is empty", () => {
  assert.equal(pickText({ text_en: "Hi", text_mm: "" }, "mm"), "Hi");
  assert.equal(pickText({ text_en: "Hi", text_mm: "မင်္ဂလာ" }, "mm"), "မင်္ဂလာ");
  assert.equal(pickText({ text_en: "Hi", text_mm: "မင်္ဂလာ" }, "en"), "Hi");
  assert.equal(pickText({ text_en: "Hi" }, "mm"), "Hi");
});

test("toggleOption exclusive clears others and is cleared by others", () => {
  assert.deepEqual(toggleOption(sweep, [5, 8], 37), [37]);
  assert.deepEqual(toggleOption(sweep, [37], 5), [5]);
  assert.deepEqual(toggleOption(sweep, [5], 8), [5, 8]);
  assert.deepEqual(toggleOption(sweep, [5, 8], 5), [8]);
});

test("validateNumber rejects empty, abc, -1, above max; accepts 0 and max", () => {
  for (const bad of ["", "  ", "abc", "-1", "14.5", "1e3", null, undefined]) {
    assert.equal(validateNumber(sleep, bad).ok, false, String(bad));
  }
  assert.deepEqual(validateNumber(sleep, "0"), { ok: true, value: "0" });
  assert.deepEqual(validateNumber(sleep, "14"), { ok: true, value: "14" });
  assert.deepEqual(validateNumber(sleep, " 7.5 "), { ok: true, value: "7.5" });
});

test("isAnswered is false for a number card with an invalid value", () => {
  assert.equal(isAnswered(sleep, { value: "abc" }), false);
  assert.equal(isAnswered(sleep, { value: "7" }), true);
  assert.equal(isAnswered(sleep, undefined), false);
  assert.equal(isAnswered(food, { optionNos: [] }), false);
  assert.equal(isAnswered(food, { optionNos: [1] }), true);
  assert.equal(isAnswered(food, { unknown: true }), true);
});

test("buildPayload omits unanswered and sends unknown as status", () => {
  const payload = buildPayload([sweep, sleep, food], { 1: { optionNos: [5, 8] }, 2: { value: "7.5" } }, "Asia/Yangon");
  assert.deepEqual(payload, {
    answers: [
      { question_id: 1, option_ids: [11, 12] },
      { question_id: 2, value: "7.5" },
    ],
    timezone: "Asia/Yangon",
  });
});

test("buildPayload with only unknown entries sends status unknown and no option_ids", () => {
  const payload = buildPayload([sweep, food], { 1: { unknown: true }, 3: { unknown: true } }, "UTC");
  assert.deepEqual(payload.answers, [
    { question_id: 1, status: "unknown" },
    { question_id: 3, status: "unknown" },
  ]);
});

test("sweepSummary unsure is not none; none only when the exclusive option is ticked", () => {
  assert.equal(sweepSummary(sweep, { optionNos: [37] }), "none");
  assert.equal(sweepSummary(sweep, { optionNos: [5] }), "some");
  assert.equal(sweepSummary(sweep, { unknown: true }), "unsure");
  assert.equal(sweepSummary(sweep, undefined), "skipped");
  assert.equal(sweepSummary(sweep, { optionNos: [] }), "skipped");
  assert.equal(sweepSummary(sweep, { optionNos: [36] }), "skipped");
});

test("maskedTitle only masks sensitive cards", () => {
  assert.equal(maskedTitle({ sensitive: true }, true, "en"), "General wellness question");
  assert.equal(maskedTitle({ sensitive: false }, true, "en"), null);
  assert.equal(maskedTitle({ sensitive: true }, false, "en"), null);
  assert.notEqual(maskedTitle({ sensitive: true }, true, "mm"), "General wellness question");
});

test("maskWarning keeps the level and text; only the label is neutral", () => {
  const w = { code: "SIGN-SCREEN-01", option_no: 5, level: "emergency_now", text_en: "Call 192", text_mm: "၁၉၂", sign_en: "Hard to breathe", sign_mm: "" };
  const masked = maskWarning(w, true);
  assert.equal(masked.level, "emergency_now");
  assert.equal(masked.text_en, "Call 192");
  assert.equal(masked.masked, true);
  assert.match(masked.neutral_en, /Needs attention/);
  assert.equal(maskWarning(w, false).masked, false);
});

test("sortWarnings puts emergency_now first and keeps all items", () => {
  const list = [{ level: "see_soon" }, { level: "emergency_now" }, { level: "within_2_weeks" }, { level: "urgent_today" }];
  assert.deepEqual(sortWarnings(list).map((w) => w.level), ["emergency_now", "urgent_today", "within_2_weeks", "see_soon"]);
});

test("groupOptions separates areas, private panel and the none option", () => {
  const g = groupOptions(sweep);
  assert.deepEqual(g.groups.map((x) => x.area), ["Chest and breathing", "Mouth, throat and neck"]);
  assert.deepEqual(g.privateOptions.map((o) => o.option_no), [30, 36]);
  assert.equal(g.noneOption.option_no, 37);
});

test("Not sure never deletes a ticked warning sign", () => {
  const ticked = { optionNos: [5] };
  const after = toggleNotSure(ticked);
  assert.deepEqual(buildPayload([sweep], { 1: after }, "UTC").answers, [{ question_id: 1, option_ids: [11] }]);
  assert.equal(sweepSummary(sweep, after), "some");
});

test("Not sure toggles on an empty answer and off again", () => {
  assert.deepEqual(toggleNotSure(undefined), { unknown: true });
  assert.equal(toggleNotSure({ unknown: true }), undefined);
});

test("a sweep with only the private-panel skip is not sent", () => {
  assert.deepEqual(buildPayload([sweep], { 1: { optionNos: [36] } }, "UTC").answers, []);
  assert.equal(buildPayload([sweep], { 1: { optionNos: [36, 5] } }, "UTC").answers.length, 1);
});

test("sweepResultNote: only an explicit none gets the 'did not tick' note; unsure has its own; skipped or unseen has none", () => {
  assert.equal(sweepResultNote(sweep, { optionNos: [37] }), "none");
  assert.equal(sweepResultNote(sweep, { unknown: true }), "unsure");
  assert.equal(sweepResultNote(sweep, undefined), null);
  assert.equal(sweepResultNote(sweep, { optionNos: [36] }), null);
  assert.equal(sweepResultNote(sweep, { optionNos: [5] }), null);
});

test("validateNumber reads Myanmar digits and returns Western digits", () => {
  const card = { number: { min: 0, max: 14 } };
  assert.deepEqual(validateNumber(card, "၃"), { ok: true, value: "3" });
  assert.deepEqual(validateNumber(card, "၁၂.၅"), { ok: true, value: "12.5" });
  assert.equal(validateNumber(card, "၁၅").ok, false);
});

test("staleDraftKeys lists other check-in drafts and nothing else", () => {
  const keys = ["token", "checkin-v3-draft-2-2027-01-10", "checkin-v3-draft-2-2027-01-11", "privacyMask"];
  assert.deepEqual(staleDraftKeys(keys, "checkin-v3-draft-2-2027-01-11"), ["checkin-v3-draft-2-2027-01-10"]);
});

test("followUpPayload keeps answered sign entries only", () => {
  const entries = {
    "sign-7": { answer: "saw_doctor" },
    "sign-8": { answer: "maybe" },
    "sign-9": {},
    2: { optionNos: [1] },
  };
  assert.deepEqual(followUpPayload(entries), [{ id: 7, answer: "saw_doctor" }]);
});

test("buildPayload adds follow_ups only when there are some", () => {
  const without = buildPayload([sleep], { 2: { value: "7" } }, "UTC");
  assert.equal("follow_ups" in without, false);

  const withSigns = buildPayload([sleep], { 2: { value: "7" }, "sign-7": { answer: "still_there" } }, "UTC");
  assert.deepEqual(withSigns.follow_ups, [{ id: 7, answer: "still_there" }]);
});

const foodRows = {
  id: 30,
  code: "ACT-FOOD-01",
  type: "number",
  skippable: false,
  number: { unit: "portions", min: 0, max: 20, step: 1, rows: true },
  options: [
    { id: 301, option_no: 1, text_en: "Fruit portions" },
    { id: 302, option_no: 2, text_en: "Vegetable portions" },
  ],
};

const alcDay = { id: 40, code: "ACT-ALC-01", type: "number", number: { unit: "days", min: 0, max: 7, step: 1 } };
const alcFollow = {
  id: 41,
  code: "ACT-ALC-02",
  type: "number",
  skippable: true,
  number: { unit: "drinks", min: 0, max: 30, step: 1, rows: true },
  triggered_by: { code: "ACT-ALC-01", min_value: 1 },
  options: [{ id: 411, option_no: 1, text_en: "Beer: can" }],
};
const heatDay = { id: 50, code: "ACT-HEAT-01", type: "single", options: [{ id: 501, option_no: 1 }, { id: 502, option_no: 3 }] };
const heatFollow = {
  id: 51,
  code: "ACT-HEAT-02",
  type: "multiple",
  exclusive: [7, 8],
  triggered_by: { code: "ACT-HEAT-01", options: [2, 3, 4] },
  options: [{ id: 511, option_no: 1 }],
};

test("stepRowCount increments from 0, clamps to min/max, and clears unknown", () => {
  assert.equal(isMultiRowNumber(foodRows), true);
  assert.equal(isMultiRowNumber(sleep), false);

  let entry = stepRowCount(foodRows, { unknown: true }, 301, 1);
  assert.deepEqual(entry, { rowValues: { 301: "1", 302: "0" } });

  entry = stepRowCount(foodRows, entry, 301, -5);
  assert.equal(entry.rowValues[301], "0");

  entry = stepRowCount(foodRows, entry, 302, 25);
  assert.equal(entry.rowValues[302], "20");
});

test("validateRowCounts handles defaults, Myanmar digits, and rejects invalid/fractional counts", () => {
  assert.deepEqual(validateRowCounts(foodRows, undefined), {
    ok: true,
    rows: [{ option_id: 301, value: "0" }, { option_id: 302, value: "0" }],
  });

  const myanmar = setRowCount(foodRows, undefined, 301, "၂");
  assert.equal(validateRowCounts(foodRows, myanmar).rows[0].value, "2");

  assert.equal(validateRowCounts(foodRows, setRowCount(foodRows, undefined, 301, "-1")).ok, false);
  assert.equal(validateRowCounts(foodRows, setRowCount(foodRows, undefined, 301, "1.5")).ok, false);
  assert.equal(validateRowCounts(foodRows, setRowCount(foodRows, undefined, 301, "21")).ok, false);
});

test("multi-row buildPayload sends all rows, supports unknown, and omits skipped cards", () => {
  assert.equal(isAnswered(foodRows, undefined), true);
  assert.equal(isAnswered(alcFollow, { skipped: true }), false);

  const zeroPayload = buildPayload([foodRows], {}, "UTC");
  assert.deepEqual(zeroPayload.answers, [{
    question_id: 30,
    rows: [{ option_id: 301, value: "0" }, { option_id: 302, value: "0" }],
  }]);

  const unknownPayload = buildPayload([foodRows], { 30: { unknown: true } }, "UTC");
  assert.deepEqual(unknownPayload.answers, [{ question_id: 30, status: "unknown" }]);

  const skippedPayload = buildPayload([alcFollow], { 41: { skipped: true } }, "UTC");
  assert.deepEqual(skippedPayload.answers, []);
});

test("activeCardsWithFollowUps inserts triggered follow-ups right after parent and hides when untriggered", () => {
  const base = [alcDay, heatDay];
  const follows = [alcFollow, heatFollow];

  assert.deepEqual(activeCardsWithFollowUps(base, follows, {}).map((c) => c.code), ["ACT-ALC-01", "ACT-HEAT-01"]);

  const triggered = activeCardsWithFollowUps(base, follows, {
    40: { value: "2" },
    50: { optionNos: [3] },
  });
  assert.deepEqual(triggered.map((c) => c.code), ["ACT-ALC-01", "ACT-ALC-02", "ACT-HEAT-01", "ACT-HEAT-02"]);

  const untriggered = activeCardsWithFollowUps(base, follows, {
    40: { value: "0" },
    50: { optionNos: [1] },
  });
  assert.deepEqual(untriggered.map((c) => c.code), ["ACT-ALC-01", "ACT-HEAT-01"]);
});

const weightCard = {
  id: 60,
  code: "TREND-WEIGHT-01",
  type: "number",
  skippable: true,
  number: {
    unit: "kg",
    min: 10,
    max: 300,
    step: 0.1,
    alt_units: [{ unit: "lb", factor: 0.45359237, min: 22, max: 660, step: 0.5 }],
  },
};
const weightGainCard = {
  id: 61,
  code: "TREND-WEIGHT-01B",
  type: "single",
  triggered_by: { code: "TREND-WEIGHT-01", condition: "heart_failure_gain" },
  options: [{ id: 611, option_no: 1, text_en: "Yes" }],
};

const bpACard = { id: 70, code: "TREND-BP-01A", type: "single", options: [{ id: 701, option_no: 1 }, { id: 702, option_no: 3 }] };
const bpBCard = {
  id: 71,
  code: "TREND-BP-01B",
  type: "number",
  skippable: true,
  triggered_by: { code: "TREND-BP-01A", options: [1, 2] },
  number: {
    unit: "mmHg",
    min: 30,
    max: 260,
    step: 1,
    rows: true,
    pair: true,
    per_option: {
      opt_1: { min: 60, max: 260, optional: false },
      opt_2: { min: 30, max: 160, optional: false },
      opt_3: { min: 60, max: 260, optional: true },
      opt_4: { min: 30, max: 160, optional: true },
    },
  },
  options: [
    { id: 711, option_no: 1, text_en: "Reading 1 top" },
    { id: 712, option_no: 2, text_en: "Reading 1 bottom" },
    { id: 713, option_no: 3, text_en: "Reading 2 top" },
    { id: 714, option_no: 4, text_en: "Reading 2 bottom" },
  ],
};
const bpCCard = {
  id: 72,
  code: "TREND-BP-01C",
  type: "multiple",
  triggered_by: { code: "TREND-BP-01B", any_row_min: { opt_1: 180, opt_2: 120, opt_3: 180, opt_4: 120 } },
  options: [{ id: 721, option_no: 1 }],
};
const bpDCard = {
  id: 73,
  code: "TREND-BP-01D",
  type: "single",
  triggered_by: { code: "TREND-BP-01B", any_row_lt: { opt_1: 90, opt_2: 60, opt_3: 90, opt_4: 60 }, or_profile: "bp_standing_risk" },
  options: [{ id: 731, option_no: 2 }],
};
const sugarTimingCard = { id: 80, code: "TREND-SUGAR-01B", type: "single", options: [{ id: 801, option_no: 1 }, { id: 802, option_no: 2 }] };
const sugarReadCard = {
  id: 81,
  code: "TREND-SUGAR-01R",
  type: "number",
  triggered_by: { code: "TREND-SUGAR-01B", options: [1, 2] },
  number: { unit: "mg/dL", min: 20, max: 900, step: 0.1, alt_units: [{ unit: "mmol/L", factor: 18, min: 1.1, max: 50, step: 0.1 }] },
};
const sugarCrisisCard = {
  id: 82,
  code: "TREND-SUGAR-01C",
  type: "multiple",
  triggered_by: { code: "TREND-SUGAR-01R", sugar_above_target_ref: "TREND-SUGAR-01B" },
  options: [{ id: 821, option_no: 1 }],
};

test("validateUnitEntry converts lb/mmolL cleanly to canonical units for submit", () => {
  const lbEntry = { raw: "110", unit: "lb" };
  const res = validateUnitEntry(weightCard, lbEntry);
  assert.equal(res.ok, true);
  assert.equal(Number(res.canonicalValue) >= 49.8 && Number(res.canonicalValue) <= 50.0, true);
  assert.equal(convertUnitValue(weightCard, "50", "kg", "lb"), "110");

  const payload = buildPayload([weightCard], { 60: lbEntry }, "UTC");
  assert.equal(payload.answers[0].question_id, 60);
  assert.equal(Number(payload.answers[0].value), Number(res.canonicalValue));

  assert.equal(validateUnitEntry(weightCard, { raw: "10", unit: "lb" }).ok, false);
});

test("validatePairCounts enforces systolic > diastolic, optional reading 2, and builds rows payload", () => {
  assert.equal(isPairNumberCard(bpBCard), true);
  assert.equal(isMultiRowNumber(bpBCard), false);

  assert.equal(validatePairCounts(bpBCard, undefined).ok, false);
  assert.equal(validatePairCounts(bpBCard, { rowValues: { 711: "80", 712: "90" } }).ok, false);
  assert.equal(validatePairCounts(bpBCard, { rowValues: { 711: "120", 712: "80", 713: "122" } }).ok, false);

  const okOne = validatePairCounts(bpBCard, { rowValues: { 711: "120", 712: "80" } });
  assert.equal(okOne.ok, true);
  assert.deepEqual(okOne.rows, [
    { option_id: 711, value: "120" },
    { option_id: 712, value: "80" },
  ]);

  const payload = buildPayload([bpBCard], { 71: { rowValues: { 711: "185", 712: "105" } } }, "UTC");
  assert.deepEqual(payload.answers[0].rows, [
    { option_id: 711, value: "185" },
    { option_id: 712, value: "105" },
  ]);
});

test("chained activeCardsWithFollowUps expands BP crisis, low BP / standing risk, sugar target, and heart-failure weight gain", () => {
  const bpMid = activeCardsWithFollowUps([bpACard], [bpBCard, bpCCard, bpDCard], {
    70: { optionNos: [1] },
    71: { rowValues: { 711: "155", 712: "110" } },
  });
  assert.deepEqual(bpMid.map((c) => c.code), ["TREND-BP-01A", "TREND-BP-01B"]);

  const bpChain = activeCardsWithFollowUps([bpACard], [bpBCard, bpCCard, bpDCard], {
    70: { optionNos: [1] },
    71: { rowValues: { 711: "184", 712: "110" } },
  });
  assert.deepEqual(bpChain.map((c) => c.code), ["TREND-BP-01A", "TREND-BP-01B", "TREND-BP-01C"]);

  const standingRisk = activeCardsWithFollowUps([bpACard], [bpBCard, bpCCard, bpDCard], {
    70: { optionNos: [3] },
  }, { bp_standing_risk: true });
  assert.deepEqual(standingRisk.map((c) => c.code), ["TREND-BP-01A", "TREND-BP-01D"]);

  const sugarHighFasting = activeCardsWithFollowUps([sugarTimingCard], [sugarReadCard, sugarCrisisCard], {
    80: { optionNos: [1] },
    81: { raw: "8.0", unit: "mmol/L" }, // 144 mg/dL > 130 fasting target
  });
  assert.deepEqual(sugarHighFasting.map((c) => c.code), ["TREND-SUGAR-01B", "TREND-SUGAR-01R", "TREND-SUGAR-01C"]);

  const hfWeightUp = activeCardsWithFollowUps([weightCard], [weightGainCard], {
    60: { raw: "67", unit: "kg" },
  }, { heart_failure: true, previous_weight_kg: 64.5 });
  assert.deepEqual(hfWeightUp.map((c) => c.code), ["TREND-WEIGHT-01", "TREND-WEIGHT-01B"]);
});

const moodPhq = {
  id: 90,
  code: "MOOD-PHQ-01",
  type: "single",
  sensitive: true,
  skippable: true,
  items: [
    { item_no: 1, text_en: "Little interest or pleasure in doing things", text_mm: "" },
    { item_no: 2, text_en: "Feeling down, depressed, or hopeless", text_mm: "" },
  ],
  options: [
    { id: 901, option_no: 1, text_en: "Not at all" },
    { id: 902, option_no: 2, text_en: "Several days" },
    { id: 903, option_no: 3, text_en: "More than half the days" },
    { id: 904, option_no: 4, text_en: "Nearly every day" },
  ],
};

test("mood card validates both items, builds items payload, and handles unknown and skip", () => {
  assert.equal(isMoodCard(moodPhq), true);
  assert.equal(isMoodCard(food), false);
  assert.equal(isAnswered(moodPhq, undefined), false);

  const partial = setMoodItem({ unknown: true }, 1, 2);
  assert.equal(isAnswered(moodPhq, partial), false);
  assert.equal(validateMoodEntry(moodPhq, partial).ok, false);

  const full = setMoodItem(partial, 2, 3);
  assert.equal(isAnswered(moodPhq, full), true);
  assert.deepEqual(buildPayload([moodPhq], { 90: full }, "UTC").answers, [{
    question_id: 90,
    items: [{ item_no: 1, option_id: 902 }, { item_no: 2, option_id: 903 }],
  }]);

  assert.deepEqual(buildPayload([moodPhq], { 90: { unknown: true } }, "UTC").answers, [{ question_id: 90, status: "unknown" }]);
  assert.deepEqual(buildPayload([moodPhq], { 90: { skipped: true } }, "UTC").answers, []);
});

const pregGateCard = {
  id: 95,
  code: "GATE-PREG-01",
  type: "single",
  options: [
    { id: 951, option_no: 1, text_en: "Yes" },
    { id: 952, option_no: 2, text_en: "No" },
    { id: 953, option_no: 3, text_en: "Not sure" },
  ],
};

const pregWeeksCard = {
  id: 96,
  code: "GATE-PREG-01B",
  type: "number",
  triggered_by: { code: "GATE-PREG-01", options: [1] },
  number: { unit: "weeks", min: 1, max: 42, step: 1 },
  options: [],
};

test("GATE-PREG-01B inserts right after GATE-PREG-01 only when Yes is picked, validates 1..42 weeks (including Myanmar digits), and sends unknown", () => {
  assert.deepEqual(
    activeCardsWithFollowUps([pregGateCard, food], [pregWeeksCard], { 95: { optionNos: [1] } }).map((c) => c.code),
    ["GATE-PREG-01", "GATE-PREG-01B", "ACT-FOOD-03"],
  );
  assert.deepEqual(
    activeCardsWithFollowUps([pregGateCard, food], [pregWeeksCard], { 95: { optionNos: [2] } }).map((c) => c.code),
    ["GATE-PREG-01", "ACT-FOOD-03"],
  );
  assert.deepEqual(
    activeCardsWithFollowUps([pregGateCard, food], [pregWeeksCard], { 95: { optionNos: [3] } }).map((c) => c.code),
    ["GATE-PREG-01", "ACT-FOOD-03"],
  );

  assert.equal(isAnswered(pregWeeksCard, { raw: "0", unit: "weeks" }), false);
  assert.equal(isAnswered(pregWeeksCard, { raw: "43", unit: "weeks" }), false);
  assert.equal(isAnswered(pregWeeksCard, { raw: "1", unit: "weeks" }), true);
  assert.equal(isAnswered(pregWeeksCard, { raw: "42", unit: "weeks" }), true);
  assert.equal(isAnswered(pregWeeksCard, { raw: "၂၈", unit: "weeks" }), true);
  assert.equal(isAnswered(pregWeeksCard, { unknown: true }), true);

  assert.deepEqual(buildPayload([pregWeeksCard], { 96: { raw: "0", unit: "weeks" } }, "UTC").answers, []);
  assert.deepEqual(buildPayload([pregWeeksCard], { 96: { raw: "43", unit: "weeks" } }, "UTC").answers, []);
  assert.deepEqual(buildPayload([pregWeeksCard], { 96: { raw: "၂၈", unit: "weeks" } }, "UTC").answers, [
    { question_id: 96, value: "28" },
  ]);
  assert.deepEqual(buildPayload([pregWeeksCard], { 96: { unknown: true } }, "UTC").answers, [
    { question_id: 96, status: "unknown" },
  ]);
});

test("sweepFollowUpCards expands single drills, A->B chains, pregnant SIGN-PREG-01B shortcut, and omits skipped drills", () => {
  const sweepFull = {
    id: 100,
    code: "SIGN-SCREEN-01",
    type: "multiple",
    exclusive: [37],
    private: [30, 36],
    options: [
      { id: 1001, option_no: 1, text_en: "Face droop" },
      { id: 1004, option_no: 4, text_en: "Chest pain" },
      { id: 1029, option_no: 29, text_en: "Pregnancy danger sign" },
      { id: 1030, option_no: 30, text_en: "Bleeding" },
      { id: 1037, option_no: 37, text_en: "None of these" },
    ],
  };
  const strokeDrill = {
    id: 101,
    code: "SIGN-STROKE-01",
    type: "multiple",
    triggered_by: { code: "SIGN-SCREEN-01", options: [1, 2, 3] },
    options: [{ id: 1101, option_no: 1, text_en: "Yes, started suddenly" }],
  };
  const chestA = {
    id: 102,
    code: "SIGN-CHEST-01A",
    type: "single",
    triggered_by: { code: "SIGN-SCREEN-01", options: [4] },
    options: [
      { id: 1201, option_no: 1, text_en: "Today or right now" },
      { id: 1202, option_no: 2, text_en: "Earlier this week" },
    ],
  };
  const chestB = {
    id: 103,
    code: "SIGN-CHEST-01B",
    type: "multiple",
    triggered_by: { code: "SIGN-CHEST-01A", options: [1] },
    options: [{ id: 1301, option_no: 1, text_en: "Tightness or pressure" }],
  };
  const pregA = {
    id: 104,
    code: "SIGN-PREG-01A",
    type: "single",
    triggered_by: { code: "SIGN-SCREEN-01", options: [29] },
    options: [
      { id: 1401, option_no: 1, text_en: "Pregnant now" },
      { id: 1404, option_no: 4, text_en: "Prefer not to answer" },
    ],
  };
  const pregB = {
    id: 105,
    code: "SIGN-PREG-01B",
    type: "multiple",
    triggered_by: {
      code: "SIGN-PREG-01A",
      options: [1, 2, 4],
      or_pregnant_parent: { code: "SIGN-SCREEN-01", options: [29] },
    },
    options: [{ id: 1501, option_no: 1, text_en: "Severe headache" }],
  };
  const womenDrill = {
    id: 106,
    code: "SIGN-WOMEN-01",
    type: "multiple",
    sensitive: true,
    skippable: true,
    triggered_by: { code: "SIGN-SCREEN-01", options: [30] },
    options: [
      { id: 1601, option_no: 1, text_en: "Heavy bleeding" },
      { id: 1607, option_no: 7, text_en: "Prefer not to answer" },
    ],
  };

  // Single drill triggered by sweep option
  assert.deepEqual(
    sweepFollowUpCards(sweepFull, [strokeDrill, chestA, chestB], { 100: { optionNos: [1] } }).map((c) => c.code),
    ["SIGN-STROKE-01"],
  );

  // Chained 2-part drill (SIGN-SCREEN-01 option 4 -> SIGN-CHEST-01A -> option 1 -> SIGN-CHEST-01B)
  const chestOnlyA = sweepFollowUpCards(sweepFull, [strokeDrill, chestA, chestB], {
    100: { optionNos: [4] },
    102: { optionNos: [2] },
  });
  assert.deepEqual(chestOnlyA.map((c) => c.code), ["SIGN-CHEST-01A"]);

  const chestChain = sweepFollowUpCards(sweepFull, [strokeDrill, chestA, chestB], {
    100: { optionNos: [4] },
    102: { optionNos: [1] },
  });
  assert.deepEqual(chestChain.map((c) => c.code), ["SIGN-CHEST-01A", "SIGN-CHEST-01B"]);

  // Pregnant shortcut (SIGN-SCREEN-01 option 29 + pregnant: true -> SIGN-PREG-01B directly without SIGN-PREG-01A)
  assert.deepEqual(
    sweepFollowUpCards(sweepFull, [pregB], { 100: { optionNos: [29] } }, { pregnant: true }).map((c) => c.code),
    ["SIGN-PREG-01B"],
  );
  // Not triggered when sweep is unknown or skipped
  assert.deepEqual(
    sweepFollowUpCards(sweepFull, [pregB], { 100: { unknown: true } }, { pregnant: true }),
    [],
  );
  assert.deepEqual(
    sweepFollowUpCards(sweepFull, [pregB], { 100: { skipped: true } }, { pregnant: true }),
    [],
  );
  // Non-pregnant path goes through SIGN-PREG-01A -> SIGN-PREG-01B
  assert.deepEqual(
    sweepFollowUpCards(sweepFull, [pregA, pregB], {
      100: { optionNos: [29] },
      104: { optionNos: [1] },
    }, { pregnant: false }).map((c) => c.code),
    ["SIGN-PREG-01A", "SIGN-PREG-01B"],
  );

  // Skipping a sensitive drill omits it from buildPayload while keeping sweep and non-skipped choices
  const drills = sweepFollowUpCards(sweepFull, [strokeDrill, womenDrill], {
    100: { optionNos: [1, 30] },
    101: { optionNos: [1] },
    106: { skipped: true },
  });
  assert.deepEqual(drills.map((c) => c.code), ["SIGN-STROKE-01", "SIGN-WOMEN-01"]);

  const payload = buildPayload([sweepFull, ...drills], {
    100: { optionNos: [1, 30] },
    101: { optionNos: [1] },
    106: { skipped: true },
  }, "UTC");
  assert.deepEqual(payload.answers, [
    { question_id: 100, option_ids: [1001, 1030] },
    { question_id: 101, option_ids: [1101] },
  ]);

  // Picking a no_store choice option sends its option_id normally (backend ignores storage)
  const noStorePayload = buildPayload([womenDrill], { 106: { optionNos: [7] } }, "UTC");
  assert.deepEqual(noStorePayload.answers, [{ question_id: 106, option_ids: [1607] }]);
});

test("hasExplicitUnknownOption detects redundant unsure options on single-choice cards only", () => {
  assert.equal(
    hasExplicitUnknownOption({
      type: "single",
      options: [
        { option_no: 1, text_en: "Yes, I take it", text_mm: "ဟုတ်ကဲ့၊ သုံးနေပါတယ်" },
        { option_no: 3, text_en: "I don't know", text_mm: "မသိပါ" },
      ],
    }),
    true,
  );
  assert.equal(
    hasExplicitUnknownOption({
      type: "single",
      options: [{ option_no: 3, text_en: "I'm not sure", text_mm: "မသေချာပါ" }],
    }),
    true,
  );
  // Partial phrasing with another meaning should still keep the bottom Not sure button
  assert.equal(
    hasExplicitUnknownOption({
      type: "single",
      options: [{ option_no: 4, text_en: "I took another strength, or I don't know the strength", text_mm: "တခြားပြင်းအား သောက်ခဲ့ပါတယ်" }],
    }),
    false,
  );
  assert.equal(
    hasExplicitUnknownOption({
      type: "single",
      options: [{ option_no: 1, text_en: "Yes", text_mm: "ဟုတ်ကဲ့" }, { option_no: 2, text_en: "No", text_mm: "မဟုတ်ပါ" }],
    }),
    false,
  );
  assert.equal(hasExplicitUnknownOption({ type: "multiple", options: [{ option_no: 3, text_en: "I'm not sure" }] }), false);
  assert.equal(hasExplicitUnknownOption({ type: "number", options: [] }), false);
});
