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
  return card?.type === "number" && Boolean(card?.number?.rows) && !card?.number?.pair;
}

export function isPairNumberCard(card) {
  return card?.type === "number" && Boolean(card?.number?.pair);
}

export function isMoodCard(card) {
  return Array.isArray(card?.items) && card.items.length > 0;
}

export function setMoodItem(entry, itemNo, optionNo) {
  return { items: { ...(entry?.items ?? {}), [itemNo]: optionNo } };
}

export function validateMoodEntry(card, entry) {
  const items = card?.items ?? [];
  if (items.length === 0) return { ok: false, items: [] };
  const picked = entry?.items ?? {};
  const byNo = new Map((card?.options ?? []).map((o) => [o.option_no, o]));
  const out = [];
  for (const item of items) {
    const optNo = picked[item.item_no] ?? picked[String(item.item_no)];
    const opt = byNo.get(Number(optNo));
    if (!opt) return { ok: false, items: [] };
    out.push({ item_no: item.item_no, option_id: opt.id });
  }
  return { ok: true, items: out };
}

/** A typed number: digits with an optional decimal point, inside the card's range. */
export function validateNumber(card, raw, bounds = null) {
  if (typeof raw !== "string" && typeof raw !== "number") return { ok: false };
  const text = String(raw).trim().replace(/[၀-၉]/g, (d) => String(d.charCodeAt(0) - 0x1040));
  if (!/^\d+(\.\d+)?$/.test(text)) return { ok: false };
  const value = Number(text);
  const { min = 0, max = Infinity, step = 0 } = bounds ?? card.number ?? {};
  if (!Number.isFinite(value) || value < min || value > max) return { ok: false };
  if (step > 0 && Math.abs(value / step - Math.round(value / step)) > 1e-9) return { ok: false };
  return { ok: true, value: text };
}

export function defaultUnitFor(card) {
  return card?.number?.default_unit ?? card?.number?.unit ?? "";
}

export function unitSpecFor(card, unitName) {
  const num = card?.number ?? {};
  if (!unitName || unitName === num.unit) return { ...num, factor: 1 };
  const alt = (num.alt_units ?? []).find((u) => u.unit === unitName);
  return alt ?? { ...num, factor: 1 };
}

function roundToStep(num, step) {
  if (!step || step <= 0) return String(Math.round(num * 100) / 100);
  const rounded = Math.round(num / step) * step;
  const decimals = (String(step).split(".")[1] || "").length;
  return decimals > 0 ? String(Number(rounded.toFixed(decimals))) : String(Math.round(rounded));
}

export function convertUnitValue(card, raw, fromUnit, toUnit) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return "";
  const fromSpec = unitSpecFor(card, fromUnit);
  const check = validateNumber(card, raw, fromSpec);
  if (!check.ok) return String(raw);
  if (fromUnit === toUnit) return check.value;
  const toSpec = unitSpecFor(card, toUnit);
  const canonical = Number(check.value) * (fromSpec.factor ?? 1);
  const converted = canonical / (toSpec.factor ?? 1);
  return roundToStep(converted, toSpec.step ?? card?.number?.step ?? 0);
}

export function validateUnitEntry(card, entry) {
  const canonicalUnit = card?.number?.unit ?? "";
  const activeUnit = entry?.unit ?? (entry?.value !== undefined ? canonicalUnit : defaultUnitFor(card));
  const raw = entry?.raw ?? entry?.value ?? "";
  const activeSpec = unitSpecFor(card, activeUnit);
  const check = validateNumber(card, raw, activeSpec);
  if (!check.ok) return { ok: false, unit: activeUnit };
  let canonicalValue = check.value;
  if (activeUnit && activeUnit !== canonicalUnit) {
    const canonicalNum = Number(check.value) * (activeSpec.factor ?? 1);
    const clamped = Math.min(card.number?.max ?? Infinity, Math.max(card.number?.min ?? 0, canonicalNum));
    canonicalValue = roundToStep(clamped, card.number?.step ?? 0);
  }
  return { ok: true, value: check.value, canonicalValue, unit: activeUnit };
}

export function optionBoundFor(card, optionNo) {
  const perOption = card?.number?.per_option ?? {};
  return perOption[`opt_${optionNo}`] ?? perOption[String(optionNo)] ?? perOption[optionNo] ?? card?.number;
}

