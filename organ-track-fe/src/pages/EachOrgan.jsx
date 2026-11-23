import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarX, Eye, Info, ListChecks, RotateCcw, Scissors, ThumbsDown, ThumbsUp, WifiOff } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { organs as ORGAN_LIST } from "../data/organ";
import { content, formatNumber } from "../components/landing/content";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { StatusPill } from "../components/landing/ui";
import { organKey, organVisual } from "../components/questions/organVisuals";
import { tr } from "../components/questions/questionsText";
import { formatShortDate } from "../components/home/homeText";
import AiLanguageSwitch from "../components/ai/AiLanguageSwitch";
import { useAiLang, useBurmeseText } from "../components/ai/useAiText";
import ScoreChart from "../components/organ/ScoreChart";
import { DateNav, InsightCard, OrganSkeleton, ScoreRing } from "../components/organ/OrganParts";
import { oText, statusForScore, ymd } from "../components/organ/organText";
import AgeNote from "../components/healthProfile/AgeNote";
import { useHealthProfile } from "../components/healthProfile/useHealthProfile";
import { OPERATIONS_STEP, profileAgeNote } from "../components/healthProfile/profileEntry";

const ALL_ORGANS = [...ORGAN_LIST.common, ...ORGAN_LIST.male, ...ORGAN_LIST.female];
const RANGES = ["week", "month", "year"];

function dateLabel(value, lang) {
  const label = formatShortDate(value, lang);
  const year = value.slice(0, 4);
  if (year === String(new Date().getFullYear())) return label;
  return `${label} ${formatNumber(year, lang)}`;
}

