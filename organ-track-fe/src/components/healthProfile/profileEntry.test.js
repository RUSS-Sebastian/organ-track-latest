import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PREGNANCY_STEP,
  OPERATIONS_STEP,
  reminderToShow,
  stepsDone,
  profileAgeNote,
  isRemovedName,
  organCounts,
  visibleOrgans,
} from "./profileEntry.js";

test("the pregnancy reminder opens the women's and men's health step", () => {
  assert.equal(PREGNANCY_STEP, 4);
});

test("the removed-organ link opens the operations step", () => {
  assert.equal(OPERATIONS_STEP, 3);
});

test("reminderToShow: start and review show for everyone", () => {
  assert.equal(reminderToShow({ reminder: "start" }, "male"), "start");
  assert.equal(reminderToShow({ reminder: "review" }, "female"), "review");
  assert.equal(reminderToShow({ reminder: "review" }, undefined), "review");
});

test("reminderToShow: pregnancy only for women", () => {
  assert.equal(reminderToShow({ reminder: "pregnancy" }, "female"), "pregnancy");
  assert.equal(reminderToShow({ reminder: "pregnancy" }, "male"), null);
  assert.equal(reminderToShow({ reminder: "pregnancy" }, undefined), null);
});

test("reminderToShow: nothing without a profile response or with an unknown value", () => {
  assert.equal(reminderToShow(null, "female"), null);
  assert.equal(reminderToShow({ reminder: null }, "female"), null);
  assert.equal(reminderToShow({ reminder: "other" }, "female"), null);
});

test("stepsDone: 0-9, 0 for missing or odd values", () => {
  assert.equal(stepsDone({ completed_sections: 6 }), 6);
  assert.equal(stepsDone({ completed_sections: 12 }), 9);
  assert.equal(stepsDone({ completed_sections: -1 }), 0);
  assert.equal(stepsDone({ completed_sections: "x" }), 0);
  assert.equal(stepsDone(null), 0);
});

test("profileAgeNote reads the body step's birth year", () => {
  const now = new Date(2026, 10, 24);
  assert.equal(profileAgeNote({ sections: { body: { birth_year: 2016 } } }, now), "under13");
  assert.equal(profileAgeNote({ sections: { body: { birth_year: 2010 } } }, now), "under18");
  assert.equal(profileAgeNote({ sections: { body: { birth_year: 1968 } } }, now), null);
  assert.equal(profileAgeNote({ sections: { body: {} } }, now), null);
  assert.equal(profileAgeNote({ sections: {} }, now), null);
  assert.equal(profileAgeNote(null, now), null);
});

test("isRemovedName matches organ names from the profile", () => {
  const profile = { removed_organs: ["Gall Bladder", "Uterus"] };
  assert.equal(isRemovedName(profile, "Gall Bladder"), true);
  assert.equal(isRemovedName(profile, "Uterus"), true);
  assert.equal(isRemovedName(profile, "Kidney"), false);
  assert.equal(isRemovedName(null, "Gall Bladder"), false);
  assert.equal(isRemovedName({ removed_organs: null }, "Gall Bladder"), false);
});

const tiles = [
  { key: "heart", statusKey: "good" },
  { key: "liver", statusKey: "moderate" },
  { key: "gallBladder", removed: true, statusKey: null },
  { key: "kidney", statusKey: "attention" },
  { key: "brain", statusKey: "good" },
];

test("organCounts leaves removed organs out of the status counts", () => {
  assert.deepEqual(organCounts(tiles), { good: 2, moderate: 1, attention: 1, all: 5 });
  assert.deepEqual(organCounts([]), { good: 0, moderate: 0, attention: 0, all: 0 });
});

test("visibleOrgans shows removed organs only under All", () => {
  assert.equal(visibleOrgans(tiles, "all").length, 5);
  assert.deepEqual(
    visibleOrgans(tiles, "good").map((o) => o.key),
    ["heart", "brain"],
  );
  assert.deepEqual(
    visibleOrgans(tiles, "attention").map((o) => o.key),
    ["kidney"],
  );
});
