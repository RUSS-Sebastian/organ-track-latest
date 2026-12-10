import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fallbackNote,
  filterAndSortOrgans,
  habitTitle,
  habitTitles,
  improvingBadgeText,
  isHidden,
  isImprovingHabit,
  lineCountText,
  noteIsHidden,
  overviewText,
  tileText,
} from "./buildUpLogic.js";

const tile = (over) => ({ removed: false, enough: true, watch: 0, helping: 0, ...over });

test("tileText says removed before anything else", () => {
  assert.equal(tileText(tile({ removed: true, watch: 2 }), "en"), "Removed (operation)");
});

test("tileText never reads as clear without enough answers", () => {
  assert.equal(tileText(tile({ enough: false }), "en"), "Not enough answers yet");
  assert.equal(tileText(tile({ enough: false }), "mm"), "အဖြေ မလုံလောက်သေးပါ");
});

test("tileText counts habits to watch and helping", () => {
  assert.equal(tileText(tile({}), "en"), "No habits to watch right now");
  assert.equal(tileText(tile({ helping: 1 }), "en"), "No habits to watch right now · 1 helping");
  assert.equal(tileText(tile({ watch: 1 }), "en"), "1 habit to watch");
  assert.equal(tileText(tile({ watch: 2, helping: 3 }), "en"), "2 habits to watch · 3 helping");
  assert.equal(tileText(tile({ watch: 2, helping: 1 }), "mm"), "သတိထားရန် အလေ့အထ ၂ ခု · အကျိုးပြု ၁ ခု");
});

test("tileText shows only what helps when the organ cannot yet read as clear", () => {
  assert.equal(tileText(tile({ enough: false, helping: 1 }), "en"), "1 helping habit");
  assert.equal(tileText(tile({ enough: false, helping: 2 }), "en"), "2 helping habits");
  assert.equal(tileText(tile({ enough: false, helping: 1 }), "mm"), "အကျိုးပြု အလေ့အထ ၁ ခု");
});

test("overviewText does not clear the whole body while some organs lack answers", () => {
  const organs = [tile({}), tile({ enough: false })];
  assert.equal(overviewText(organs, "en"), "No habits to watch where there are enough answers. Other organs still need more.");
  assert.match(overviewText(organs, "mm"), /လိုအပ်/);
});

test("the AI note is covered whenever the mask is on, until tapped", () => {
  assert.equal(noteIsHidden(true, false), true);
  assert.equal(noteIsHidden(true, true), false);
  assert.equal(noteIsHidden(false, false), false);
});

test("lineCountText counts the answered days of a daily habit", () => {
  const line = { period: "day", days: 14, answered: 20 };
  assert.equal(lineCountText(line, "en"), "14 of the 20 days you answered");
  assert.equal(lineCountText(line, "mm"), "သင်ဖြေထားသော ၂၀ ရက်အနက် ၁၄ ရက်");
  assert.equal(lineCountText({ period: "day", days: 1, answered: 1 }, "en"), "1 of the 1 day you answered");
});

test("lineCountText shows the latest answer of a longer-period habit", () => {
  const line = { period: "period", answer_en: "4 of the last 7 days", answer_mm: "ပြီးခဲ့တဲ့ ၇ ရက်အတွင်း 4 ရက်", answered_on: "2026-12-02" };
  assert.equal(lineCountText(line, "en"), "4 of the last 7 days (answered 2 Dec)");
  assert.equal(lineCountText(line, "mm"), "ပြီးခဲ့တဲ့ ၇ ရက်အတွင်း ၄ ရက် (ဒီဇင်ဘာ ၂ ဖြေထားသည်)");
  assert.equal(
    lineCountText({ period: "period", answer_en: "From your health profile", answer_mm: "x", answered_on: null }, "en"),
    "From your health profile",
  );
});