/** One organ: score for a chosen day, AI findings for that day, and the score trend. */
export default function EachOrgan() {
  const navigate = useNavigate();
  const { organId } = useParams();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";

  const meta = ALL_ORGANS.find((o) => String(o.id) === String(organId));
  const visual = meta ? organVisual(meta.name, lang) : null;
  const OrganIcon = visual?.icon;
  const today = ymd(new Date());

  // newest report date with results, and whether the user says this organ was removed
  const [init, setInit] = useState({ status: "loading", latest: null, removed: false });
  const [selectedDate, setSelectedDate] = useState(null);
  const [report, setReport] = useState({ date: null, data: null, failed: false });
  const [range, setRange] = useState("week");
  const [chart, setChart] = useState({ range: null, data: null, failed: false });
  const [reloadKey, setReloadKey] = useState(0);

  // 1) Find the newest report date, so the page opens on real results.
  useEffect(() => {
    let cancelled = false;
    axios
      .get("/latest-organ-status")
      .then((res) => {
        if (cancelled) return;
        const latest = res.data.reportDate ?? null;
        const removedList = Array.isArray(res.data.removedOrgans) ? res.data.removedOrgans : [];
        const removed = Boolean(meta) && removedList.includes(organKey(meta.name));
        setInit({ status: "ready", latest, removed });
        // A removed organ shows a message only: no report or chart is loaded.
        if (!removed) setSelectedDate((current) => current ?? latest ?? today);
      })
      .catch(() => {
        if (!cancelled) setInit({ status: "error", latest: null, removed: false });
      });
    return () => {
      cancelled = true;
    };
  }, [organId, reloadKey, today, meta]);

  // 2) The report for the chosen day.
  useEffect(() => {
    if (!selectedDate) return undefined;
    let cancelled = false;
    axios
      .get(`/organ-report-specific/${organId}`, { params: { date: selectedDate } })
      .then((res) => {
        if (!cancelled) setReport({ date: selectedDate, data: res.data, failed: false });
      })
      .catch(() => {
        if (!cancelled) setReport({ date: selectedDate, data: null, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [organId, selectedDate, reloadKey]);

  // 3) The trend for the chosen range (once we know the organ is not removed).
  const chartWanted = init.status === "ready" && !init.removed;
  useEffect(() => {
    if (!chartWanted) return undefined;
    let cancelled = false;
    axios
      // The time zone makes the server's "this week" the same days as the chart's.
      .get(`/organ-chart/${organId}`, { params: { range, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } })
      .then((res) => {
        if (!cancelled) setChart({ range, data: res.data, failed: false });
      })
      .catch(() => {
        if (!cancelled) setChart({ range, data: null, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [organId, range, reloadKey, chartWanted]);

  const retry = () => {
    setInit({ status: "loading", latest: null, removed: false });
    setReloadKey((k) => k + 1);
  };

  const reportLoading = !selectedDate || report.date !== selectedDate;
  const data = reportLoading ? null : report.data;
  const noReport = data?.is_fallback === true;
  const hasAnyResults = init.latest !== null;
  const removed = init.status === "ready" && init.removed;
  // Under-18 note (spec 5.4); a failed profile request just means no note.
  const [profile] = useHealthProfile();
  const ageNote = profileAgeNote(profile.data);
  const score = typeof data?.score === "number" ? data.score : Number(data?.score ?? 0);
  const statusKey = statusForScore(score);
  const statusLabels = content[isMm ? "mm" : "en"].status;
  const chartData = chart.range === range ? chart.data : null;
  const chartFailed = chart.range === range && chart.failed;

  // AI advice can be read in English or Burmese; the Burmese copy is made on first request.
  const [aiLang, setAiLang] = useAiLang(lang);
  const translation = useBurmeseText({
    enabled: aiLang === "mm" && !reportLoading && !!data && !noReport,
    url: `/organ-report-specific/${organId}/translate`,
    date: selectedDate,
    saved: data?.translations?.mm ?? null,
  });
  const shown = aiLang === "mm" && translation.mm ? { ...data, ...translation.mm } : data;
  const textLang = aiLang === "mm" && translation.mm ? "mm" : "en";

  const header = (
    <>
      <button
        type="button"
        onClick={() => navigate("/")}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
      >
        <ArrowLeft size={20} aria-hidden="true" />
        {tr(oText.back, lang)}
      </button>
      <div className="mt-6 flex items-center gap-4">
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-line bg-white shadow-sm">
          {visual?.image && <img src={visual.image} alt="" width="60" height="60" className="h-[60px] w-[60px] object-contain" />}
          {OrganIcon && <OrganIcon size={34} className="text-brand-700" aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">{tr(oText.eyebrow, lang)}</p>
          <h1
            className={`font-extrabold text-ink ${isMm ? "text-[1.7rem] leading-[1.5]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"}`}
          >
            {visual?.label ?? " "}
          </h1>
        </div>
      </div>
    </>
  );

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1080px] font-display">
      {header}

      <div className="mt-8">
        {init.status === "loading" && (
          <>
            <p className="sr-only" role="status">
              {tr(oText.loading, lang)}
            </p>
            <OrganSkeleton />
          </>
        )}

        {(init.status === "error" || !meta) && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
              <WifiOff size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink">{tr(oText.errorTitle, lang)}</h2>
            <p className="mt-2 text-body">{tr(oText.errorText, lang)}</p>
            <button type="button" onClick={retry} className={`${btnPrimary} mt-6`}>
              <RotateCcw size={20} aria-hidden="true" />
              {tr(oText.retry, lang)}
            </button>
          </div>
        )}

        {removed && meta && (
          <section aria-labelledby="removed-title" className="rounded-3xl border border-dashed border-[#C9D6CF] bg-[#F4F7F5] p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-muted">
                <Scissors size={26} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="removed-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.7]" : "leading-snug"}`}>
                  {tr(oText.removedTitle, lang)}
                </h2>
                <p className={`mt-2 max-w-2xl text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>{tr(oText.removedText, lang)}</p>
                <Link to={`/health-profile?step=${OPERATIONS_STEP}`} className={`${btnSecondary} mt-5`}>
                  {tr(oText.removedEdit, lang)}
                  <ArrowRight size={19} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        )}

        {init.status === "ready" && meta && !removed && !hasAnyResults && (
          <div className="rounded-3xl border border-dashed border-brand-300 bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-700">
              <CalendarX size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink">{tr(oText.noDataTitle, lang)}</h2>
            <p className="mx-auto mt-2 max-w-md text-body">{tr(oText.noDataText, lang)}</p>
            <Link to="/checkin" className={`${btnPrimary} mt-6`}>
              {tr(oText.startCheckin, lang)}
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
          </div>
        )}

        {init.status === "ready" && meta && !removed && hasAnyResults && (
          <>
            {/* Score for the chosen day */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-[0_24px_60px_-44px_rgba(15,45,34,0.5)] sm:p-8">
              <DateNav
                lang={lang}
                value={selectedDate}
                max={today}
                latest={init.latest}
                onChange={setSelectedDate}
                label={tr(oText.reportFor, lang, { date: dateLabel(selectedDate, lang) })}
              />

              <div className="mt-6 min-h-36">
                {reportLoading && (
                  <div aria-hidden="true" className="flex animate-pulse items-center gap-6 motion-reduce:animate-none">
                    <div className="h-36 w-36 rounded-full bg-[#EEF2F0]" />
                    <div className="flex-1 space-y-3">
                      <div className="h-7 w-32 rounded-full bg-[#EEF2F0]" />
                      <div className="h-5 w-full rounded-full bg-[#EEF2F0]" />
                      <div className="h-5 w-2/3 rounded-full bg-[#EEF2F0]" />
                    </div>
                  </div>
                )}

                {!reportLoading && report.failed && (
                  <p role="alert" className="flex items-center gap-2 text-body">
                    <WifiOff size={18} aria-hidden="true" />
                    {tr(oText.errorText, lang)}
                  </p>
                )}

                {!reportLoading && data && noReport && (
                  <div className="flex items-start gap-4">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#F4F8F6] text-muted">
                      <CalendarX size={26} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-ink">{tr(oText.noReportTitle, lang)}</h2>
                      <p className="mt-1 leading-relaxed text-body">{tr(oText.noReportText, lang)}</p>
                      {typeof data.score === "number" && data.score > 0 && (
                        <p className="mt-2 font-semibold text-ink">
                          {tr(oText.latestScore, lang, { score: formatNumber(Math.round(data.score), lang) })}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {!reportLoading && data && !noReport && (
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                    <ScoreRing score={score} statusKey={statusKey} lang={lang} />
                    <div className="min-w-0">
                      <StatusPill status={statusKey} size="md">
                        {statusLabels[statusKey]}
                      </StatusPill>
                      {shown.summary && (
                        <p className={`mt-3 text-lg text-ink ${textLang === "mm" ? "leading-[1.9]" : "leading-relaxed"}`}>{shown.summary}</p>
                      )}
                    </div>
                  </div>
                )}

                {!reportLoading && data && !noReport && (
                  <div className="mt-6">
                    <AiLanguageSwitch
                      lang={lang}
                      value={aiLang}
                      onChange={setAiLang}
                      status={translation.status}
                      onRetry={translation.retry}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Score trend */}
            <section aria-labelledby="trend-title" className="mt-6 rounded-3xl border border-line bg-white p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="trend-title" className="text-lg font-bold text-ink">
                  {tr(oText.trendTitle, lang)}
                </h2>
                <div role="group" aria-label={tr(oText.trendTitle, lang)} className="flex rounded-full border border-line bg-[#F4F8F6] p-1">
                  {RANGES.map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={range === key}
                      onClick={() => setRange(key)}
                      className={`min-h-10 rounded-full px-4 font-semibold transition-colors duration-200 ${
                        range === key ? "bg-brand-700 text-white" : "text-body hover:text-ink"
                      }`}
                    >
                      {tr(oText.ranges[key], lang)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <ScoreChart lang={lang} range={range} data={chartData} failed={chartFailed} />
              </div>
            </section>

            {/* What the AI found for the chosen day */}
            {!reportLoading && data && !noReport && (
              <>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <InsightCard lang={lang} title={tr(oText.helped, lang)} icon={ThumbsUp} tone="good" items={shown.positiveHabits} textLang={textLang} />
                  <InsightCard lang={lang} title={tr(oText.hurt, lang)} icon={ThumbsDown} tone="bad" items={shown.negativeHabits} textLang={textLang} />
                  <InsightCard lang={lang} title={tr(oText.watch, lang)} icon={Eye} tone="watch" items={shown.conditions} textLang={textLang} />
                  <InsightCard
                    lang={lang}
                    title={tr(oText.todo, lang)}
                    icon={ListChecks}
                    tone="todo"
                    items={shown.recommendations}
                    textLang={textLang}
                    numbered
                  />
                </div>
                <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-muted">
                  <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {tr(oText.aiNote, lang)}
                </p>
              </>
            )}
            <AgeNote lang={lang} note={ageNote} className="mt-6" />
          </>
        )}
      </div>
    </div>
  );
}
