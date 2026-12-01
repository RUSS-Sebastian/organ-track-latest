// Pure helpers for the places that link to the health profile (Home, the organ
// page, Settings and the symptom checker). No React, no network, so they run
// under node --test. `profile` is the GET /health-profile response, or null
// when it could not be loaded (treated as "no profile").

import { ageNote } from "./profileLogic.js";
import { STEPS } from "./profileSchema.js";

/** Step index of "Women's / men's health", where the pregnancy answers are. */
export const PREGNANCY_STEP = STEPS.findIndex((s) => s.key === "sex_health");

/** Step index of "Operations and hospital stays", where removed organs are marked. */
export const OPERATIONS_STEP = STEPS.findIndex((s) => s.key === "operations");

const REMINDERS = new Set(["start", "review", "pregnancy"]);

/**
 * The Home reminder to show: "start" | "review" | "pregnancy" | null. The API
 * does not check gender for the pregnancy reminder, so it is shown to women only.
 */
export function reminderToShow(profile, gender) {
  const reminder = profile?.reminder;
  if (!REMINDERS.has(reminder)) return null;
  if (reminder === "pregnancy" && gender !== "female") return null;
  return reminder;
}

/** Saved steps, 0 to 9. */
export function stepsDone(profile) {
  const n = Number(profile?.completed_sections);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(STEPS.length, Math.round(n)));
}

/** "under13" | "under18" | null from the body step's birth year. */
export function profileAgeNote(profile, now = new Date()) {
  return ageNote(profile?.sections?.body?.birth_year, now);
}

/** True when the profile marks this organ (organs-table name) as removed. */
export function isRemovedName(profile, name) {
  const list = profile?.removed_organs;
  return Array.isArray(list) && list.includes(name);
}

/**
 * Counts for Home's summary and filter. Removed organs ({removed: true}) are
 * left out of good / moderate / attention; `all` is every tile shown under All.
 */
export function organCounts(tiles) {
  const count = (key) => tiles.filter((o) => !o.removed && o.statusKey === key).length;
  return { good: count("good"), moderate: count("moderate"), attention: count("attention"), all: tiles.length };
}

/** Tiles for a status filter. Removed organs have no status, so only "all" shows them. */
export function visibleOrgans(tiles, filter) {
  if (filter === "all") return tiles;
  return tiles.filter((o) => !o.removed && o.statusKey === filter);
}
