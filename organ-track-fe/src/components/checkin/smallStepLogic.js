// Pure helpers for "One Small Step Today" (no React, no network).
import { formatSmallStepDigits, smallStepText, ssTr } from "./smallStepText.js";

export const SMALL_STEP_MAX_LENGTH = 120;

/** Extract localized title from an active small step or suggestion item. */
export function smallStepTitle(step, lang) {
  if (!step || typeof step !== "object") return "";
  if (lang === "mm") {
    return (
      step.title_mm ||
      step.text_mm ||
      step.label_mm ||
      step.title_en ||
      step.text_en ||
      step.label_en ||
      step.custom_text ||
      step.title ||
      step.text ||
      ""
    );
  }
  return (
    step.title_en ||
    step.text_en ||
    step.label_en ||
    step.custom_text ||
    step.title ||
    step.text ||
    step.title_mm ||
    step.text_mm ||
    ""
  );
}

/** Format calm weekly streak badge text: "4 days this week" / "ဒီအပတ် ၄ ရက်". */
export function formatWeekStreak(count, lang) {
  const n = Number(count);
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n === 1) return ssTr(smallStepText.streakOne, lang);
  return ssTr(smallStepText.streakMany, lang, {
    n: formatSmallStepDigits(Math.floor(n), lang),
  });
}

/** Read weekly done count across potential backend field names. */
export function getWeekDoneCount(active) {
  if (!active || typeof active !== "object") return 0;
  const raw =
    active.streak_7d ??
    active.week_done_count ??
    active.done_this_week ??
    active.week_count ??
    active.days_this_week ??
    active.streak ??
    0;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/** Normalize GET /api/small-step/today response safely. */
export function normalizeSmallStepResponse(data) {
  const active = data && typeof data === "object" && data.active ? data.active : null;
  const suggestions = Array.isArray(data?.suggestions) ? data.suggestions : [];
  const todayStatus =
    active?.today_status ??
    active?.checked_status ??
    active?.status_today ??
    (active?.checked_today === true ? (active?.last_outcome ?? "done") : null);

  return {
    active,
    suggestions,
    needsCheck: Boolean(active?.needs_check),
    todayStatus,
    weekDoneCount: getWeekDoneCount(active),
  };
}

/** Build PUT /api/small-step payload from either a tapped suggestion or custom text. */
export function buildSetStepPayload({ today, suggestion, customText }) {
  if (suggestion && typeof suggestion === "object") {
    const titleEn = String(suggestion.title_en ?? suggestion.text_en ?? suggestion.title ?? "").trim();
    const titleMm = String(suggestion.title_mm ?? suggestion.text_mm ?? titleEn).trim();
    const habitCode = suggestion.habit_code ?? suggestion.code;
    const payload = {
      title_en: titleEn.slice(0, SMALL_STEP_MAX_LENGTH),
      title_mm: titleMm.slice(0, SMALL_STEP_MAX_LENGTH),
    };
    if (habitCode) payload.habit_code = habitCode;
    if (today) payload.today = today;
    return payload;
  }

  const trimmed = String(customText ?? "").trim().slice(0, SMALL_STEP_MAX_LENGTH);
  if (!trimmed) return null;
  const payload = {
    title_en: trimmed,
    title_mm: trimmed,
  };
  if (today) payload.today = today;
  return payload;
}

/** Build POST /api/small-step/check payload ("done" or "not_today"). */
export function buildCheckStepPayload({ today, status }) {
  const normalizedStatus = status === "done" ? "done" : "not_today";
  return today ? { date: today, status: normalizedStatus } : { status: normalizedStatus };
}
