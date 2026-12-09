import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SMALL_STEP_MAX_LENGTH,
  buildCheckStepPayload,
  buildSetStepPayload,
  formatWeekStreak,
  normalizeSmallStepResponse,
  smallStepTitle,
} from "./smallStepLogic.js";

test("smallStepTitle picks localized fields and falls back gracefully", () => {
  const item = { title_en: "Walk 15 mins", title_mm: "၁၅ မိနစ် လမ်းလျှောက်မည်" };
  assert.equal(smallStepTitle(item, "en"), "Walk 15 mins");
  assert.equal(smallStepTitle(item, "mm"), "၁၅ မိနစ် လမ်းလျှောက်မည်");
  assert.equal(smallStepTitle({ custom_text: "Skip sweet coffee" }, "mm"), "Skip sweet coffee");
  assert.equal(smallStepTitle(null, "en"), "");
});

test("formatWeekStreak formats singular and plural streaks in en and mm", () => {
  assert.equal(formatWeekStreak(0, "en"), "");
  assert.equal(formatWeekStreak(1, "en"), "1 day this week");
  assert.equal(formatWeekStreak(4, "en"), "4 days this week");
  assert.equal(formatWeekStreak(4, "mm"), "ဒီအပတ် ၄ ရက်");
});

test("normalizeSmallStepResponse extracts active step, needsCheck, streak, and suggestions", () => {
  const res = normalizeSmallStepResponse({
    active: {
      id: 7,
      habit_code: "ACT-MOVE-01",
      title_en: "Walk 15 minutes",
      title_mm: "၁၅ မိနစ် လမ်းလျှောက်မည်",
      needs_check: true,
      streak_7d: 4,
    },
    suggestions: [{ habit_code: "ACT-DRINK-02", title_en: "Skip sweet tea", title_mm: "လက်ဖက်ရည်ချို ရှောင်မည်" }],
  });

  assert.equal(res.needsCheck, true);
  assert.equal(res.weekDoneCount, 4);
  assert.equal(res.suggestions.length, 1);
  assert.equal(res.todayStatus, null);
});

test("buildSetStepPayload handles suggestions, custom text trimming, and 120-char cap", () => {
  const sugPayload = buildSetStepPayload({
    today: "2026-12-09",
    suggestion: { habit_code: "ACT-FOOD-05", title_en: "No salty snacks", title_mm: "အငန်မုန့် ရှောင်မည်" },
  });
  assert.deepEqual(sugPayload, {
    today: "2026-12-09",
    habit_code: "ACT-FOOD-05",
    title_en: "No salty snacks",
    title_mm: "အငန်မုန့် ရှောင်မည်",
  });

  assert.equal(buildSetStepPayload({ today: "2026-12-09", customText: "   " }), null);

  const longText = "a".repeat(140);
  const customPayload = buildSetStepPayload({ today: "2026-12-09", customText: `  ${longText}  ` });
  assert.equal(customPayload.title_en.length, SMALL_STEP_MAX_LENGTH);
  assert.equal(customPayload.title_mm.length, SMALL_STEP_MAX_LENGTH);
});

test("buildCheckStepPayload maps done and not_today cleanly", () => {
  assert.deepEqual(buildCheckStepPayload({ today: "2026-12-09", status: "done" }), {
    date: "2026-12-09",
    status: "done",
  });
  assert.deepEqual(buildCheckStepPayload({ today: "2026-12-09", status: "not_today" }), {
    date: "2026-12-09",
    status: "not_today",
  });
});