export function validatePairCounts(card, entry) {
  const rawMap = entry?.rowValues ?? {};
  const optionsByNo = new Map((card?.options ?? []).map((o) => [o.option_no, o]));
  const parsedByNo = {};
  const badOptionIds = [];
  const pairErrors = {};

  for (const [no, opt] of optionsByNo.entries()) {
    const bounds = optionBoundFor(card, no);
    const raw = rawMap[opt.id];
    const isEmpty = raw === undefined || raw === null || String(raw).trim() === "";
    if (isEmpty) {
      if (!bounds?.optional) badOptionIds.push(opt.id);
      continue;
    }
    const check = validateNumber(card, raw, bounds);
    if (!check.ok) badOptionIds.push(opt.id);
    else parsedByNo[no] = { option: opt, value: check.value };
  }

  if (parsedByNo[1] && parsedByNo[2] && Number(parsedByNo[2].value) >= Number(parsedByNo[1].value)) {
    pairErrors.r1 = true;
    badOptionIds.push(parsedByNo[1].option.id, parsedByNo[2].option.id);
  }
  const has3 = optionsByNo.has(3) && rawMap[optionsByNo.get(3).id] !== undefined && String(rawMap[optionsByNo.get(3).id]).trim() !== "";
  const has4 = optionsByNo.has(4) && rawMap[optionsByNo.get(4).id] !== undefined && String(rawMap[optionsByNo.get(4).id]).trim() !== "";
  if (has3 !== has4) {
    pairErrors.r2 = true;
    if (optionsByNo.has(3)) badOptionIds.push(optionsByNo.get(3).id);
    if (optionsByNo.has(4)) badOptionIds.push(optionsByNo.get(4).id);
  } else if (parsedByNo[3] && parsedByNo[4] && Number(parsedByNo[4].value) >= Number(parsedByNo[3].value)) {
    pairErrors.r2 = true;
    badOptionIds.push(parsedByNo[3].option.id, parsedByNo[4].option.id);
  }

  const rows = [1, 2, 3, 4].filter((no) => parsedByNo[no]).map((no) => ({ option_id: parsedByNo[no].option.id, value: parsedByNo[no].value }));
  return badOptionIds.length === 0 && !pairErrors.r1 && !pairErrors.r2
    ? { ok: true, rows }
    : { ok: false, badOptionIds: [...new Set(badOptionIds)], pairErrors };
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
  if (isMoodCard(card)) return Boolean(entry?.unknown) || validateMoodEntry(card, entry).ok;
  if (isPairNumberCard(card)) return Boolean(entry?.unknown) || validatePairCounts(card, entry).ok;
  if (isMultiRowNumber(card)) return Boolean(entry?.unknown) || validateRowCounts(card, entry).ok;
  if (!entry) return false;
  if (entry.unknown) return true;
  if (card.type === "number") return validateUnitEntry(card, entry).ok;
  return Array.isArray(entry.optionNos) && entry.optionNos.length > 0;
}

export function isFollowUpTriggered(followUpCard, parentCard, parentEntry, allCards = [], entries = {}, context = {}) {
  const trigger = followUpCard?.triggered_by;
  if (!trigger || !parentCard || !parentEntry || parentEntry.unknown || parentEntry.skipped) return false;
  if (Array.isArray(trigger.options)) {
    return Array.isArray(parentEntry.optionNos) && trigger.options.some((n) => parentEntry.optionNos.includes(n));
  }
  if (typeof trigger.min_value === "number") {
    const check = validateUnitEntry(parentCard, parentEntry);
    return check.ok && Number(check.canonicalValue) >= trigger.min_value;
  }
  if (trigger.condition === "heart_failure_gain") {
    if (!context?.heart_failure || typeof context?.previous_weight_kg !== "number") return false;
    const check = validateUnitEntry(parentCard, parentEntry);
    return check.ok && Number(check.canonicalValue) > context.previous_weight_kg;
  }
  if (trigger.any_row_min || trigger.any_row_lt) {
    if (trigger.or_profile && context?.[trigger.or_profile]) return true;
    const pairCheck = validatePairCounts(parentCard, parentEntry);
    if (!pairCheck.ok) return false;
    const byNo = new Map();
    for (const row of pairCheck.rows) {
      const opt = parentCard.options.find((o) => o.id === row.option_id);
      if (opt) byNo.set(opt.option_no, Number(row.value));
    }
    if (trigger.any_row_min) {
      return Object.entries(trigger.any_row_min).some(([key, minVal]) => {
        const no = Number(String(key).replace(/^opt_/, ""));
        return byNo.has(no) && byNo.get(no) >= Number(minVal);
      });
    }
    if (trigger.any_row_lt) {
      return Object.entries(trigger.any_row_lt).some(([key, maxVal]) => {
        const no = Number(String(key).replace(/^opt_/, ""));
        return byNo.has(no) && byNo.get(no) < Number(maxVal);
      });
    }
  }
  if (trigger.sugar_above_target_ref) {
    const sugarCheck = validateUnitEntry(parentCard, parentEntry);
    if (!sugarCheck.ok) return false;
    const timingCard = allCards.find((c) => c.code === trigger.sugar_above_target_ref);
    const timingNo = timingCard ? entries?.[timingCard.id]?.optionNos?.[0] : null;
    const mgDl = Number(sugarCheck.canonicalValue);
    return timingNo === 1 ? mgDl > 130 : mgDl >= 180;
  }
  return false;
}

