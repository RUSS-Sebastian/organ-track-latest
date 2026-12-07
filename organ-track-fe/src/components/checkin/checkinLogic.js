// Pure helpers for the daily check-in page: no React, no network.
// An "entry" is what the user did on one card:
//   { optionNos: number[] }  ticked options (by the bank's option number)
//   { value: string }        a number answer
//   { unknown: true }        "Not sure"

export const LEVEL_ORDER = ["emergency_now", "urgent_today", "within_2_days", "within_2_weeks", "see_soon", "watch"];

const MASKED_TITLE = { en: "General wellness question", mm: "ယေဘုယျ ကျန်းမာရေး မေးခွန်း" };
const MASKED_LABEL = { en: "Needs attention, tap to read", mm: "အာရုံစိုက်ရန် လိုသည်၊ ဖတ်ရန် နှိပ်ပါ" };

export function pickText(item, lang) {
  const mm = item?.text_mm;
  return lang === "mm" && typeof mm === "string" && mm.trim() !== "" ? mm : (item?.text_en ?? "");
}

/** The option numbers after a tick. An exclusive option ("None of these") clears the others, and any other tick clears it. */
export function toggleOption(card, current, optionNo) {
  const exclusive = card.exclusive ?? [];
  const list = Array.isArray(current) ? current : [];
  if (exclusive.includes(optionNo)) return list.includes(optionNo) ? [] : [optionNo];
  const withoutExclusive = list.filter((n) => !exclusive.includes(n));
  return withoutExclusive.includes(optionNo) ? withoutExclusive.filter((n) => n !== optionNo) : [...withoutExclusive, optionNo];
}

export function isMultiRowNumber(card) {
  return card?.type === "number" && Boolean(card?.number?.rows);
}

/** A typed number: digits with an optional decimal point, inside the card's range. */
export function validateNumber(card, raw) {
  if (typeof raw !== "string" && typeof raw !== "number") return { ok: false };
  const text = String(raw).trim().replace(/[၀-၉]/g, (d) => String(d.charCodeAt(0) - 0x1040));
  if (!/^\d+(\.\d+)?$/.test(text)) return { ok: false };
  const value = Number(text);
  const { min = 0, max = Infinity, step = 0 } = card.number ?? {};
  if (!Number.isFinite(value) || value < min || value > max) return { ok: false };
  if (step > 0 && Math.abs(value / step - Math.round(value / step)) > 1e-9) return { ok: false };
  return { ok: true, value: text };
}

export function rowValuesOf(card, entry) {
  const minText = String(card?.number?.min ?? 0);
  const out = {};
  for (const option of card?.options ?? []) {
    const raw = entry?.rowValues?.[option.id];
    out[option.id] = raw !== undefined ? String(raw) : minText;
  }
  return out;
}

export function setRowCount(card, entry, optionId, raw) {
  return { rowValues: { ...rowValuesOf(card, entry), [optionId]: String(raw) } };
}

export function stepRowCount(card, entry, optionId, delta) {
  const { min = 0, max = Infinity, step = 1 } = card.number ?? {};
  const current = rowValuesOf(card, entry)[optionId];
  const parsed = validateNumber(card, current);
  const base = parsed.ok ? Number(parsed.value) : min;
  const clamped = Math.min(max, Math.max(min, base + step * delta));
  return setRowCount(card, entry, optionId, String(clamped));
}

export function validateRowCounts(card, entry) {
  const values = rowValuesOf(card, entry);
  const rows = [];
  const badOptionIds = [];
  for (const option of card?.options ?? []) {
    const check = validateNumber(card, values[option.id]);
    if (!check.ok) badOptionIds.push(option.id);
    else rows.push({ option_id: option.id, value: check.value });
  }
  return badOptionIds.length === 0 ? { ok: true, rows } : { ok: false, badOptionIds };
}

/**
 * What "Not sure" does to a card's answer. On an empty card it turns "Not sure" on or off.
 * Once something is ticked it changes nothing: a ticked warning sign must never be lost.
 */
export function toggleNotSure(entry) {
  if (entry?.unknown) return undefined;
  if (Array.isArray(entry?.optionNos) && entry.optionNos.length > 0) return entry;
  return { unknown: true };
}

export function isAnswered(card, entry) {
  if (entry?.skipped) return false;
  if (isMultiRowNumber(card)) return Boolean(entry?.unknown) || validateRowCounts(card, entry).ok;
  if (!entry) return false;
  if (entry.unknown) return true;
  if (card.type === "number") return validateNumber(card, entry.value).ok;
  return Array.isArray(entry.optionNos) && entry.optionNos.length > 0;
}

export function isFollowUpTriggered(followUpCard, parentCard, parentEntry) {
  const trigger = followUpCard?.triggered_by;
  if (!trigger || !parentCard || !parentEntry || parentEntry.unknown || parentEntry.skipped) return false;
  if (Array.isArray(trigger.options)) {
    return Array.isArray(parentEntry.optionNos) && trigger.options.some((n) => parentEntry.optionNos.includes(n));
  }
  if (typeof trigger.min_value === "number") {
    const check = validateNumber(parentCard, parentEntry.value);
    return check.ok && Number(check.value) >= trigger.min_value;
  }
  return false;
}

