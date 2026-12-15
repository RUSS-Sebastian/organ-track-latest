import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Eye,
  FileText,
  FileX,
  Info,
  ListChecks,
  Loader2,
  Phone,
  RotateCcw,
  ShieldAlert,
  Siren,
  Sprout,
  Stethoscope,
  Trash2,
  WifiOff,
} from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import AiLanguageSwitch from "../components/ai/AiLanguageSwitch";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import usePrivacyMask, { useMaskRevealMap } from "../components/checkin/usePrivacyMask";
import WarningBanner from "../components/checkin/WarningBanner";
import { ConfirmDialog } from "../components/symptoms/SymptomParts";
import { eText, eTr } from "../components/emergency/emergencyText";
import { EMERGENCY_HELP_ENABLED } from "../utils/featureFlags";
import {
  normalizeUiLang,
  shouldMaskSensitive,
  urgencyMeta,
} from "../components/symptoms/symptomCheckV2Logic";
import { formatCheckDateTime, v2Text, v2Tr } from "../components/symptoms/symptomCheckV2Text";

/** /track/check/:checkId: instant deterministic triage result + non-blocking AI guidance. */
export default function SymptomCheckResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const { checkId } = useParams();
  const { user } = useUser();
  const lang = normalizeUiLang(user?.language_preference);
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const [maskOn, setMaskOn] = usePrivacyMask();

  const initial =
    location.state?.initialCheck && String(location.state.initialCheck.id) === String(checkId)
      ? location.state.initialCheck
      : null;

  const [state, setState] = useState(
    initial ? { id: checkId, status: "ready", data: initial } : { id: null, status: "loading", data: null },
  );
  const [reloadKey, setReloadKey] = useState(0);

  const [aiLangOverride, setAiLangOverride] = useState(null); // { appLang, target } | null
  const aiLang = aiLangOverride && aiLangOverride.appLang === lang ? aiLangOverride.target : lang;
  const setAiLang = (nextLang) => setAiLangOverride({ appLang: lang, target: nextLang });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(false);
  const [trStatus, setTrStatus] = useState("idle"); // "idle" | "loading" | "ready" | "error"
  const requestedGuidanceFor = useRef(null);
  const requestedTranslateFor = useRef(null);

  const [answersOpen, setAnswersOpen] = useState(false);
  const [revealed, reveal] = useMaskRevealMap(maskOn);
  const [sawDoctorBusy, setSawDoctorBusy] = useState(false);
  const [sawDoctorError, setSawDoctorError] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(null);

  useEffect(() => {
    if (initial && reloadKey === 0) return undefined;
    let cancelled = false;
    setState((prev) => (prev.id === checkId ? prev : { id: checkId, status: "loading", data: null }));
    axios
      .get(`/symptom-checks/${checkId}`)
      .then((res) => {
        if (!cancelled) setState({ id: checkId, status: "ready", data: res.data });
      })
      .catch((err) => {
        if (cancelled) return;
        setState({
          id: checkId,
          status: err?.response?.status === 404 ? "notfound" : "error",
          data: null,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [checkId, reloadKey, initial]);

  const check = state.data;

  const fetchGuidance = useCallback(
    async (targetLang) => {
      if (!checkId) return;
      setAiLoading(true);
      setAiError(false);
      try {
        const res = await axios.post(`/symptom-checks/${checkId}/guidance`, { lang: targetLang });
        setState((prev) =>
          prev.data
            ? {
                ...prev,
                data: {
                  ...prev.data,
                  ai_status: res.data.ai_status,
                  ai_guidance: res.data.ai_guidance,
                },
              }
            : prev,
        );
      } catch {
        setAiError(true);
      } finally {
        setAiLoading(false);
      }
    },
    [checkId],
  );

  const translateGuidance = useCallback(async (targetId, targetLang) => {
    if (!targetId) return;
    setTrStatus("loading");
    try {
      const res = await axios.post(`/symptom-checks/${targetId}/translate`, { target_lang: targetLang });
      setState((prev) =>
        prev.data
          ? { ...prev, data: { ...prev.data, ai_guidance: res.data.ai_guidance } }
          : prev,
      );
      setTrStatus("ready");
    } catch {
      setTrStatus("error");
    }
  }, []);

  // Kick off non-blocking AI guidance (or translate existing guidance) when result mounts or aiLang changes.
  useEffect(() => {
    if (state.status !== "ready" || !check) return;
    const key = `${check.id}:${aiLang}`;
    const existing = check.ai_guidance?.[aiLang];
    const hasAny = Boolean(check.ai_guidance?.en || check.ai_guidance?.mm);

    if (existing) {
      requestedGuidanceFor.current = key;
      requestedTranslateFor.current = key;
      return;
    }

    if (!hasAny) {
      if (requestedGuidanceFor.current === key || check.ai_status === "failed") return;
      requestedGuidanceFor.current = key;
      fetchGuidance(aiLang);
      return;
    }

    if (requestedTranslateFor.current === key) return;
    requestedTranslateFor.current = key;
    translateGuidance(check.id, aiLang);
  }, [state.status, check, aiLang, fetchGuidance, translateGuidance]);

  const handleAiLangChange = async (nextLang) => {
    setAiLang(nextLang);
    if (!check) return;
    if (check.ai_guidance?.[nextLang]) {
      setTrStatus("ready");
      return;
    }
    if (!check.ai_guidance?.en && !check.ai_guidance?.mm) {
      requestedGuidanceFor.current = `${check.id}:${nextLang}`;
      await fetchGuidance(nextLang);
      return;
    }
    requestedTranslateFor.current = `${check.id}:${nextLang}`;
    await translateGuidance(check.id, nextLang);
  };

  const handleSawDoctor = async () => {
    if (!check || sawDoctorBusy) return;
    setSawDoctorBusy(true);
    setSawDoctorError(false);
    try {
      const res = await axios.post(`/symptom-checks/${check.id}/saw-doctor`);
      setState((prev) => ({ ...prev, data: res.data }));
    } catch {
      setSawDoctorError(true);
    } finally {
      setSawDoctorBusy(false);
    }
  };

  const confirmDelete = () => {
    setDeleteDialog({ busy: true, error: false });
    axios
      .delete(`/symptom-checks/${checkId}`)
      .then(() => navigate("/track", { replace: true }))
      .catch(() => setDeleteDialog({ busy: false, error: true }));
  };

  const loading = state.id !== checkId || state.status === "loading";

  const meta = urgencyMeta(check?.urgency_level);
  const tierCopy = v2Text.tiers[check?.urgency_level] ?? v2Text.tiers.watch;
  const activeGuidance = check?.ai_guidance?.[aiLang] ?? check?.ai_guidance?.[lang] ?? check?.ai_guidance?.en ?? check?.ai_guidance?.mm ?? null;
  const guidanceLang = check?.ai_guidance?.[aiLang] ? aiLang : check?.ai_guidance?.mm ? "mm" : "en";
  const guidanceLeading = guidanceLang === "mm" ? "leading-[1.85]" : "leading-relaxed";

  const titleMasked = check ? shouldMaskSensitive(check.sensitive, maskOn, revealed, "title") : false;
  const detailsMasked = Boolean(check?.sensitive && maskOn && !revealed.details);
  const triage = check?.triage_result ?? {};
  const warnings = Array.isArray(triage.warnings) ? triage.warnings : [];
  const modifierReasons = Array.isArray(triage.modifier_reasons) ? triage.modifier_reasons : [];
  const safetyNotices = Array.isArray(triage.safety_notices) ? triage.safety_notices : [];
  const watchFor = Array.isArray(triage.watch_for) ? triage.watch_for : [];

  const checkAgainUrl = check?.answers?.topics?.length
    ? `/track/new?areas=${encodeURIComponent((check.primary_areas ?? []).join(","))}&topics=${encodeURIComponent(
        check.answers.topics.map((t) => t.id).join(","),
      )}`
    : "/track/new";

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[860px] font-display">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate("/track")}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          {v2Tr(v2Text.backToTrack, lang)}
        </button>

        <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} compact />
      </div>

      <div className="mt-6">
        {loading && (
          <div className="space-y-4">
            <p className="sr-only" role="status">{v2Tr(v2Text.loading, lang)}</p>
            <div aria-hidden="true" className="h-44 animate-pulse rounded-3xl bg-white motion-reduce:animate-none" />
            <div aria-hidden="true" className="h-52 animate-pulse rounded-3xl bg-white motion-reduce:animate-none" />
          </div>
        )}

        {!loading && state.status === "notfound" && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#F4F8F6] text-muted">
              <FileX size={30} aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-ink">{v2Tr(v2Text.notFoundTitle, lang)}</h1>
            <p className={`mt-2 text-body ${leading}`}>{v2Tr(v2Text.notFoundBody, lang)}</p>
            <Link to="/track" className={`${btnPrimary} mt-6`}>
              {v2Tr(v2Text.backToTrack, lang)}
            </Link>
          </div>
        )}

        {!loading && state.status === "error" && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
              <WifiOff size={30} aria-hidden="true" />
            </span>
            <p className={`mt-4 text-lg font-bold text-ink ${leading}`}>{v2Tr(v2Text.historyLoadError, lang)}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={`${btnSecondary} mt-5`}>
              <RotateCcw size={20} aria-hidden="true" />
              {v2Tr(v2Text.retry, lang)}
            </button>
          </div>
        )}

        {!loading && state.status === "ready" && check && (
          <div className="space-y-6">
            <header>
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
                {v2Tr(v2Text.resultEyebrow, lang)}
              </p>
              {titleMasked ? (
                <button
                  type="button"
                  onClick={() => reveal("title")}
                  className="mt-2 inline-flex min-h-12 items-center rounded-2xl border border-dashed border-brand-300 bg-brand-50 px-4 py-2 text-base font-bold text-brand-900"
                >
                  {v2Tr(v2Text.privateCheckLabel, lang)}
                </button>
              ) : (
                <h1
                  className={`mt-1 break-words font-extrabold text-ink ${
                    isMm ? "text-[1.6rem] leading-[1.55]" : "text-[1.9rem] leading-tight sm:text-[2.2rem]"
                  }`}
                >
                  {isMm ? check.title_mm : check.title_en}
                </h1>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <span className="text-body">{formatCheckDateTime(check.checked_at || check.checked_date, lang)}</span>
                {check.status === "resolved" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-100 px-3 py-0.5 text-sm font-bold text-brand-900">
                    <CheckCircle2 size={15} aria-hidden="true" />
                    {v2Tr(v2Text.statusResolved, lang)}
                  </span>
                )}
              </div>
            </header>

            {/* Instant Deterministic Action Tier Card */}
            <section
              role={meta.isSerious ? "alert" : undefined}
              data-testid="urgency-action-card"
              className={`rounded-3xl border-2 p-6 sm:p-7 ${meta.bannerBg}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${meta.iconBg}`}>
                    {check.urgency_level === "emergency_now" ? (
                      <Siren size={24} aria-hidden="true" />
                    ) : meta.isSerious ? (
                      <AlertTriangle size={24} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={24} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <span className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-extrabold uppercase tracking-[0.06em] ${meta.badgeBg}`}>
                      {v2Tr(tierCopy.badge, lang)}
                    </span>
                    <h2 className={`mt-2 text-xl font-extrabold sm:text-2xl ${isMm ? "leading-[1.55]" : "leading-snug"}`}>
                      {v2Tr(tierCopy.headline, lang)}
                    </h2>
                  </div>
                </div>
              </div>
              <p className={`mt-4 text-lg font-medium ${leading}`}>{v2Tr(tierCopy.body, lang)}</p>
              {EMERGENCY_HELP_ENABLED && check.urgency_level === "emergency_now" && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/emergency"
                    data-testid="result-emergency-link"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#DC2626] px-6 font-bold text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    <Phone size={19} aria-hidden="true" />
                    {eTr(eText.ctaButton, lang)}
                  </Link>
                  <a
                    href="tel:192"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#DC2626] bg-white px-5 font-bold text-[#991B1B] transition-colors hover:bg-[#FEE2E2]"
                  >
                    <Phone size={18} aria-hidden="true" />
                    {eTr(eText.call192Shortcut, lang)}
                  </a>
                </div>
              )}
            </section>

            {/* Deterministic Triggered Warning Signs */}
            {warnings.length > 0 && (
              <WarningBanner warnings={warnings} lang={lang} maskOn={maskOn} showEmergencyCta={false} />
            )}

            {detailsMasked ? (
              <section
                aria-label={isMm ? "ကိုယ်ရေးကိုယ်တာ လက္ခဏာ အသေးစိတ်" : "Private symptom details"}
                className="rounded-3xl border border-dashed border-brand-300 bg-white p-6 text-center sm:p-8"
              >
                <p className={`text-base font-bold text-ink ${leading}`}>
                  {isMm
                    ? "ကိုယ်ရေးလုံခြုံမှု အကာအကွယ် ဖွင့်ထားသဖြင့် ကိုယ်ရေးကိုယ်တာ လက္ခဏာ အသေးစိတ်နှင့် လမ်းညွှန်ချက်များကို ဖုံးထားပါသည်"
                    : "Private symptom details and guidance are hidden while Privacy Shield is on"}
                </p>
                <button
                  type="button"
                  data-testid="reveal-private-result-details"
                  onClick={() => reveal("details")}
                  className={`${btnSecondary} mt-4 min-h-12`}
                >
                  <Eye size={18} aria-hidden="true" />
                  {isMm ? "အသေးစိတ် ကြည့်ရန် နှိပ်ပါ" : "Tap to show private details"}
                </button>
              </section>
            ) : (
              <>
            {/* Modifier Explanations */}
            {modifierReasons.length > 0 && (
              <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
                <h2 className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                  {v2Tr(v2Text.whyAdjustedTitle, lang)}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {modifierReasons.map((reason) => (
                    <li key={reason.code} className={`flex items-start gap-2.5 text-body ${leading}`}>
                      <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand-700" />
                      <span>{isMm ? reason.mm : reason.en}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Myanmar Safety Notices & Escalation Red Flags */}
            {(safetyNotices.length > 0 || watchFor.length > 0) && (
              <div className="grid gap-4 md:grid-cols-2">
                {safetyNotices.length > 0 && (
                  <section className="rounded-3xl border border-[#F2D57E] bg-[#FFFBEB] p-5 sm:p-6">
                    <h2 className={`flex items-center gap-2.5 text-lg font-bold text-[#78350F] ${isMm ? "leading-[1.6]" : ""}`}>
                      <Info size={20} className="shrink-0" aria-hidden="true" />
                      {v2Tr(v2Text.safetyNoticeTitle, lang)}
                    </h2>
                    <ul className="mt-3 space-y-2.5 text-[#78350F]">
                      {safetyNotices.map((n) => (
                        <li key={n.id} className={`flex items-start gap-2.5 ${leading}`}>
                          <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#D97706]" />
                          <span>{isMm ? n.mm : n.en}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {watchFor.length > 0 && (
                  <section className="rounded-3xl border border-[#F5C2C2] bg-[#FFF5F5] p-5 sm:p-6">
                    <h2 className={`flex items-center gap-2.5 text-lg font-bold text-[#8F1D1D] ${isMm ? "leading-[1.6]" : ""}`}>
                      <ShieldAlert size={20} className="shrink-0" aria-hidden="true" />
                      {v2Tr(v2Text.watchForTitle, lang)}
                    </h2>
                    <ul className="mt-3 space-y-2.5 text-[#5C2626]">
                      {watchFor.map((wf, i) => (
                        <li key={i} className={`flex items-start gap-2.5 ${leading}`}>
                          <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-[#E5484D]" />
                          <span>{isMm ? wf.mm : wf.en}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {/* Non-blocking AI Guidance Card */}
            <section aria-labelledby="ai-guidance-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="ai-guidance-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                  {v2Tr(v2Text.aiGuidanceTitle, lang)}
                </h2>
              </div>

              {aiLoading && !activeGuidance && (
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#F4F8F6] p-4 text-body">
                  <Loader2 size={20} className="shrink-0 animate-spin text-brand-700 motion-reduce:animate-none" aria-hidden="true" />
                  <p className={leading}>{v2Tr(v2Text.aiLoadingText, lang)}</p>
                </div>
              )}

              {!aiLoading && (aiError || check.ai_status === "failed") && !activeGuidance && (
                <div role="alert" className="mt-4 flex flex-col items-start gap-4 rounded-2xl border border-line bg-[#FAFDFB] p-4 sm:flex-row sm:items-center">
                  <p className={`flex-1 text-body ${leading}`}>{v2Tr(v2Text.aiFailedText, lang)}</p>
                  <button
                    type="button"
                    data-testid="retry-guidance-btn"
                    onClick={() => fetchGuidance(lang)}
                    className={btnSecondary}
                  >
                    <RotateCcw size={18} aria-hidden="true" />
                    {v2Tr(v2Text.retry, lang)}
                  </button>
                </div>
              )}

              {activeGuidance && (
                <div className="mt-4 space-y-5">
                  <AiLanguageSwitch
                    lang={lang}
                    value={aiLang}
                    onChange={handleAiLangChange}
                    status={check?.ai_guidance?.[aiLang] ? "ready" : trStatus}
                    onRetry={() => handleAiLangChange(aiLang)}
                  />

                  <p className={`text-base font-medium text-ink ${guidanceLeading}`}>
                    {activeGuidance.summary}
                  </p>

                  <div className="grid gap-4 md:grid-cols-2">
                    {Array.isArray(activeGuidance.tell_doctor) && activeGuidance.tell_doctor.length > 0 && (
                      <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
                        <h3 className={`flex items-center gap-2 font-bold text-ink ${guidanceLeading}`}>
                          <ListChecks size={19} className="text-brand-700" aria-hidden="true" />
                          {v2Tr(v2Text.tellDoctorTitle, lang)}
                        </h3>
                        <ul className="mt-2.5 space-y-2 text-body">
                          {activeGuidance.tell_doctor.map((item, i) => (
                            <li key={i} className={`flex items-start gap-2.5 ${guidanceLeading}`}>
                              <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand-700" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Comfort tips are STRICTLY omitted on emergency_now */}
                    {!meta.hideComfortTips &&
                      Array.isArray(activeGuidance.comfort_tips) &&
                      activeGuidance.comfort_tips.length > 0 && (
                        <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
                          <h3 className={`flex items-center gap-2 font-bold text-ink ${guidanceLeading}`}>
                            <Sprout size={19} className="text-brand-700" aria-hidden="true" />
                            {v2Tr(v2Text.comfortTipsTitle, lang)}
                          </h3>
                          <ul className="mt-2.5 space-y-2 text-body">
                            {activeGuidance.comfort_tips.map((item, i) => (
                              <li key={i} className={`flex items-start gap-2.5 ${guidanceLeading}`}>
                                <span aria-hidden="true" className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                </div>
              )}

              <p className={`mt-5 flex items-start gap-2 text-sm text-muted ${leading}`}>
                <Info size={16} className="mt-1 shrink-0" aria-hidden="true" />
                {v2Tr(v2Text.notDiagnosis, lang)}
              </p>
            </section>
              </>
            )}

            {/* Collapsible What I Answered */}
            <section className="rounded-3xl border border-line bg-white">
              <button
                type="button"
                aria-expanded={answersOpen}
                data-testid="what-i-answered-toggle"
                onClick={() => setAnswersOpen((o) => !o)}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-4 text-left font-bold text-ink sm:px-6"
              >
                <span>{v2Tr(v2Text.answersToggle, lang)}</span>
                <ChevronDown
                  size={20}
                  className={`shrink-0 transition-transform ${answersOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>

              {answersOpen && (
                <div className="border-t border-line px-5 py-4 sm:px-6 space-y-3 text-sm">
                  {check.sensitive && maskOn && !revealed.answers ? (
                    <button
                      type="button"
                      onClick={() => reveal("answers")}
                      className="min-h-12 rounded-2xl border border-dashed border-brand-300 bg-brand-50 px-4 py-2 font-semibold text-brand-900"
                    >
                      {v2Tr(v2Text.privateAnswerLabel, lang)}
                    </button>
                  ) : (
                    <>
                      <p className={leading}>
                        <strong className="text-ink">{v2Tr(v2Text.answersAreas, lang)}: </strong>
                        <span className="text-body">
                          {(check.answers?.areas ?? []).map((a) => (isMm ? a.mm : a.en)).join(", ") || v2Tr(v2Text.noneLabel, lang)}
                        </span>
                      </p>
                      <p className={leading}>
                        <strong className="text-ink">{v2Tr(v2Text.answersTopics, lang)}: </strong>
                        <span className="text-body">
                          {(check.answers?.topics ?? []).map((t) => (isMm ? t.mm : t.en)).join(", ") || v2Tr(v2Text.noneLabel, lang)}
                        </span>
                      </p>
                      <p className={leading}>
                        <strong className="text-ink">{v2Tr(v2Text.answersEmergency, lang)}: </strong>
                        <span className="text-body">
                          {(check.answers?.emergency_checks ?? []).length > 0
                            ? check.answers.emergency_checks.map((c) => (isMm ? c.mm : c.en)).join("; ")
                            : check.answers?.emergency_not_sure
                              ? v2Tr(v2Text.notSure, lang)
                              : v2Tr(v2Text.noneLabel, lang)}
                        </span>
                      </p>
                      <p className={leading}>
                        <strong className="text-ink">{v2Tr(v2Text.answersUrgent, lang)}: </strong>
                        <span className="text-body">
                          {(check.answers?.urgent_checks ?? []).length > 0
                            ? check.answers.urgent_checks.map((c) => (isMm ? c.mm : c.en)).join("; ")
                            : check.answers?.urgent_not_sure
                              ? v2Tr(v2Text.notSure, lang)
                              : v2Tr(v2Text.noneLabel, lang)}
                        </span>
                      </p>
                      {check.answers?.context && (
                        <p className={leading}>
                          <strong className="text-ink">{v2Tr(v2Text.answersContext, lang)}: </strong>
                          <span className="text-body">
                            {["duration", "severity", "trend"]
                              .map((k) => check.answers.context[k])
                              .filter(Boolean)
                              .map((c) => (isMm ? c.mm : c.en))
                              .join(" · ") || v2Tr(v2Text.noneLabel, lang)}
                          </span>
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Bottom Actions */}
            <div className="space-y-3">
              {sawDoctorError && (
                <p
                  role="alert"
                  className={`rounded-2xl border border-[#F5C2C2] bg-[#FFF5F5] px-4 py-3 text-sm font-semibold text-[#8F1D1D] ${leading}`}
                >
                  {v2Tr(v2Text.sawDoctorError, lang)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <Link to="/clinic-summary" className={`${btnPrimary} w-full sm:w-auto`}>
                  <FileText size={19} aria-hidden="true" />
                  {v2Tr(v2Text.clinicShortcut, lang)}
                </Link>

                {meta.isSerious && check.status === "active" && (
                  <button
                    type="button"
                    disabled={sawDoctorBusy}
                    data-testid="saw-doctor-btn"
                    onClick={handleSawDoctor}
                    className={`${btnSecondary} w-full sm:w-auto`}
                  >
                    {sawDoctorBusy ? <Loader2 size={19} className="animate-spin" aria-hidden="true" /> : <Stethoscope size={19} aria-hidden="true" />}
                    {sawDoctorBusy ? v2Tr(v2Text.sawDoctorSaving, lang) : v2Tr(v2Text.sawDoctorBtn, lang)}
                  </button>
                )}

                <Link to={checkAgainUrl} className={`${btnSecondary} w-full sm:w-auto`}>
                  <RotateCcw size={18} aria-hidden="true" />
                  {v2Tr(v2Text.checkAgain, lang)}
                </Link>

                <button
                  type="button"
                  onClick={() => setDeleteDialog({ busy: false, error: false })}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 font-semibold text-[#B91C1C] transition-colors hover:border-[#F5C2C2] hover:bg-[#FFF5F5]"
                >
                  <Trash2 size={18} aria-hidden="true" />
                  {v2Tr(v2Text.delete, lang)}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {deleteDialog && (
        <ConfirmDialog
          lang={lang}
          title={v2Tr(v2Text.deleteConfirmTitle, lang)}
          text={v2Tr(v2Text.deleteConfirmBody, lang)}
          confirmLabel={v2Tr(v2Text.delete, lang)}
          cancelLabel={v2Tr(v2Text.cancel, lang)}
          busy={deleteDialog.busy}
          error={deleteDialog.error}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteDialog(null)}
        />
      )}
    </div>
  );
}