/** Expands triggered conditional follow-up cards immediately after their parents (supports chains). */
export function activeCardsWithFollowUps(baseCards, followUpCards, entries, context = {}) {
  let active = [...(baseCards ?? [])];
  const remaining = [...(followUpCards ?? [])];
  let progress = true;
  while (progress && remaining.length > 0) {
    progress = false;
    const next = [];
    for (const card of active) {
      next.push(card);
      for (let i = 0; i < remaining.length; i++) {
        const followUp = remaining[i];
        const trigger = followUp?.triggered_by;
        if (!trigger) continue;
        const directParent = trigger.code === card.code;
        const standingFallback =
          trigger.or_profile === "bp_standing_risk" &&
          context?.bp_standing_risk &&
          card.code === "TREND-BP-01A" &&
          Array.isArray(entries?.[card.id]?.optionNos) &&
          [3, 4].some((n) => entries[card.id].optionNos.includes(n));
        const cardEntry = entries?.[card.id];
        const pregnantParent = Boolean(
          context?.pregnant &&
            trigger.or_pregnant_parent?.code === card.code &&
            !cardEntry?.unknown &&
            !cardEntry?.skipped &&
            Array.isArray(cardEntry?.optionNos) &&
            Array.isArray(trigger.or_pregnant_parent?.options) &&
            trigger.or_pregnant_parent.options.some((n) => cardEntry.optionNos.includes(n)),
        );
        if (!directParent && !standingFallback && !pregnantParent) continue;
        const triggered = standingFallback || pregnantParent || isFollowUpTriggered(followUp, card, cardEntry, active, entries, context);
        if (triggered) {
          next.push(followUp);
          remaining.splice(i, 1);
          i--;
          progress = true;
        }
      }
    }
    active = next;
  }
  return active;
}

/** Warning-sign follow-up drills triggered directly (or in A->B chains) from the sweep selections. */
export function sweepFollowUpCards(sweep, followUpCards, entries, context = {}) {
  return sweep ? activeCardsWithFollowUps([sweep], followUpCards, entries, context).slice(1) : [];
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
    } else if (isMoodCard(card)) {
      answers.push({ question_id: card.id, items: validateMoodEntry(card, entry).items });
    } else if (isPairNumberCard(card)) {
      answers.push({ question_id: card.id, rows: validatePairCounts(card, entry).rows });
    } else if (isMultiRowNumber(card)) {
      answers.push({ question_id: card.id, rows: validateRowCounts(card, entry).rows });
    } else if (card.type === "number") {
      answers.push({ question_id: card.id, value: validateUnitEntry(card, entry).canonicalValue });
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

const EXPLICIT_UNKNOWN_EN = new Set([
  "not sure",
  "i'm not sure",
  "i am not sure",
  "i don't know",
  "i don't remember",
]);
const EXPLICIT_UNKNOWN_MM = new Set(["မသေချာပါ", "မသိပါ", "မမှတ်မိပါ"]);

/**
 * Whether a non-multiple card already includes a standalone "I don't know" /
 * "Not sure" / "I don't remember" choice so a second bottom button would be redundant.
 */
export function hasExplicitUnknownOption(card) {
  if (!card || card.type === "multiple" || card.type === "number" || !Array.isArray(card.options)) {
    return false;
  }
  return card.options.some((opt) => {
    const en = String(opt?.text_en ?? opt?.english ?? "").trim().toLowerCase();
    const mm = String(opt?.text_mm ?? opt?.burmese ?? "").trim();
    return EXPLICIT_UNKNOWN_EN.has(en) || EXPLICIT_UNKNOWN_MM.has(mm);
  });
}

/** Saved drafts of other days (or users): sensitive answers must not stay on the device. */
export function staleDraftKeys(allKeys, currentKey) {
  return allKeys.filter((k) => k.startsWith(DRAFT_PREFIX) && k !== currentKey);
}