test("overviewText counts organs, never calls them healthy", () => {
  const organs = [tile({ watch: 2 }), tile({ watch: 1 }), tile({ removed: true, watch: 0 }), tile({ enough: false })];
  assert.equal(overviewText(organs, "en"), "2 organs have habits to watch. Tap one to see them.");
  assert.equal(overviewText([tile({ watch: 1 })], "en"), "1 organ has habits to watch. Tap it to see them.");
  assert.equal(overviewText([tile({})], "en"), "No habits to watch right now. This is not a health check of your organs.");
  assert.equal(overviewText([tile({ enough: false })], "en"), "Not enough answers yet. Do your daily check-in to build the picture.");
  for (const lang of ["en", "mm"]) {
    assert.doesNotMatch(overviewText([tile({})], lang), /healthy|good shape|%/i);
  }
});

test("fallbackNote is fixed text in both languages", () => {
  assert.equal(fallbackNote("en"), "Thanks for checking in. Your habit counts are below.");
  assert.ok(fallbackNote("mm").length > 10);
});

test("a private habit gets a neutral title only while the mask is on", () => {
  const item = { sensitive: true, title_en: "Alcohol", title_mm: "အရက်" };
  assert.equal(habitTitle(item, false, "en"), "Alcohol");
  assert.equal(habitTitle(item, true, "en"), "A private habit");
  assert.equal(habitTitle(item, true, "mm"), "ကိုယ်ရေးကိုယ်တာ အလေ့အထ");
  assert.equal(habitTitle({ ...item, sensitive: false }, true, "mm"), "အရက်");
  assert.equal(isHidden(item, true), true);
  assert.equal(isHidden(item, false), false);
});

test("masked private habits are listed once", () => {
  const items = [
    { sensitive: true, title_en: "Vaping" },
    { sensitive: false, title_en: "Instant noodles" },
    { sensitive: true, title_en: "Betel quid" },
  ];
  assert.deepEqual(habitTitles(items, true, "en"), ["A private habit", "Instant noodles"]);
  assert.deepEqual(habitTitles(items, false, "en"), ["Vaping", "Instant noodles", "Betel quid"]);
});

test("isImprovingHabit detects explicit improving flag or 0 recent_7_days with days >= 1", () => {
  assert.equal(isImprovingHabit({ improving: true, recent_7_days: 0, days: 4 }), true);
  assert.equal(isImprovingHabit({ recent_7_days: 0, days: 2 }), true);
  assert.equal(isImprovingHabit({ recent_7_days: 1, days: 4 }), false);
  assert.equal(isImprovingHabit({ recent_7_days: 0, days: 0 }), false);
  assert.equal(isImprovingHabit(null), false);
  assert.equal(improvingBadgeText("en"), "0 of last 7 days — improving");
  assert.equal(improvingBadgeText("mm"), "ပြီးခဲ့သည့် ၇ ရက်တွင် ၀ ရက် — တိုးတက်လာပါသည်");
});

test("filterAndSortOrgans orders all organs and filters watch / helping cleanly", () => {
  const organs = [
    { id: 1, removed: false, enough: false, watch: 0, helping: 0 },
    { id: 2, removed: true, enough: true, watch: 1, helping: 1 },
    { id: 3, removed: false, enough: true, watch: 0, helping: 2 },
    { id: 4, removed: false, enough: true, watch: 2, helping: 0 },
    { id: 5, removed: false, enough: true, watch: 1, helping: 1 },
    { id: 6, removed: false, enough: false, watch: 0, helping: 1 },
  ];

  assert.deepEqual(
    filterAndSortOrgans(organs, "all").map((o) => o.id),
    [4, 5, 3, 6, 1, 2],
  );
  assert.deepEqual(
    filterAndSortOrgans(organs, "watch").map((o) => o.id),
    [4, 5],
  );
  assert.deepEqual(
    filterAndSortOrgans(organs, "helping").map((o) => o.id),
    [3, 5, 6],
  );
  assert.deepEqual(filterAndSortOrgans(null, "all"), []);
});
