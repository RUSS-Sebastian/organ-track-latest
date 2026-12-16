import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CircleCheck, ClipboardCheck, House, Info, LayoutGrid, Loader2, PencilLine, Send } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { checkInDateString, getDayResetHour } from "../utils/checkInClock";
import { LanguageToggle } from "../components/landing/LandingHeader";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { StatusCard } from "../components/questions/QuestionParts";
import { ChoiceCard, MoodCard, MoodSupportNote, MultiNumberCard, NumberCard, PairNumberCard, PregnancyNotice, SignFollowUps, SweepFlow } from "../components/checkin/CheckInCards";
import WarningBanner from "../components/checkin/WarningBanner";
import usePrivacyMask from "../components/checkin/usePrivacyMask";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import SmallStepCard from "../components/checkin/SmallStepCard";
import CheckInResults from "../components/organ/CheckInResults";
import { oText } from "../components/organ/organText";
import { activeCardsWithFollowUps, buildPayload, followUpPayload, isAnswered, isMoodCard, isMultiRowNumber, isPairNumberCard, staleDraftKeys, sweepFollowUpCards, sweepResultNote, validateUnitEntry } from "../components/checkin/checkinLogic";
import { ciText, t } from "../components/checkin/checkinV3Text";

// Answers are kept on this device while the check-in is open. Storage can be
// blocked, so every access is guarded.
const draftKey = (userId, date) => `checkin-v3-draft-${userId}-${date}`;
function loadDraft(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}
function saveDraft(key, entries) {
  try {
    localStorage.setItem(key, JSON.stringify(entries));
  } catch {
    // ignore
  }
}
// Drafts of other days are removed on load: sensitive answers must not stay on the device.
function clearStaleDrafts(currentKey) {
  try {
    staleDraftKeys(Object.keys(localStorage), currentKey).forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}
function clearDraft(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

const handled = (card, entry) => isAnswered(card, entry) || Boolean(entry?.skipped);

/**
 * The v3 daily check-in (/questions/daily): an opener, the warning-signs list,
 * then today's due cards. Cards come from GET /check-in/today.
 */
export default function DailyCheckIn() {
  const { user } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const serverLang = user?.language_preference === "Bur" ? "mm" : "en";
  const [langOverride, setLangOverride] = useState(null); // { pref, lang } | null
  const lang = langOverride && langOverride.pref === user?.language_preference ? langOverride.lang : serverLang;
  const setLang = (nextLang) => setLangOverride({ pref: user?.language_preference, lang: nextLang });
  const [maskOn, setMaskOn] = usePrivacyMask();

  const [phase, setPhase] = useState("loading"); // loading | error | already | signs | step1 | sweep | cards | empty | done
  const [plan, setPlan] = useState(null);
  const [entries, setEntries] = useState({});
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [warnings, setWarnings] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [recheck, setRecheck] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editRequested, setEditRequested] = useState(() => Boolean(location.state?.edit));
  const [revised, setRevised] = useState(false);
  // Today's report: its note, and what today's answers touched (unknown after a reload).
  const [result, setResult] = useState(null);
  const sending = useRef(false);

  // Fixed when the page opens: a check-in started before the reset hour stays that day even if sent after.
  const [today] = useState(() => checkInDateString(new Date(), getDayResetHour(user?.id)));
  const key = draftKey(user?.id, today);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/check-in/today", { params: editRequested ? { today, edit: 1 } : { today } })
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        setPlan(data);
        clearStaleDrafts(key);
        if (data.editing) {
          setEditing(true);
          setRecheck(false);
          setNotice(null);
          setResult({ reportId: data.health_report_id });
          setEntries(data.saved_entries ?? {});
          setIndex(0);
          setPhase((data.questions ?? []).length > 0 ? "cards" : "sweep");
        } else {
          setEditing(false);
          if (data.already_submitted) setResult({ reportId: data.health_report_id });
          setEntries(loadDraft(key));
          setPhase(data.already_submitted ? "already" : (data.follow_ups ?? []).length > 0 ? "signs" : data.sweep_due ? "sweep" : "step1");
        }
      })
      .catch(() => {
        if (!cancelled) setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [today, key, reloadKey, editRequested]);

  // The result opens at the top: a warning must be the first thing seen.
  useEffect(() => {
    if (phase === "done") window.scrollTo(0, 0);
  }, [phase]);

  const change = useCallback(
    (card, entry) =>
      setEntries((prev) => {
        const next = { ...prev };
        if (entry === undefined) delete next[card.id];
        else next[card.id] = entry;
        if (!editing) saveDraft(key, next);
        return next;
      }),
    [key, editing],
  );

  const startEdit = () => {
    setNotice(null);
    setRecheck(false);
    setRevised(false);
    setPhase("loading");
    setEditRequested(true);
    setReloadKey((k) => k + 1);
  };

  const context = plan?.context ?? {};
  const sweep = plan?.sweep;
  const sweepDrills = sweepFollowUpCards(sweep, plan?.follow_up_cards ?? [], entries, context);
  const dailyCards = recheck ? [] : activeCardsWithFollowUps(plan?.questions ?? [], plan?.follow_up_cards ?? [], entries, context);
  const cards = [...sweepDrills, ...dailyCards.filter((c) => !sweepDrills.some((d) => d.id === c.id))];
  const safeIndex = Math.min(index, Math.max(0, cards.length - 1));
  const card = cards[safeIndex];

  const startCards = () => {
    setIndex(0);
    setNotice(null);
    // No cards due but the user answered about an open sign: go on to the warning signs list, so the answers are sent with it.
    if (cards.length === 0 && followUpPayload(entries).length > 0) setPhase("sweep");
    else setPhase(cards.length > 0 ? "cards" : "empty");
  };
  const afterSweep = () => (cards.length > 0 ? startCards() : recheck ? checkOnly() : submit());
  const afterStep1 = (feelsOff) => {
    if (feelsOff || plan.sweep_due) setPhase("sweep");
    else startCards();
  };

  const next = () => {
    if (!handled(card, entries[card.id])) {
      const entry = entries[card.id];
      const hasInput = Boolean(entry?.raw || entry?.value || Object.values(entry?.rowValues ?? {}).some((v) => String(v ?? "").trim() !== ""));
      setNotice(card.type === "number" && hasInput ? "bad" : "need");
      return;
    }
    setNotice(null);
    if (safeIndex < cards.length - 1) setIndex(safeIndex + 1);
    else if (recheck) checkOnly();
    else submit();
  };

  // After today's report exists: evaluate the warning signs again without saving anything.
  const checkOnly = async () => {
    if (sending.current) return;
    const payload = buildPayload([sweep, ...sweepDrills], entries, "UTC");
    if (payload.answers.length === 0) {
      setNotice("nothing");
      return;
    }
    sending.current = true;
    setSubmitting(true);
    try {
      const response = await axios.post("/check-in/warnings", { answers: payload.answers });
      setWarnings(response.data.warnings ?? []);
      setPhase("done");
    } catch {
      setNotice("error");
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  };

  const submit = async () => {
    if (sending.current) return;
    const payload = buildPayload([sweep, ...cards], entries, Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (payload.answers.length === 0) {
      setNotice("nothing");
      return;
    }
    sending.current = true;
    setSubmitting(true);
    try {
      // `today` is the date this check-in was opened, so a late send still files under that day.
      const response = editing
        ? await axios.put("/submit-daily", { ...payload, today })
        : await axios.post("/submit-daily", { ...payload, today });
      setResult({ reportId: response.data.health_report_id, effects: response.data.today_effects ?? [] });
      clearDraft(key);
      setWarnings(response.data.warnings ?? []);
      setRevised(Boolean(response.data.revised || editing));
      setEditing(false);
      setPhase("done");
    } catch (err) {
      if (err.response?.status === 409) {
        setResult({ reportId: err.response.data?.health_report_id });
        clearDraft(key);
        setPhase("already");
      } else if (err.response?.status === 422) {
        setNotice("bad");
      } else {
        setNotice("error");
      }
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  };

  const pregnancyCard = cards.find((c) => c.code === "GATE-PREG-01");
  const pregnancyEntry = pregnancyCard ? entries[pregnancyCard.id] : undefined;
  const pregnant = pregnancyEntry?.optionNos ? pregnancyEntry.optionNos.includes(1) : Boolean(plan?.pregnant);
  const weeksCard = cards.find((c) => c.code === "GATE-PREG-01B");
  const weeksEntry = weeksCard ? entries[weeksCard.id] : undefined;
  const weeksCheck = weeksCard && weeksEntry && !weeksEntry.unknown ? validateUnitEntry(weeksCard, weeksEntry) : null;
  const pregnancyWeeks = weeksCard && weeksEntry
    ? weeksEntry.unknown
      ? null
      : weeksCheck?.ok
        ? Number(weeksCheck.canonicalValue)
        : (plan?.context?.pregnancy_weeks ?? null)
    : (plan?.context?.pregnancy_weeks ?? null);
  const hadMoodCard = cards.some(isMoodCard);

  const goHome = (
    <button type="button" onClick={() => navigate("/")} className={btnPrimary}>
      <House size={20} aria-hidden="true" />
      {t(ciText.goHome, lang)}
    </button>
  );

  const noticeText = {
    need: ciText.needAnswer,
    nothing: ciText.nothingToSend,
    bad: ciText.badAnswer,
    error: ciText.sendError,
  }[notice];

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[720px] font-display">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink hover:bg-brand-50">
          <ArrowLeft size={20} aria-hidden="true" />
          {t(ciText.back, lang)}
        </button>
        <LanguageToggle lang={lang} setLang={setLang} label={t(ciText.language, lang)} />
      </div>

      <div className="mt-6 flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-line bg-white shadow-sm">
          <ClipboardCheck size={30} className="text-brand-700" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">{t(ciText.eyebrow, lang)}</p>
          <h1 className="text-[1.7rem] font-extrabold leading-tight text-ink">{t(ciText.title, lang)}</h1>
        </div>
      </div>

      <div className="mt-4">
        <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} showHelp showActiveHint />
      </div>

      <div className="mt-8">
        {phase === "loading" && (
          <p role="status" className="flex items-center gap-2 text-lg text-body">
            <Loader2 className="animate-spin" size={22} aria-hidden="true" />
            {t(ciText.loading, lang)}
          </p>
        )}

        {phase === "error" && (
          <StatusCard icon={Info} tone="info" title={t(ciText.loadError, lang)} text="">
            <button type="button" className={btnPrimary} onClick={() => { setPhase("loading"); setReloadKey((k) => k + 1); }}>
              {t(ciText.retry, lang)}
            </button>
          </StatusCard>
        )}

        {phase === "already" && (
          <>
            <StatusCard icon={Info} tone="info" title={t(ciText.alreadyTitle, lang)} text={t(ciText.alreadyText, lang)}>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className={btnPrimary} onClick={() => { setRecheck(true); setNotice(null); setPhase("sweep"); }}>
                  {t(ciText.checkSigns, lang)}
                </button>
                <button type="button" className={btnSecondary} onClick={startEdit}>
                  <PencilLine size={20} aria-hidden="true" />
                  {t(ciText.editAnswers, lang)}
                </button>
                {goHome}
              </div>
            </StatusCard>
            {pregnant && <PregnancyNotice lang={lang} showSideSleepTip={pregnant && pregnancyWeeks === null} maskOn={maskOn} />}
            {result?.reportId ? (
              <div className="mt-5">
                <CheckInResults reportId={result.reportId} lang={lang} maskOn={maskOn} today={today} />
              </div>
            ) : (
              <div className="mt-5">
                <SmallStepCard today={today} lang={lang} maskOn={maskOn} />
              </div>
            )}
          </>
        )}

        {editing && (phase === "cards" || phase === "sweep" || phase === "step1") && (
          <div className="mb-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-sm font-semibold text-brand-800">
              <PencilLine size={16} aria-hidden="true" />
              {t(ciText.editingBadge, lang)}
            </span>
          </div>
        )}

        {phase === "signs" && (
          <div className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8">
            <SignFollowUps
              signs={plan.follow_ups}
              entries={entries}
              onChange={(sign, entry) => change({ id: `sign-${sign.id}` }, entry)}
              onDone={() => setPhase(plan.sweep_due ? "sweep" : "step1")}
              lang={lang}
              maskOn={maskOn}
            />
          </div>
        )}

        {phase === "step1" && (
          <section className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-2xl font-extrabold text-ink">{t(ciText.step1Title, lang)}</h2>
            <p className="mt-2 text-base text-body">{t(ciText.step1Hint, lang)}</p>
            <div className="mt-6 flex flex-col gap-3">
              <button type="button" className={btnSecondary} onClick={() => afterStep1(false)}>
                {t(ciText.step1Calm, lang)}
              </button>
              <button type="button" className={btnSecondary} onClick={() => afterStep1(true)}>
                {t(ciText.step1Off, lang)}
              </button>
              {(plan.follow_ups ?? []).length > 0 && (
                <button type="button" className={btnSecondary} onClick={() => setPhase("signs")}>
                  {t(ciText.back, lang)}
                </button>
              )}
            </div>
          </section>
        )}

        {phase === "sweep" && (
          <div className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8">
            <SweepFlow
              card={sweep}
              entry={entries[sweep.id]}
              onChange={(entry) => change(sweep, entry)}
              onDone={afterSweep}
              onBack={
                recheck
                  ? () => setPhase("already")
                  : plan.sweep_due
                    ? (plan.follow_ups ?? []).length > 0
                      ? () => setPhase("signs")
                      : undefined
                    : () => setPhase("step1")
              }
              lang={lang}
              maskOn={maskOn}
              busy={submitting}
              weeklyDue={!recheck && Boolean(plan.sweep_due)}
              hasMoreCards={cards.length > 0}
            />
            {notice && !submitting && <p role="alert" className="mt-4 font-semibold text-red-700">{t(noticeText, lang)}</p>}
          </div>
        )}

        {phase === "empty" && (
          <StatusCard icon={Info} tone="info" title={t(ciText.emptyTitle, lang)} text={t(ciText.emptyText, lang)}>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" className={btnPrimary} onClick={() => setPhase("sweep")}>
                {t(ciText.checkSigns, lang)}
              </button>
              {goHome}
            </div>
          </StatusCard>
        )}

        {phase === "cards" && card && (
          <section aria-label={t(ciText.title, lang)}>
            <p className="text-base font-semibold text-brand-700">{t(ciText.questionOf, lang, { n: safeIndex + 1, total: cards.length })}</p>
            <div className="mt-3 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8">
              {isMoodCard(card) ? (
                <MoodCard key={card.id} card={card} entry={entries[card.id]} onChange={(e) => change(card, e)} lang={lang} maskOn={maskOn} />
              ) : isPairNumberCard(card) ? (
                <PairNumberCard key={card.id} card={card} entry={entries[card.id]} onChange={(e) => change(card, e)} lang={lang} maskOn={maskOn} />
              ) : isMultiRowNumber(card) ? (
                <MultiNumberCard key={card.id} card={card} entry={entries[card.id]} onChange={(e) => change(card, e)} lang={lang} maskOn={maskOn} />
              ) : card.type === "number" ? (
                <NumberCard key={card.id} card={card} entry={entries[card.id]} onChange={(e) => change(card, e)} lang={lang} maskOn={maskOn} />
              ) : (
                <ChoiceCard key={card.id} card={card} entry={entries[card.id]} onChange={(e) => change(card, e)} lang={lang} maskOn={maskOn} />
              )}
            </div>
            {noticeText && <p role="alert" className="mt-4 font-semibold text-red-700">{t(noticeText, lang)}</p>}
            <div className="mt-6 flex flex-wrap justify-between gap-3">
              <button type="button" className={btnSecondary} onClick={() => (safeIndex === 0 ? (setNotice(null), setPhase(recheck || plan?.sweep_due || sweepDrills.length > 0 ? "sweep" : "step1")) : (setNotice(null), setIndex(safeIndex - 1)))}>
                {t(ciText.back, lang)}
              </button>
              <button type="button" className={btnPrimary} onClick={next} disabled={submitting}>
                {safeIndex === cards.length - 1 ? (
                  <>
                    <Send size={20} aria-hidden="true" />
                    {submitting ? t(ciText.sending, lang) : t(ciText.submit, lang)}
                  </>
                ) : (
                  t(ciText.next, lang)
                )}
              </button>
            </div>
          </section>
        )}

        {phase === "done" && (
          <div className="space-y-5">
            <WarningBanner warnings={warnings} lang={lang} maskOn={maskOn} />
            {warnings.length === 0 && sweepResultNote(sweep, entries[sweep.id]) && (
              <p className="rounded-2xl border border-line bg-white p-4 text-base leading-relaxed text-body">
                {t(sweepResultNote(sweep, entries[sweep.id]) === "none" ? ciText.warnNone : ciText.warnUnsure, lang)}
              </p>
            )}
            {pregnant && <PregnancyNotice lang={lang} showSideSleepTip={pregnant && pregnancyWeeks === null} maskOn={maskOn} />}
            {!recheck && hadMoodCard && !maskOn && <MoodSupportNote lang={lang} />}
            {!recheck && result?.reportId && <CheckInResults reportId={result.reportId} effects={result.effects} lang={lang} maskOn={maskOn} today={today} />}
            {!recheck && !result?.reportId && <SmallStepCard today={today} lang={lang} maskOn={maskOn} />}
            <StatusCard icon={CircleCheck} title={t(recheck ? ciText.recheckTitle : revised ? ciText.revisedTitle : ciText.doneTitle, lang)} text={t(recheck ? ciText.recheckText : ciText.doneText, lang)}>
              {recheck ? (
                goHome
              ) : (
                <button type="button" onClick={() => navigate("/")} className={btnPrimary}>
                  <LayoutGrid size={20} aria-hidden="true" />
                  {oText.seeOrgans[lang]}
                </button>
              )}
            </StatusCard>
          </div>
        )}
      </div>
    </div>
  );
}
