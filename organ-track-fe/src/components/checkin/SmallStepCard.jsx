import { useCallback, useEffect, useState } from "react";
import { Check, CheckCircle2, Eye, Footprints, Loader2, PencilLine, RotateCcw, Sparkles, Undo2 } from "lucide-react";
import axios from "../../api/axios";
import { btnPrimary, btnSecondary } from "../landing/styles";
import usePrivacyMask, { useMaskRevealMap } from "./usePrivacyMask";
import {
  SMALL_STEP_MAX_LENGTH,
  buildCheckStepPayload,
  buildSetStepPayload,
  formatWeekStreak,
  isSensitiveSmallStep,
  normalizeSmallStepResponse,
  smallStepTitle,
} from "./smallStepLogic";
import { formatSmallStepDigits, smallStepText, ssTr } from "./smallStepText";

/**
 * "One Small Step Today" habit commitment loop.
 * Works inside CheckInResults / DailyCheckIn and compactly on Home.
 */
export default function SmallStepCard({ today, lang = "en", compact = false, maskOn: maskOnProp }) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const [storageMaskOn] = usePrivacyMask();
  const maskOn = maskOnProp ?? storageMaskOn;
  const [revealed, reveal] = useMaskRevealMap(maskOn);

  const [state, setState] = useState({ status: "loading", data: null });
  const [reloadKey, setReloadKey] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [customText, setCustomText] = useState("");
  const [busyAction, setBusyAction] = useState(null); // "check" | "save" | null
  const [errorMsg, setErrorMsg] = useState("");
  const [justChecked, setJustChecked] = useState(null); // "done" | "not_yesterday" | null

  useEffect(() => {
    if (!today) return undefined;
    let cancelled = false;
    axios
      .get("/small-step/today", { params: { today } })
      .then((res) => {
        if (!cancelled) {
          setState({ status: "ready", data: res.data });
          setErrorMsg("");
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [today, reloadKey]);

  const reload = useCallback(() => {
    setState({ status: "loading", data: null });
    setReloadKey((k) => k + 1);
  }, []);

  const parsed = normalizeSmallStepResponse(state.data);
  const { active, suggestions, needsCheck, todayStatus, weekDoneCount } = parsed;
  const activeKey = active ? `active-${active.id ?? "current"}` : "active";
  const activeHidden = Boolean(active && maskOn && isSensitiveSmallStep(active) && !revealed[activeKey]);
  const activeTitle = activeHidden ? ssTr(smallStepText.privateStepLabel, lang) : smallStepTitle(active, lang);
  const streakLabel = formatWeekStreak(weekDoneCount, lang);
  const effectiveStatus = justChecked === "clear" ? null : (justChecked ?? todayStatus);
  const showCheckActions = Boolean(active) && (justChecked === "clear" || needsCheck || !effectiveStatus);

  const handleCheck = async (status) => {
    if (busyAction) return;
    setBusyAction("check");
    setErrorMsg("");
    try {
      const payload = buildCheckStepPayload({ today, status });
      const res = await axios.post("/small-step/check", payload);
      setJustChecked(status === "clear" ? "clear" : status);
      if (res.data && typeof res.data === "object" && res.data.active) {
        setState((prev) => ({
          status: "ready",
          data: {
            ...(prev.data ?? {}),
            ...res.data,
            active: res.data.active,
            suggestions: res.data.suggestions ?? prev.data?.suggestions ?? [],
          },
        }));
      } else {
        setState((prev) => ({
          status: "ready",
          data: {
            ...(prev.data ?? {}),
            active: {
              ...(prev.data?.active ?? {}),
              ...(res.data?.active ?? {}),
              needs_check: status === "clear",
              checked_today: status !== "clear",
              today_status: status === "clear" ? null : status,
              streak_7d:
                res.data?.streak_7d ??
                res.data?.active?.streak_7d ??
                (status === "done" ? weekDoneCount + 1 : status === "clear" && effectiveStatus === "done" ? Math.max(0, weekDoneCount - 1) : weekDoneCount),
            },
          },
        }));
      }
    } catch {
      setErrorMsg(ssTr(smallStepText.saveError, lang));
    } finally {
      setBusyAction(null);
    }
  };

  const saveStep = async (payload) => {
    if (!payload || busyAction) return;
    setBusyAction("save");
    setErrorMsg("");
    try {
      const res = await axios.put("/small-step", payload);
      setJustChecked(null);
      setCustomText("");
      setPickerOpen(false);
      if (res.data && typeof res.data === "object" && res.data.active) {
        setState((prev) => ({
          status: "ready",
          data: {
            ...(prev.data ?? {}),
            ...res.data,
            active: res.data.active,
            suggestions: res.data.suggestions ?? prev.data?.suggestions ?? [],
          },
        }));
      } else {
        setState((prev) => ({
          status: "ready",
          data: {
            ...(prev.data ?? {}),
            active: res.data?.active ?? {
              id: res.data?.id ?? prev.data?.active?.id ?? "custom",
              habit_code: payload.habit_code ?? null,
              title_en: payload.title_en,
              title_mm: payload.title_mm ?? payload.title_en,
              needs_check: false,
              streak_7d: res.data?.streak_7d ?? 0,
            },
          },
        }));
      }
    } catch {
      setErrorMsg(ssTr(smallStepText.saveError, lang));
    } finally {
      setBusyAction(null);
    }
  };

  const handleCustomSubmit = (event) => {
    event.preventDefault();
    const payload = buildSetStepPayload({ today, customText });
    if (!payload) {
      setErrorMsg(ssTr(smallStepText.emptyCustomError, lang));
      return;
    }
    saveStep(payload);
  };

  if (state.status === "loading") {
    return (
      <section
        aria-label={ssTr(smallStepText.eyebrow, lang)}
        className={`rounded-3xl border border-line bg-white ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}
      >
        <div aria-hidden="true" className="h-24 animate-pulse rounded-2xl bg-[#F4F8F6] motion-reduce:animate-none" />
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section
        aria-label={ssTr(smallStepText.eyebrow, lang)}
        className={`rounded-3xl border border-line bg-white ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={`text-sm font-semibold text-body ${leading}`}>{ssTr(smallStepText.loadError, lang)}</p>
          <button
            type="button"
            onClick={reload}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-brand-50"
          >
            <RotateCcw size={17} aria-hidden="true" />
            {ssTr(smallStepText.retry, lang)}
          </button>
        </div>
      </section>
    );
  }

  const showPicker = pickerOpen || !active;

  return (
    <section
      aria-labelledby="small-step-title"
      className={`rounded-3xl border border-line bg-white ${compact ? "p-5" : "p-5 sm:p-6"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <Footprints size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-700">
              {ssTr(smallStepText.eyebrow, lang)}
            </p>
            <h2 id="small-step-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
              {active
                ? showCheckActions
                  ? ssTr(smallStepText.checkPrompt, lang)
                  : ssTr(smallStepText.currentLabel, lang)
                : ssTr(smallStepText.emptyTitle, lang)}
            </h2>
          </div>
        </div>

        {streakLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-sm font-bold text-brand-800">
            <Sparkles size={15} className="shrink-0 text-brand-700" aria-hidden="true" />
            {streakLabel}
          </span>
        )}
      </div>

      {active && (
        <div className="mt-4 rounded-2xl border border-brand-200/80 bg-[#FAFDFB] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={`min-w-0 break-words text-base font-bold text-ink sm:text-lg ${leading}`}>{activeTitle}</p>
            {activeHidden && (
              <button
                type="button"
                onClick={() => reveal(activeKey)}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
              >
                <Eye size={17} aria-hidden="true" />
                {ssTr(smallStepText.tapToSee, lang)}
              </button>
            )}
          </div>

          {showCheckActions && (
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => handleCheck("done")}
                className={`${btnPrimary} w-full sm:w-auto`}
              >
                {busyAction === "check" ? (
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Check size={18} aria-hidden="true" />
                )}
                {ssTr(smallStepText.yesDid, lang)}
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => handleCheck("not_today")}
                className={`${btnSecondary} w-full sm:w-auto`}
              >
                {ssTr(smallStepText.notToday, lang)}
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => {
                  setErrorMsg("");
                  setPickerOpen((open) => !open);
                }}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 font-semibold text-body transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-ink sm:w-auto"
              >
                <PencilLine size={18} aria-hidden="true" />
                {ssTr(pickerOpen ? smallStepText.cancel : smallStepText.changeStep, lang)}
              </button>
            </div>
          )}

          {!showCheckActions && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              {effectiveStatus === "done" && (
                <p className={`flex items-center gap-2 text-sm font-semibold text-brand-800 ${leading}`}>
                  <CheckCircle2 size={18} className="shrink-0 text-brand-700" aria-hidden="true" />
                  <span>{ssTr(smallStepText.donePraise, lang)}</span>
                </p>
              )}
              {effectiveStatus === "not_today" && (
                <p className={`text-sm font-medium text-body ${leading}`}>
                  {ssTr(smallStepText.notTodaySupport, lang)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleCheck("clear")}
                  className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-body transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-ink"
                >
                  {busyAction === "check" ? (
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Undo2 size={16} aria-hidden="true" />
                  )}
                  {ssTr(smallStepText.undoCheck, lang)}
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => {
                    setErrorMsg("");
                    setPickerOpen((open) => !open);
                  }}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50"
                >
                  <PencilLine size={17} aria-hidden="true" />
                  {ssTr(pickerOpen ? smallStepText.cancel : smallStepText.changeStep, lang)}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {!active && (
        <p className={`mt-2 text-sm text-body ${leading}`}>{ssTr(smallStepText.emptyHint, lang)}</p>
      )}

      {errorMsg && (
        <p role="alert" className={`mt-3 rounded-2xl border border-[#F3C4C4] bg-[#FDE8E8] px-4 py-3 text-sm font-semibold text-[#B91C1C] ${leading}`}>
          {errorMsg}
        </p>
      )}

      {showPicker && (
        <div className="mt-4 space-y-4 border-t border-line pt-4">
          {suggestions.length > 0 && (
            <div>
              <p className={`text-sm font-bold text-muted ${leading}`}>
                {ssTr(smallStepText.suggestionsTitle, lang)}
              </p>
              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                {suggestions.map((item, idx) => {
                  const label = smallStepTitle(item, lang);
                  if (!label) return null;
                  const sugKey = `sug-${item.habit_code ?? item.code ?? idx}`;
                  const sugHidden = Boolean(maskOn && isSensitiveSmallStep(item) && !revealed[sugKey]);
                  if (sugHidden) {
                    return (
                      <button
                        key={item.habit_code ?? item.code ?? `${label}-${idx}`}
                        type="button"
                        onClick={() => reveal(sugKey)}
                        className={`inline-flex min-h-12 w-full items-center justify-start gap-2.5 rounded-2xl border border-dashed border-brand-300 bg-white px-4 py-2.5 text-left text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 sm:w-auto ${leading}`}
                      >
                        <Eye size={17} className="shrink-0" aria-hidden="true" />
                        <span>{ssTr(smallStepText.privateStepLabel, lang)} · {ssTr(smallStepText.tapToSee, lang)}</span>
                      </button>
                    );
                  }
                  return (
                    <button
                      key={item.habit_code ?? item.code ?? `${label}-${idx}`}
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => saveStep(buildSetStepPayload({ today, suggestion: item }))}
                      className={`inline-flex min-h-12 w-full items-center justify-start gap-2.5 rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:border-brand-400 hover:bg-brand-100 disabled:opacity-60 sm:w-auto ${leading}`}
                    >
                      <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600" />
                      <span className="min-w-0 break-words">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleCustomSubmit} className="space-y-2.5">
            <label htmlFor={`small-step-custom-${compact ? "home" : "checkin"}`} className={`block text-sm font-bold text-ink ${leading}`}>
              {ssTr(smallStepText.customLabel, lang)}
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <input
                id={`small-step-custom-${compact ? "home" : "checkin"}`}
                type="text"
                maxLength={SMALL_STEP_MAX_LENGTH}
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                placeholder={ssTr(smallStepText.customPlaceholder, lang)}
                className="min-h-12 w-full min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 py-2.5 text-base text-ink placeholder:text-muted focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
              />
              <button
                type="submit"
                disabled={busyAction !== null}
                className={`${btnPrimary} w-full shrink-0 sm:w-auto`}
              >
                {busyAction === "save" ? (
                  <>
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                    {ssTr(smallStepText.saving, lang)}
                  </>
                ) : (
                  ssTr(smallStepText.saveStep, lang)
                )}
              </button>
            </div>
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>{ssTr(smallStepText.charCount, lang, { n: formatSmallStepDigits(customText.length, lang) })}</span>
              {active && pickerOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setPickerOpen(false);
                    setErrorMsg("");
                  }}
                  className="min-h-12 px-2 font-semibold text-body hover:text-ink"
                >
                  {ssTr(smallStepText.cancel, lang)}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