/** Inserts triggered conditional follow-up cards immediately after their parent card. */
export function activeCardsWithFollowUps(baseCards, followUpCards, entries) {
  const byParent = new Map();
  for (const followUp of followUpCards ?? []) {
    const parentCode = followUp?.triggered_by?.code;
    if (!parentCode) continue;
    if (!byParent.has(parentCode)) byParent.set(parentCode, []);
    byParent.get(parentCode).push(followUp);
  }
  const active = [];
  for (const card of baseCards ?? []) {
    active.push(card);
    for (const followUp of byParent.get(card.code) ?? []) {
      if (isFollowUpTriggered(followUp, card, entries?.[card.id])) active.push(followUp);
    }
  }
  return active;
}

export const SIGN_ANSWERS = ["still_there", "went_away", "saw_doctor"];

/** Answers about open signs: entries keyed "sign-<id>" with a known answer. */
export function followUpPayload(entries) {
  return Object.keys(entries)
    .filter((key) => /^sign-\d+$/.test(key) && SIGN_ANSWERS.includes(entries[key]?.answer))
    .map((key) => ({ id: Number(key.slice(5)), answer: entries[key].answer }));
}

/** The body of POST /submit-daily. Cards without an answer are left out. */
export function buildPayload(cards, entries, timezone) {
  const answers = [];
  for (const card of cards) {
    const entry = entries[card.id];
    if (!isAnswered(card, entry)) continue;
    // Only "prefer not to answer" on the private panel is not an answer: the weekly list stays due.
    if ((card.private ?? []).length > 0 && sweepSummary(card, entry) === "skipped") continue;
    if (entry?.unknown) {
      answers.push({ question_id: card.id, status: "unknown" });
    } else if (isMultiRowNumber(card)) {
      answers.push({ question_id: card.id, rows: validateRowCounts(card, entry).rows });
    } else if (card.type === "number") {
      answers.push({ question_id: card.id, value: validateNumber(card, entry.value).value });
    } else {
      const ids = card.options.filter((o) => entry.optionNos.includes(o.option_no)).map((o) => o.id);
      answers.push({ question_id: card.id, option_ids: ids });
    }
  }
  const payload = { answers, timezone };
  const followUps = followUpPayload(entries);
  if (followUps.length > 0) payload.follow_ups = followUps;
  return payload;
}

/**
 * What the warning-signs answer says. Only an explicit "None of these" is "none":
 * "Not sure" and an empty or skipped answer are never read as an all-clear.
 */
export function sweepSummary(card, entry) {
  if (!entry) return "skipped";
  if (entry.unknown) return "unsure";
  const nos = entry.optionNos ?? [];
  const exclusive = card.exclusive ?? [];
  const privateSkip = (card.private ?? []).slice(-1)[0];
  if (nos.some((n) => exclusive.includes(n))) return "none";
  const real = nos.filter((n) => n !== privateSkip);
  return real.length > 0 ? "some" : "skipped";
}

/**
 * Which note the result screen adds when no warning came back: "none" (the user ticked
 * "None of these"), "unsure" ("Not sure"), or null (skipped, never shown, or signs ticked).
 */
export function sweepResultNote(card, entry) {
  const summary = sweepSummary(card, entry);
  return summary === "none" || summary === "unsure" ? summary : null;
}

/** A neutral heading for a sensitive card while the privacy mask is on, else null. */
export function maskedTitle(card, maskOn, lang) {
  return maskOn && card.sensitive ? MASKED_TITLE[lang] ?? MASKED_TITLE.en : null;
}

/** The mask never hides a warning or changes its level: it only adds a neutral label to tap through. */
export function maskWarning(warning, maskOn) {
  return {
    ...warning,
    masked: Boolean(maskOn),
    neutral_en: MASKED_LABEL.en,
    neutral_mm: MASKED_LABEL.mm,
  };
}

export function sortWarnings(list) {
  const rank = (w) => {
    const i = LEVEL_ORDER.indexOf(w.level);
    return i === -1 ? LEVEL_ORDER.length : i;
  };
  return [...list].sort((a, b) => rank(a) - rank(b));
}

/** The warning-signs options split for display: body-area groups, the private panel, and "None of these". */
export function groupOptions(card) {
  const privateNos = card.private ?? [];
  const exclusive = card.exclusive ?? [];
  const groups = [];
  const privateOptions = [];
  let noneOption = null;
  for (const option of card.options) {
    if (exclusive.includes(option.option_no)) {
      noneOption = option;
    } else if (privateNos.includes(option.option_no)) {
      privateOptions.push(option);
    } else {
      let group = groups.find((g) => g.area === option.area);
      if (!group) {
        group = { area: option.area, options: [] };
        groups.push(group);
      }
      group.options.push(option);
    }
  }
  return { groups, privateOptions, noneOption };
}

const DRAFT_PREFIX = "checkin-v3-draft-";

/** Saved drafts of other days (or users): sensitive answers must not stay on the device. */
export function staleDraftKeys(allKeys, currentKey) {
  return allKeys.filter((k) => k.startsWith(DRAFT_PREFIX) && k !== currentKey);
}
