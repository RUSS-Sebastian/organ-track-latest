import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, FileX, Info, ListChecks, RotateCcw, ShieldAlert, Sprout, WifiOff } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { btnPrimary, btnSecondary, statusStyles } from "../components/landing/styles";
import { StatusPill } from "../components/landing/ui";
import { tr } from "../components/questions/questionsText";
import AiLanguageSwitch from "../components/ai/AiLanguageSwitch";
import { useAiLang, useBurmeseText } from "../components/ai/useAiText";
import { InsightCard } from "../components/organ/OrganParts";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import usePrivacyMask, { useMaskReveal } from "../components/checkin/usePrivacyMask";
import WarningBanner from "../components/checkin/WarningBanner";
import { formatReportDate, RISK_STATUS, sText } from "../components/symptoms/symptomText";
import { rText } from "../components/symptoms/resultText";

const RISK_STEPS = { Good: 1, Moderate: 2, High: 3 };

/** One symptom report (/trackResult/:reportId): risk level and the AI's guidance. */
export default function TrackAnalysisPage() {
  const navigate = useNavigate();
  const { reportId } = useParams();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";
  const [maskOn, setMaskOn] = usePrivacyMask();
  const [guidanceRevealed, revealGuidance] = useMaskReveal(maskOn);

  // status: "loading" | "ready" | "notfound" | "error"
  const [state, setState] = useState({ id: null, status: "loading", data: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    axios
      .get(`/ai-report/${reportId}`)
      .then((res) => {
        if (!cancelled) setState({ id: reportId, status: "ready", data: res.data });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({ id: reportId, status: err?.response?.status === 404 ? "notfound" : "error", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [reportId, reloadKey]);

  const loading = state.id !== reportId || state.status === "loading";
  const data = state.data;
  const risk = RISK_STEPS[data?.riskLevel] ? data.riskLevel : "Unknown";
  const statusKey = RISK_STATUS[risk];
  const style = statusKey ? statusStyles[statusKey] : null;
  const steps = RISK_STEPS[risk] ?? 0;
  const list = (value) => (Array.isArray(value) ? value : []);
  const empty = tr(rText.empty, lang);
  // A failed AI call saves an empty report: then there is no guidance to show.
  const hasGuidance = ["indicators", "immediateRecommendations", "lifestyleAdjustments", "seekMedical"].some(
    (key) => list(data?.[key]).length > 0,
  );

  // The AI's lists can be read in English or Burmese; the Burmese copy is made on first request.
  const [aiLang, setAiLang] = useAiLang(lang);
  const translation = useBurmeseText({
    enabled: aiLang === "mm" && state.status === "ready" && hasGuidance,
    url: `/ai-report/${reportId}/translate`,
    saved: data?.translations?.mm ?? null,
  });
  const shown = aiLang === "mm" && translation.mm ? { ...data, ...translation.mm } : data;
  const textLang = aiLang === "mm" && translation.mm ? "mm" : "en";

  const retry = () => {
    setState({ id: null, status: "loading", data: null });
    setReloadKey((k) => k + 1);
  };

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[860px] font-display">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/track")}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          {tr(rText.back, lang)}
        </button>

        <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} compact />
      </div>

      <div className="mt-6">
        {loading && (
          <>
            <p className="sr-only" role="status">
              {tr(rText.loading, lang)}
            </p>
            <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
              <div className="h-8 w-2/3 rounded-full bg-line" />
              <div className="mt-6 h-52 rounded-3xl bg-white" />
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="h-44 rounded-3xl bg-white" />
                <div className="h-44 rounded-3xl bg-white" />
              </div>
            </div>
          </>
        )}

        {!loading && state.status === "notfound" && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#F4F8F6] text-muted">
              <FileX size={30} aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-ink">{tr(rText.notFoundTitle, lang)}</h1>
            <p className="mx-auto mt-2 max-w-md leading-relaxed text-body">{tr(rText.notFoundText, lang)}</p>
            <Link to="/track" className={`${btnPrimary} mt-6`}>
              {tr(rText.seeResults, lang)}
            </Link>
          </div>
        )}

        {!loading && state.status === "error" && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
              <WifiOff size={30} aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-xl font-bold text-ink">{tr(rText.errorTitle, lang)}</h1>
            <p className="mt-2 text-body">{tr(rText.errorText, lang)}</p>
            <button type="button" onClick={retry} className={`${btnSecondary} mt-6`}>
              <RotateCcw size={20} aria-hidden="true" />
              {tr(rText.retry, lang)}
            </button>
          </div>
        )}

        {!loading && state.status === "ready" && data && (
          <>
            <header>
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">{tr(rText.eyebrow, lang)}</p>
              <h1
                className={`mt-1 break-words font-extrabold text-ink ${
                  isMm ? "text-[1.65rem] leading-[1.55]" : "text-[1.9rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]"
                }`}
              >
                {data.title}
              </h1>
              <p className="mt-1 text-body">{formatReportDate(data.date, lang)}</p>
            </header>

            {Array.isArray(data.warnings) && data.warnings.length > 0 && (
              <div className="mt-6">
                <WarningBanner warnings={data.warnings} lang={lang} maskOn={maskOn} />
              </div>
            )}

            {/* Risk level */}
            <section
              aria-labelledby="risk-title"
              className={`mt-6 rounded-3xl border border-line p-6 sm:p-8 ${style ? style.soft : "bg-white"}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 id="risk-title" className="text-sm font-semibold text-body">
                    {tr(rText.riskLabel, lang)}
                  </h2>
                  <div className="mt-2">
                    {statusKey ? (
                      <StatusPill status={statusKey} size="md">
                        {tr(rText.risk[risk], lang)}
                      </StatusPill>
                    ) : (
                      <span className="inline-flex rounded-full bg-[#EEF2F0] px-3 py-1 text-sm font-semibold text-body">
                        {tr(rText.risk[risk], lang)}
                      </span>
                    )}
                  </div>
                </div>
                {/* Three bars: how high the level is (decorative; the label says it) */}
                <div aria-hidden="true" className="flex items-end gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`w-3 rounded-full ${i < steps ? style.bar : "bg-[#D9E4DE]"}`}
                      style={{ height: 16 + i * 10 }}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-lg leading-relaxed text-ink">{tr(rText.message[risk], lang)}</p>
            </section>

            {hasGuidance ? (
              maskOn && !guidanceRevealed ? (
                <section className="mt-6 rounded-3xl border border-dashed border-brand-300 bg-white p-6 text-center sm:p-8">
                  <p className={`text-base font-bold text-ink ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                    {isMm
                      ? "ကိုယ်ရေးလုံခြုံမှု အကာအကွယ် ဖွင့်ထားသဖြင့် ရောဂါလက္ခဏာ လမ်းညွှန်ချက် အသေးစိတ်ကို ဖုံးထားပါသည်"
                      : "Symptom details and guidance are hidden while Privacy Shield is on"}
                  </p>
                  <button
                    type="button"
                    data-testid="reveal-legacy-track-details"
                    onClick={revealGuidance}
                    className={`${btnSecondary} mt-4 min-h-12`}
                  >
                    <Eye size={18} aria-hidden="true" />
                    {isMm ? "အသေးစိတ် ကြည့်ရန် နှိပ်ပါ" : "Tap to show details"}
                  </button>
                </section>
              ) : (
              <>
              <div className="mt-5">
                <AiLanguageSwitch
                  lang={lang}
                  value={aiLang}
                  onChange={setAiLang}
                  status={translation.status}
                  onRetry={translation.retry}
                />
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <InsightCard lang={lang} title={tr(rText.indicators, lang)} icon={Info} tone="watch" items={list(shown.indicators)} textLang={textLang} emptyText={empty} />
                <InsightCard
                  lang={lang}
                  title={tr(rText.now, lang)}
                  icon={ListChecks}
                  tone="todo"
                  items={list(shown.immediateRecommendations)}
                  textLang={textLang}
                  numbered
                  emptyText={empty}
                />
                <div className="md:col-span-2">
                  <InsightCard
                    lang={lang}
                    title={tr(rText.lifestyle, lang)}
                    icon={Sprout}
                    tone="good"
                    items={list(shown.lifestyleAdjustments)}
                    textLang={textLang}
                    emptyText={empty}
                  />
                </div>
              </div>

              {/* When to get help */}
              <section aria-labelledby="seek-title" className="mt-5 rounded-3xl border border-[#F5C2C2] bg-[#FFF5F5] p-5 sm:p-6">
                <h2 id="seek-title" className="flex items-center gap-3 text-lg font-bold text-[#8F1D1D]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E5484D] text-white">
                    <ShieldAlert size={20} aria-hidden="true" />
                  </span>
                  {tr(rText.seek, lang)}
                </h2>
                {list(shown.seekMedical).length === 0 ? (
                  <p className="mt-4 text-[#5C2626]">{tr(rText.empty, lang)}</p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {list(shown.seekMedical).map((item, i) => (
                      <li key={i} className={`flex gap-3 text-[#5C2626] ${textLang === "mm" ? "leading-[1.9]" : "leading-relaxed"}`}>
                        <span aria-hidden="true" className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-[#E5484D]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-5 rounded-2xl bg-white/70 p-3 font-semibold leading-relaxed text-[#8F1D1D]">
                  {tr(rText.seekNotice, lang)}
                </p>
              </section>
              </>
              )
            ) : (
              <Link to="/track" className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
                <RotateCcw size={20} aria-hidden="true" />
                {tr(rText.checkAgain, lang)}
              </Link>
            )}

            <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-muted">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {tr(sText.aiNote, lang)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
