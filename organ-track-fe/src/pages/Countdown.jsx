import { useEffect, useState, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  CircleCheckBig,
  ClipboardCheck,
  Footprints,
  HeartPulse,
  Lightbulb,
  ListChecks,
  Moon,
  PencilLine,
  RotateCcw,
  Save,
  ShieldAlert,
  Smile,
  Stethoscope,
  Utensils,
  WifiOff,
} from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { checkInDateString, formatResetHour, getDayResetHour, nextDayReset } from "../utils/checkInClock";
import { draftMatchesGender } from "../utils/draftStorage";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { formatNumber } from "../components/landing/content";
import { tr } from "../components/questions/questionsText";
import { cText } from "../components/checkin/checkinText";

const TOPICS = [
  ["sleep", Moon],
  ["food", Utensils],
  ["activity", Footprints],
  ["mood", Smile],
  ["signs", ShieldAlert],
  ["readings", Stethoscope],
];

/** Today's unfinished daily draft (v3 or legacy), or null. */
function readTodayDraft(userId, gender, todayDate, resetHour = 0) {
  if (!userId) return null;
  try {
    const v3Raw = localStorage.getItem(`checkin-v3-draft-${userId}-${todayDate}`);
    if (v3Raw) {
      const v3Parsed = JSON.parse(v3Raw);
      if (v3Parsed && typeof v3Parsed === "object" && !Array.isArray(v3Parsed)) {
        const answered = Object.keys(v3Parsed).length;
        if (answered > 0) return { answered, v3: true };
      }
    }
  } catch {
    // ignore invalid v3 draft
  }
  try {
    const parsed = JSON.parse(
      localStorage.getItem(`draft_daily_user_${userId}`) || "null",
    );
    if (!parsed?.answers) return null;
    if (checkInDateString(new Date(parsed.timestamp), resetHour) !== todayDate)
      return null;
    if (parsed.userId && parsed.userId !== userId) return null;
    // Saved for the other gender: those answers do not count towards today's questions.
    if (!draftMatchesGender(parsed, gender)) return null;
    const answered = Object.values(parsed.answers).filter((v) =>
      Array.isArray(v) ? v.length > 0 : v !== null && v !== undefined,
    ).length;
    return answered > 0 ? { answered } : null;
  } catch {
    return null;
  }
}

const pad = (n) => String(n).padStart(2, "0");

function subscribeResetHour(callback) {
  window.addEventListener("dayResetHourChanged", callback);
  return () => window.removeEventListener("dayResetHourChanged", callback);
}

