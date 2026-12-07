import { test } from "node:test";
import assert from "node:assert/strict";
import {
  activeCardsWithFollowUps,
  buildPayload,
  followUpPayload,
  groupOptions,
  isAnswered,
  isMultiRowNumber,
  maskedTitle,
  maskWarning,
  pickText,
  setRowCount,
  sortWarnings,
  staleDraftKeys,
  stepRowCount,
  sweepResultNote,
  sweepSummary,
  toggleNotSure,
  toggleOption,
  validateNumber,
  validateRowCounts,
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