/** Daily check-in start page: start/continue today's questions, or wait for the next day reset. */
export default function Countdown() {
  const navigate = useNavigate();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";
  const n = (value) => formatNumber(value, lang);

  const resetHour = useSyncExternalStore(
    subscribeResetHour,
    () => getDayResetHour(user?.id),
    () => 0,
  );

  // "loading" | "ready" (can answer) | "done" (answered today) | "error"
  const [status, setStatus] = useState("loading");
  const [total, setTotal] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [target, setTarget] = useState(() => nextDayReset(new Date(), resetHour));

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const onResetChange = () => {
      setStatus("loading");
      setReloadKey((k) => k + 1);
    };
    window.addEventListener("dayResetHourChanged", onResetChange);
    return () => window.removeEventListener("dayResetHourChanged", onResetChange);
  }, []);

  // Ask the server whether today's check-in is done. Runs on open, on
  // "Try again", on dayResetHourChanged, and at day reset (reloadKey changes).
  useEffect(() => {
    let cancelled = false;
    const today = checkInDateString(new Date(), resetHour);
    axios
      .get("/daily-check", { params: { today } })
      .then((response) => {
        if (cancelled) return;
        const current = new Date();
        setTotal(response.data.total_daily_questions ?? 0);
        setTarget(nextDayReset(current, resetHour));
        setNow(current);
        setStatus(response.data.answered_today ? "done" : "ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, resetHour]);

  const todayDate = checkInDateString(now, resetHour);
  const draft = readTodayDraft(user?.id, user?.gender, todayDate, resetHour);

  const reload = () => {
    setStatus("loading");
    setReloadKey((k) => k + 1);
  };

  // Countdown to local midnight; when it is reached, check again (a new day opens).
  useEffect(() => {
    if (status !== "done") return undefined;
    const timer = setInterval(() => {
      const current = new Date();
      setNow(current);
      if (current >= target) {
        clearInterval(timer);
        setStatus("loading");
        setReloadKey((k) => k + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, target]);

  const remainingMs = Math.max(0, target - now);
  const hours = Math.floor(remainingMs / 3_600_000);
  const minutes = Math.floor((remainingMs % 3_600_000) / 60_000);
  const seconds = Math.floor((remainingMs % 60_000) / 1000);
  const dayElapsed = Math.min(
    100,
    Math.max(0, 100 - (remainingMs / 86_400_000) * 100),
  );

  const title =
    status === "done"
      ? tr(cText.doneTitle, lang)
      : status === "ready"
        ? tr(cText.readyTitle, lang)
        : tr(cText.eyebrow, lang);
  const subtitle =
    status === "done"
      ? resetHour !== 0
        ? tr(cText.doneTextAt, lang, { time: formatResetHour(resetHour, lang) })
        : tr(cText.doneText, lang)
      : status === "ready"
        ? total > 0
          ? tr(cText.readyText, lang, { n: n(total) })
          : tr(cText.readyTextQuick, lang)
        : "";

  return (
    <div
      data-lang={lang}
      className="mx-auto w-full max-w-[1080px] font-display"
    >
      <header>
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
          {tr(cText.eyebrow, lang)}
        </p>
        <h1
          className={`mt-2 font-extrabold text-ink ${isMm ? "text-[1.7rem] leading-[1.5]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"}`}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-body">
            {subtitle}
          </p>
        )}
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <section className="rounded-3xl border border-line bg-white p-6 shadow-[0_24px_60px_-44px_rgba(15,45,34,0.5)] sm:p-8">
          {status === "loading" && (
            <>
              <p className="sr-only" role="status">
                {tr(cText.loading, lang)}
              </p>
              <div
                aria-hidden="true"
                className="animate-pulse motion-reduce:animate-none"
              >
                <div className="h-16 w-16 rounded-2xl bg-line" />
                <div className="mt-6 flex gap-3">
                  <div className="h-10 w-32 rounded-full bg-[#EEF2F0]" />
                  <div className="h-10 w-36 rounded-full bg-[#EEF2F0]" />
                  <div className="h-10 w-28 rounded-full bg-[#EEF2F0]" />
                </div>
                <div className="mt-8 h-14 w-full rounded-full bg-line" />
              </div>
            </>
          )}

          {status === "error" && (
            <div role="alert" className="text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
                <WifiOff size={30} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-bold text-ink">
                {tr(cText.errorTitle, lang)}
              </h2>
              <p className="mt-2 text-body">{tr(cText.errorText, lang)}</p>
              <button
                type="button"
                onClick={reload}
                className={`${btnPrimary} mt-6`}
              >
                <RotateCcw size={20} aria-hidden="true" />
                {tr(cText.retry, lang)}
              </button>
            </div>
          )}

          {status === "ready" && (
            <>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-700 text-white shadow-[0_14px_30px_-14px_rgba(11,122,62,0.8)]">
                  <ClipboardCheck size={30} aria-hidden="true" />
                </span>
                <ul className="flex flex-wrap gap-2.5">
                  {[
                    [
                      ListChecks,
                      total > 0
                        ? tr(cText.statQuestions, lang, { n: n(total) })
                        : tr(cText.statQuestionsQuick, lang),
                    ],
                    [Save, tr(cText.statSaved, lang)],
                    [CalendarClock, tr(cText.statOnce, lang)],
                  ].map(([icon, label]) => {
                    const Icon = icon;
                    return (
                      <li
                        key={label}
                        className="flex min-h-10 items-center gap-2 rounded-full bg-brand-50 px-4 text-[0.95rem] font-semibold text-brand-800"
                      >
                        <Icon size={18} aria-hidden="true" />
                        {label}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {draft && total > 0 && (
                <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                  <p className="font-semibold text-ink">
                    {tr(cText.draftProgress, lang, {
                      n: n(Math.min(draft.answered, total)),
                      total: n(total),
                    })}
                  </p>
                  <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{
                        width: `${Math.min(100, (draft.answered / total) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {draft && total === 0 && draft.answered > 0 && (
                <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                  <p className="font-semibold text-ink">
                    {tr(cText.draftProgressV3, lang, {
                      n: n(draft.answered),
                    })}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate("/questions/daily")}
                className={`${btnPrimary} mt-8 min-h-14 w-full text-lg`}
              >
                {draft ? tr(cText.continue, lang) : tr(cText.start, lang)}
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </>
          )}

          {status === "done" && (
            <>
              <div className="flex items-center gap-4">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <CircleCheckBig size={32} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-bold text-ink">
                    {tr(cText.nextIn, lang)}
                  </p>
                  {resetHour !== 0 && (
                    <p className="mt-0.5 text-sm font-medium text-body">
                      {tr(cText.nextOpensAt, lang, { time: formatResetHour(resetHour, lang) })}
                    </p>
                  )}
                </div>
              </div>

              {/* Countdown: fixed-width digits so nothing shifts each second */}
              <div
                className="mt-6 grid grid-cols-3 gap-3 sm:gap-4"
                role="timer"
                aria-label={`${tr(cText.nextIn, lang)} ${hours}:${pad(minutes)}`}
              >
                {[
                  [hours, cText.hours],
                  [minutes, cText.minutes],
                  [seconds, cText.seconds],
                ].map(([value, label]) => (
                  <div
                    key={label.en}
                    className="rounded-2xl bg-brand-50 px-2 py-5 text-center"
                  >
                    <p
                      className={`font-extrabold tabular-nums text-ink ${
                        // Burmese digits have long tails: a bit smaller, with more room below
                        isMm
                          ? "text-[2.2rem] leading-[1.6] sm:text-[2.8rem]"
                          : "text-[2.6rem] leading-none sm:text-6xl"
                      }`}
                    >
                      {formatNumber(pad(value), lang)}
                    </p>
                    <p
                      className={`text-sm font-semibold uppercase tracking-wider text-body ${isMm ? "mt-2.5" : "mt-2"}`}
                    >
                      {tr(label, lang)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <div className="flex justify-between text-sm font-medium text-muted">
                  <span>{tr(cText.dayProgress, lang)}</span>
                  <span>{formatNumber(Math.round(dayElapsed), lang)}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-[width] duration-1000 ease-linear"
                    style={{ width: `${dayElapsed}%` }}
                  />
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate("/questions/daily", { state: { edit: true } })}
                  className={`${btnSecondary} w-full sm:flex-1`}
                >
                  <PencilLine size={20} aria-hidden="true" />
                  {tr(cText.editAnswers, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className={`${btnSecondary} w-full sm:flex-1`}
                >
                  <HeartPulse size={20} aria-hidden="true" />
                  {tr(cText.viewHealth, lang)}
                </button>
              </div>
            </>
          )}
        </section>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-line bg-white p-6">
            <h2 className="font-bold text-ink">
              {tr(cText.topicsTitle, lang)}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {TOPICS.map(([key, icon]) => {
                const Icon = icon;
                return (
                  <li
                    key={key}
                    className="flex min-h-11 items-center gap-2 rounded-full bg-[#F4F8F6] px-3.5 text-[0.95rem] font-medium text-ink"
                  >
                    <Icon
                      size={19}
                      className="shrink-0 text-brand-700"
                      aria-hidden="true"
                    />
                    <span className="leading-snug">
                      {tr(cText.topics[key], lang)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-3xl border border-line bg-white p-6">
            <h2 className="flex items-center gap-2 font-bold text-ink">
              <Lightbulb
                size={20}
                className="text-[#C98A00]"
                aria-hidden="true"
              />
              {tr(cText.tipsTitle, lang)}
            </h2>
            <ul className="mt-4 space-y-3">
              {cText.tips.map((tip) => (
                <li
                  key={tip.en}
                  className="flex gap-3 leading-relaxed text-body"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-brand-500"
                  />
                  <span>{tr(tip, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
