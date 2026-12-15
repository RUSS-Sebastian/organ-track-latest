import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bone,
  Check,
  Droplets,
  Eye,
  HeartPulse,
  HelpCircle,
  Loader2,
  Phone,
  RotateCcw,
  Shield,
  Siren,
  Sparkles,
  Thermometer,
  Utensils,
  WifiOff,
} from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { formatNumber } from "../components/landing/content";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import usePrivacyMask, { useMaskRevealMap } from "../components/checkin/usePrivacyMask";
import { eText, eTr } from "../components/emergency/emergencyText";
import { EMERGENCY_HELP_ENABLED } from "../utils/featureFlags";
import {
  MAX_PRIMARY_AREAS,
  MAX_SELECTED_TOPICS,
  collectQuickEmergencies,
  hasEmergencyShortCircuit,
  localYmd,
  normalizeUiLang,
  pruneStep2Selections,
  shouldMaskSensitive,
  toggleAreaSelection,
  toggleTopicSelection,
  topicsForAreas,
} from "../components/symptoms/symptomCheckV2Logic";
import { v2Text, v2Tr } from "../components/symptoms/symptomCheckV2Text";

const AREA_ICONS = {
  head_brain: Eye,
  chest_heart: HeartPulse,
  stomach_gut: Utensils,
  urine_private: Droplets,
  back_joints: Bone,
  skin_allergy: Sparkles,
  fever_general: Thermometer,
  women_men: Shield,
};

function OptionRow({ checked, label, sensitive, maskOn, revealed, onReveal, onToggle, tone = "brand" }) {
  const isMasked = maskOn && sensitive && !revealed;
  const activeCls =
    tone === "red"
      ? "border-[#DC2626] bg-[#FEF2F2] text-[#7F1D1D]"
      : tone === "amber"
        ? "border-[#D97706] bg-[#FFFBEB] text-[#78350F]"
        : "border-brand-600 bg-brand-50 text-brand-900";
  const boxActive =
    tone === "red"
      ? "border-[#DC2626] bg-[#DC2626] text-white"
      : tone === "amber"
        ? "border-[#D97706] bg-[#D97706] text-white"
        : "border-brand-700 bg-brand-700 text-white";

  if (isMasked) {
    return (
      <button
        type="button"
        onClick={onReveal}
        className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 px-4 py-3 text-left text-base font-semibold text-brand-900 transition-colors hover:bg-brand-50"
      >
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex min-h-14 w-full items-start gap-3.5 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors ${
        checked ? activeCls : "border-line bg-white text-ink hover:border-brand-300 hover:bg-[#FAFDFB]"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition-colors ${
          checked ? boxActive : "border-[#9FB3A8] bg-white"
        }`}
      >
        {checked && <Check size={16} strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1 text-base font-semibold leading-relaxed">{label}</span>
    </button>
  );
}

/** /track/new: Guided 2-step Symptom Check v2 wizard (tap-only, emergency short-circuit). */
export default function SymptomCheckWizard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useUser();
  const lang = normalizeUiLang(user?.language_preference);
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const [maskOn, setMaskOn] = usePrivacyMask();

  const [catalogState, setCatalogState] = useState({ status: "loading", data: null });
  const [reloadKey, setReloadKey] = useState(0);

  const [step, setStep] = useState(1); // 1 = areas + topics, 2 = checklists + 3-tap context
  const [quickOpen, setQuickOpen] = useState(false);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [emergencyIds, setEmergencyIds] = useState([]);
  const [emergencyMode, setEmergencyMode] = useState("idle"); // "idle" | "none" | "not_sure" | "picked"
  const [urgentIds, setUrgentIds] = useState([]);
  const [urgentMode, setUrgentMode] = useState("idle"); // "idle" | "none" | "not_sure" | "picked"
  const [duration, setDuration] = useState("today");
  const [severity, setSeverity] = useState("mild");
  const [trend, setTrend] = useState("staying_same");

  const [revealed, reveal] = useMaskRevealMap(maskOn);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [stepError, setStepError] = useState("");
  const prefilledRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/symptom-checks/catalog")
      .then((res) => {
        if (cancelled) return;
        const data = res.data;
        setCatalogState({ status: "ready", data });

        if (!prefilledRef.current && data) {
          prefilledRef.current = true;
          const areaParam = (searchParams.get("areas") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
          const topicParam = (searchParams.get("topics") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
          const validAreaIds = new Set((data.areas ?? []).map((a) => a.id));
          const validTopicIds = new Set((data.topics ?? []).map((t) => t.id));
          const areas = areaParam.filter((id) => validAreaIds.has(id)).slice(0, MAX_PRIMARY_AREAS);
          const topics = topicParam.filter((id) => validTopicIds.has(id)).slice(0, MAX_SELECTED_TOPICS);

          if (areas.length > 0) setSelectedAreas(areas);
          if (topics.length > 0) {
            setSelectedTopics(topics);
            if (areas.length === 0) {
              const derivedAreas = Array.from(
                new Set((data.topics ?? []).filter((t) => topics.includes(t.id)).map((t) => t.area)),
              ).slice(0, MAX_PRIMARY_AREAS);
              setSelectedAreas(derivedAreas);
            }
            setStep(2);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setCatalogState({ status: "error", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, searchParams]);

  const catalog = catalogState.data;

  const availableTopics = useMemo(
    () => topicsForAreas(catalog, selectedAreas),
    [catalog, selectedAreas],
  );
  const quickEmergencies = useMemo(
    () => collectQuickEmergencies(catalog, selectedAreas),
    [catalog, selectedAreas],
  );
  const activeTopicObjects = useMemo(() => {
    const picked = new Set(selectedTopics);
    return (catalog?.topics ?? []).filter((t) => picked.has(t.id));
  }, [catalog, selectedTopics]);

  const applyPrunedSelections = (nextAreas, nextTopicIds) => {
    const pruned = pruneStep2Selections(catalog, nextAreas, nextTopicIds, emergencyIds, urgentIds);
    if (pruned.emergencyIds.length !== emergencyIds.length) {
      setEmergencyIds(pruned.emergencyIds);
      if (pruned.emergencyIds.length === 0 && emergencyMode === "picked") {
        setEmergencyMode("idle");
      }
    }
    if (pruned.urgentIds.length !== urgentIds.length) {
      setUrgentIds(pruned.urgentIds);
      if (pruned.urgentIds.length === 0 && urgentMode === "picked") {
        setUrgentMode("idle");
      }
    }
  };

  const handleToggleArea = (areaId) => {
    setStepError("");
    const nextAreas = toggleAreaSelection(selectedAreas, areaId, MAX_PRIMARY_AREAS);
    if (nextAreas === selectedAreas) return;
    const allowedTopics = new Set(topicsForAreas(catalog, nextAreas).map((t) => t.id));
    const nextTopicIds = selectedTopics.filter((id) => allowedTopics.has(id));
    setSelectedAreas(nextAreas);
    setSelectedTopics(nextTopicIds);
    applyPrunedSelections(nextAreas, nextTopicIds);
  };

  const handleToggleTopic = (topicId) => {
    setStepError("");
    const nextTopicIds = toggleTopicSelection(selectedTopics, topicId, MAX_SELECTED_TOPICS);
    if (nextTopicIds === selectedTopics) return;
    setSelectedTopics(nextTopicIds);
    applyPrunedSelections(selectedAreas, nextTopicIds);
  };

  const toggleEmergencyItem = (id) => {
    setSubmitError("");
    setEmergencyIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setEmergencyMode(next.length > 0 ? "picked" : "idle");
      return next;
    });
  };

  const toggleUrgentItem = (id) => {
    setSubmitError("");
    setUrgentIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setUrgentMode(next.length > 0 ? "picked" : "idle");
      return next;
    });
  };

  const submitCheck = async ({ shortCircuit = false, overrideEmergencyIds = null } = {}) => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");

    const finalEmergencyIds = overrideEmergencyIds ?? emergencyIds;

    try {
      const res = await axios.post("/symptom-checks", {
        checked_date: localYmd(),
        area_ids: selectedAreas,
        topic_ids: selectedTopics,
        emergency_check_ids: finalEmergencyIds,
        urgent_check_ids: shortCircuit ? [] : urgentIds,
        emergency_not_sure: !shortCircuit && emergencyMode === "not_sure",
        urgent_not_sure: !shortCircuit && urgentMode === "not_sure",
        emergency_short_circuit: shortCircuit,
        duration: shortCircuit ? null : duration,
        severity: shortCircuit ? null : severity,
        trend: shortCircuit ? null : trend,
      });

      navigate(`/track/check/${res.data.id}`, {
        replace: true,
        state: { initialCheck: res.data },
      });
    } catch {
      setSubmitError(v2Tr(v2Text.wizardSubmitError, lang));
      setSubmitting(false);
    }
  };

  const proceedToStep2 = () => {
    if (selectedTopics.length === 0) {
      setStepError(v2Tr(v2Text.pickAtLeastOneTopic, lang));
      return;
    }
    setStepError("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const maxAreasReached = selectedAreas.length >= MAX_PRIMARY_AREAS;
  const maxTopicsReached = selectedTopics.length >= MAX_SELECTED_TOPICS;
  const emergencyTriggered = hasEmergencyShortCircuit(emergencyIds);

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[860px] font-display">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (step === 2 ? setStep(1) : navigate("/track"))}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          {v2Tr(v2Text.wizardBack, lang)}
        </button>

        <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} compact />
      </div>

      {catalogState.status === "loading" && (
        <div className="mt-6 space-y-4">
          <p className="sr-only" role="status">{v2Tr(v2Text.loading, lang)}</p>
          <div aria-hidden="true" className="h-36 animate-pulse rounded-3xl bg-white motion-reduce:animate-none" />
          <div aria-hidden="true" className="grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-3xl bg-white motion-reduce:animate-none" />
            ))}
          </div>
        </div>
      )}

      {catalogState.status === "error" && (
        <div role="alert" className="mt-6 rounded-3xl border border-line bg-white p-8 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
            <WifiOff size={30} aria-hidden="true" />
          </span>
          <p className={`mt-4 text-lg font-bold text-ink ${leading}`}>{v2Tr(v2Text.wizardLoadError, lang)}</p>
          <button
            type="button"
            onClick={() => {
              setCatalogState({ status: "loading", data: null });
              setReloadKey((k) => k + 1);
            }}
            className={`${btnSecondary} mt-5`}
          >
            <RotateCcw size={20} aria-hidden="true" />
            {v2Tr(v2Text.retry, lang)}
          </button>
        </div>
      )}

      {catalogState.status === "ready" && catalog && step === 1 && (
        <div className="mt-6 space-y-8">
          {/* Quick emergency short-circuit trigger */}
          <div className="rounded-3xl border border-[#F5C2C2] bg-[#FFF5F5] p-4 sm:p-5">
            <button
              type="button"
              data-testid="quick-emergency-toggle"
              onClick={() => setQuickOpen((o) => !o)}
              className="flex min-h-12 w-full items-center justify-between gap-3 text-left"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#DC2626] text-white">
                  <Siren size={22} aria-hidden="true" />
                </span>
                <span className={`font-bold text-[#7F1D1D] ${leading}`}>
                  {v2Tr(v2Text.quickEmergencyBtn, lang)}
                </span>
              </span>
              <ArrowRight
                size={20}
                className={`shrink-0 text-[#991B1B] transition-transform ${quickOpen ? "rotate-90" : ""}`}
                aria-hidden="true"
              />
            </button>

            {quickOpen && (
              <div className="mt-4 border-t border-[#F5C2C2] pt-4 space-y-3">
                <p className={`text-sm font-semibold text-[#7F1D1D] ${leading}`}>
                  {v2Tr(v2Text.quickEmergencyHint, lang)}
                </p>
                <div className="grid gap-2.5">
                  {(selectedAreas.length > 0 ? quickEmergencies : quickEmergencies.slice(0, 6)).map((item) => {
                    const key = `quick:${item.id}`;
                    const masked = shouldMaskSensitive(item.sensitive, maskOn, revealed, key);
                    const checked = emergencyIds.includes(item.id);
                    return (
                      <OptionRow
                        key={item.id}
                        checked={checked}
                        sensitive={item.sensitive}
                        maskOn={maskOn}
                        revealed={Boolean(revealed[key])}
                        onReveal={() => reveal(key)}
                        onToggle={() => toggleEmergencyItem(item.id)}
                        tone="red"
                        label={
                          masked
                            ? v2Tr(v2Text.privateAnswerLabel, lang)
                            : isMm
                              ? item.mm
                              : item.en
                        }
                      />
                    );
                  })}
                </div>
                {emergencyTriggered && (
                  <button
                    type="button"
                    disabled={submitting}
                    data-testid="quick-emergency-submit"
                    onClick={() => submitCheck({ shortCircuit: true })}
                    className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#DC2626] px-6 py-3 font-bold text-white shadow-sm transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
                  >
                    {submitting ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Siren size={20} aria-hidden="true" />}
                    {submitting ? v2Tr(v2Text.submitting, lang) : v2Tr(v2Text.immediateAlertBtn, lang)}
                  </button>
                )}
                {submitError && (
                  <p role="alert" className={`text-sm font-bold text-[#991B1B] ${leading}`}>{submitError}</p>
                )}
              </div>
            )}
          </div>

          {/* Step 1A: 8 Body Areas (cap 1-2) */}
          <section aria-labelledby="step1-area-title">
            <h1
              id="step1-area-title"
              className={`font-extrabold text-ink ${isMm ? "text-[1.6rem] leading-[1.55]" : "text-[1.9rem] leading-tight"}`}
            >
              {v2Tr(v2Text.wizardStep1Title, lang)}
            </h1>
            <p className={`mt-1.5 text-body ${leading}`}>
              {v2Tr(v2Text.wizardStep1Hint, lang, {
                max: formatNumber(MAX_PRIMARY_AREAS, lang),
                count: formatNumber(selectedAreas.length, lang),
              })}
            </p>
            {maxAreasReached && (
              <p className={`mt-2 text-sm font-semibold text-brand-800 ${leading}`}>
                {v2Tr(v2Text.wizardMaxReached, lang)}
              </p>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(catalog.areas ?? []).map((area) => {
                const Icon = AREA_ICONS[area.id] ?? Activity;
                const picked = selectedAreas.includes(area.id);
                const disabled = !picked && maxAreasReached;
                const revealKey = `area:${area.id}`;
                const masked = shouldMaskSensitive(area.sensitive, maskOn, revealed, revealKey);

                return (
                  <button
                    key={area.id}
                    type="button"
                    data-testid={`area-card-${area.id}`}
                    aria-pressed={picked}
                    disabled={disabled}
                    onClick={() => {
                      if (masked && !picked) {
                        reveal(revealKey);
                        return;
                      }
                      handleToggleArea(area.id);
                    }}
                    className={`flex min-h-[4.5rem] w-full items-start gap-3.5 rounded-3xl border-2 p-4 text-left transition-all ${
                      picked
                        ? "border-brand-600 bg-brand-50 shadow-[0_10px_24px_-18px_rgba(11,122,62,0.55)]"
                        : disabled
                          ? "cursor-not-allowed border-line bg-[#F8FAF9] opacity-50"
                          : "border-line bg-white hover:border-brand-300 hover:bg-[#FAFDFB]"
                    }`}
                  >
                    <span
                      className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
                        picked ? "bg-brand-700 text-white" : "bg-[#F4F8F6] text-brand-700"
                      }`}
                    >
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-bold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
                        {masked ? v2Tr(v2Text.privateAnswerLabel, lang) : isMm ? area.label_mm : area.label_en}
                      </span>
                      {!masked && (
                        <span className={`mt-0.5 block text-sm text-body ${leading}`}>
                          {isMm ? area.hint_mm : area.hint_en}
                        </span>
                      )}
                    </span>
                    {picked && (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 1B: Topics inside chosen areas */}
          {selectedAreas.length > 0 && (
            <section aria-labelledby="step1-topic-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
              <h2 id="step1-topic-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                {v2Tr(v2Text.wizardTopicTitle, lang)}
              </h2>
              <p className={`mt-1 text-body ${leading}`}>
                {v2Tr(v2Text.wizardTopicHint, lang, {
                  max: formatNumber(MAX_SELECTED_TOPICS, lang),
                  count: formatNumber(selectedTopics.length, lang),
                })}
              </p>
              {maxTopicsReached && (
                <p className={`mt-2 text-sm font-semibold text-brand-800 ${leading}`}>
                  {v2Tr(v2Text.wizardTopicMaxReached, lang)}
                </p>
              )}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {availableTopics.map((topic) => {
                  const picked = selectedTopics.includes(topic.id);
                  const disabled = !picked && maxTopicsReached;
                  const key = `topic:${topic.id}`;
                  const masked = shouldMaskSensitive(topic.sensitive, maskOn, revealed, key);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      data-testid={`topic-card-${topic.id}`}
                      aria-pressed={picked}
                      disabled={disabled}
                      onClick={() => {
                        if (masked && !picked) {
                          reveal(key);
                          return;
                        }
                        handleToggleTopic(topic.id);
                      }}
                      className={`flex min-h-16 items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                        picked
                          ? "border-brand-600 bg-brand-50 text-brand-900"
                          : disabled
                            ? "cursor-not-allowed border-line bg-[#F8FAF9] opacity-50"
                            : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={`block font-bold ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
                          {masked ? v2Tr(v2Text.privateAnswerLabel, lang) : isMm ? topic.title_mm : topic.title_en}
                        </span>
                        {!masked && (
                          <span className={`mt-0.5 block text-sm text-body ${leading}`}>
                            {isMm ? topic.hint_mm : topic.hint_en}
                          </span>
                        )}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 ${
                          picked ? "border-brand-700 bg-brand-700 text-white" : "border-[#9FB3A8] bg-white"
                        }`}
                      >
                        {picked && <Check size={15} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {stepError && (
                <p role="alert" className={`mt-4 text-sm font-bold text-[#B91C1C] ${leading}`}>
                  {stepError}
                </p>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  data-testid="wizard-continue-btn"
                  onClick={proceedToStep2}
                  className={`${btnPrimary} w-full sm:w-auto`}
                >
                  {v2Tr(v2Text.continueToChecks, lang)}
                  <ArrowRight size={20} aria-hidden="true" />
                </button>
              </div>
            </section>
          )}
        </div>
      )}

      {catalogState.status === "ready" && catalog && step === 2 && (
        <div className="mt-6 space-y-6">
          <header>
            <h1 className={`font-extrabold text-ink ${isMm ? "text-[1.6rem] leading-[1.55]" : "text-[1.9rem] leading-tight"}`}>
              {v2Tr(v2Text.wizardStep2Title, lang)}
            </h1>
            <p className={`mt-1 text-body ${leading}`}>
              {activeTopicObjects
                .map((t) => (shouldMaskSensitive(t.sensitive, maskOn, revealed, `topic:${t.id}`) ? v2Tr(v2Text.privateCheckLabel, lang) : isMm ? t.title_mm : t.title_en))
                .join(isMm ? " · " : " · ")}
            </p>
          </header>

          {/* Card 1: Emergency Signs */}
          <section aria-labelledby="card1-title" className="rounded-3xl border border-[#F5C2C2] bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FEE2E2] text-[#B91C1C]">
                <AlertTriangle size={22} aria-hidden="true" />
              </span>
              <div>
                <h2 id="card1-title" className={`text-lg font-extrabold text-[#7F1D1D] ${isMm ? "leading-[1.6]" : ""}`}>
                  {v2Tr(v2Text.card1Title, lang)}
                </h2>
                <p className={`mt-0.5 text-sm text-body ${leading}`}>{v2Tr(v2Text.card1Hint, lang)}</p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {activeTopicObjects.map((topic) => {
                const items = topic.emergency_checks ?? [];
                if (items.length === 0) return null;
                const topicKey = `topic:${topic.id}`;
                const topicMasked = shouldMaskSensitive(topic.sensitive, maskOn, revealed, topicKey);
                return (
                  <div key={topic.id} className="space-y-2.5">
                    {activeTopicObjects.length > 1 && (
                      <h3 className={`text-sm font-bold text-[#7F1D1D] ${leading}`}>
                        {topicMasked ? v2Tr(v2Text.privateCheckLabel, lang) : isMm ? topic.title_mm : topic.title_en}
                      </h3>
                    )}
                    {items.map((item) => {
                      const itemSensitive = Boolean(item.sensitive || topic.sensitive);
                      const key = `em:${item.id}`;
                      const masked = shouldMaskSensitive(itemSensitive, maskOn, revealed, key);
                      return (
                        <OptionRow
                          key={item.id}
                          checked={emergencyIds.includes(item.id)}
                          sensitive={itemSensitive}
                          maskOn={maskOn}
                          revealed={Boolean(revealed[key])}
                          onReveal={() => reveal(key)}
                          onToggle={() => toggleEmergencyItem(item.id)}
                          tone="red"
                          label={masked ? v2Tr(v2Text.privateAnswerLabel, lang) : isMm ? item.mm : item.en}
                        />
                      );
                    })}
                  </div>
                );
              })}

              <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="emergency-none-btn"
                  aria-pressed={emergencyMode === "none"}
                  onClick={() => {
                    setEmergencyIds([]);
                    setEmergencyMode("none");
                  }}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-4 font-bold transition-colors ${
                    emergencyMode === "none"
                      ? "border-brand-600 bg-brand-50 text-brand-900"
                      : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                  }`}
                >
                  {emergencyMode === "none" && <Check size={18} aria-hidden="true" />}
                  {v2Tr(v2Text.noneOfThese, lang)}
                </button>
                <button
                  type="button"
                  data-testid="emergency-notsure-btn"
                  aria-pressed={emergencyMode === "not_sure"}
                  onClick={() => {
                    setEmergencyIds([]);
                    setEmergencyMode("not_sure");
                  }}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-4 font-bold transition-colors ${
                    emergencyMode === "not_sure"
                      ? "border-[#D97706] bg-[#FFFBEB] text-[#78350F]"
                      : "border-line bg-[#FAFDFB] text-ink hover:border-[#D97706]"
                  }`}
                >
                  <HelpCircle size={18} aria-hidden="true" />
                  {v2Tr(v2Text.notSure, lang)}
                </button>
              </div>
            </div>

            {emergencyTriggered && (
              <div
                role="alert"
                data-testid="immediate-emergency-box"
                className="mt-5 rounded-2xl border-2 border-[#DC2626] bg-[#FEF2F2] p-4 sm:p-5"
              >
                <p className={`text-lg font-extrabold text-[#7F1D1D] ${leading}`}>
                  {v2Tr(v2Text.immediateAlertTitle, lang)}
                </p>
                <p className={`mt-1 text-sm text-[#7F1D1D] ${leading}`}>
                  {v2Tr(v2Text.immediateAlertBody, lang)}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    data-testid="immediate-emergency-submit"
                    onClick={() => submitCheck({ shortCircuit: true })}
                    className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#DC2626] px-6 py-3 font-bold text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Siren size={20} aria-hidden="true" />}
                    {submitting ? v2Tr(v2Text.submitting, lang) : v2Tr(v2Text.immediateAlertBtn, lang)}
                  </button>
                  {EMERGENCY_HELP_ENABLED && (
                    <Link
                      to="/emergency"
                      data-testid="wizard-emergency-link"
                      className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full border-2 border-[#DC2626] bg-white px-5 py-3 font-bold text-[#991B1B] transition-colors hover:bg-[#FEE2E2] sm:w-auto"
                    >
                      <Phone size={19} aria-hidden="true" />
                      {eTr(eText.ctaButton, lang)}
                    </Link>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Cards 2 & 3 only when no emergency sign is picked */}
          {!emergencyTriggered && (
            <>
              <section aria-labelledby="card2-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
                <h2 id="card2-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                  {v2Tr(v2Text.card2Title, lang)}
                </h2>
                <div className="mt-4 space-y-4">
                  {activeTopicObjects.map((topic) => {
                    const items = topic.urgent_checks ?? [];
                    if (items.length === 0) return null;
                    const topicKey = `topic:${topic.id}`;
                    const topicMasked = shouldMaskSensitive(topic.sensitive, maskOn, revealed, topicKey);
                    return (
                      <div key={topic.id} className="space-y-2.5">
                        {activeTopicObjects.length > 1 && (
                          <h3 className={`text-sm font-bold text-ink ${leading}`}>
                            {topicMasked ? v2Tr(v2Text.privateCheckLabel, lang) : isMm ? topic.title_mm : topic.title_en}
                          </h3>
                        )}
                        {items.map((item) => {
                          const itemSensitive = Boolean(item.sensitive || topic.sensitive);
                          const key = `urg:${item.id}`;
                          const masked = shouldMaskSensitive(itemSensitive, maskOn, revealed, key);
                          return (
                            <OptionRow
                              key={item.id}
                              checked={urgentIds.includes(item.id)}
                              sensitive={itemSensitive}
                              maskOn={maskOn}
                              revealed={Boolean(revealed[key])}
                              onReveal={() => reveal(key)}
                              onToggle={() => toggleUrgentItem(item.id)}
                              tone="amber"
                              label={masked ? v2Tr(v2Text.privateAnswerLabel, lang) : isMm ? item.mm : item.en}
                            />
                          );
                        })}
                      </div>
                    );
                  })}

                  <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
                    <button
                      type="button"
                      data-testid="urgent-none-btn"
                      aria-pressed={urgentMode === "none"}
                      onClick={() => {
                        setUrgentIds([]);
                        setUrgentMode("none");
                      }}
                      className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-4 font-bold transition-colors ${
                        urgentMode === "none"
                          ? "border-brand-600 bg-brand-50 text-brand-900"
                          : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                      }`}
                    >
                      {urgentMode === "none" && <Check size={18} aria-hidden="true" />}
                      {v2Tr(v2Text.noneOfThese, lang)}
                    </button>
                    <button
                      type="button"
                      data-testid="urgent-notsure-btn"
                      aria-pressed={urgentMode === "not_sure"}
                      onClick={() => {
                        setUrgentIds([]);
                        setUrgentMode("not_sure");
                      }}
                      className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-4 font-bold transition-colors ${
                        urgentMode === "not_sure"
                          ? "border-[#D97706] bg-[#FFFBEB] text-[#78350F]"
                          : "border-line bg-[#FAFDFB] text-ink hover:border-[#D97706]"
                      }`}
                    >
                      <HelpCircle size={18} aria-hidden="true" />
                      {v2Tr(v2Text.notSure, lang)}
                    </button>
                  </div>
                </div>
              </section>

              <section aria-labelledby="card3-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6 space-y-5">
                <h2 id="card3-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                  {v2Tr(v2Text.card3Title, lang)}
                </h2>

                <div>
                  <p className={`text-sm font-bold text-ink ${leading}`}>{v2Tr(v2Text.durationLabel, lang)}</p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {(catalog.context_options?.duration ?? []).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={duration === opt.id}
                        onClick={() => setDuration(opt.id)}
                        className={`min-h-12 rounded-2xl border-2 px-4 py-2.5 text-left font-semibold transition-colors ${
                          duration === opt.id
                            ? "border-brand-600 bg-brand-50 text-brand-900"
                            : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                        }`}
                      >
                        {isMm ? opt.mm : opt.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className={`text-sm font-bold text-ink ${leading}`}>{v2Tr(v2Text.severityLabel, lang)}</p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                    {(catalog.context_options?.severity ?? []).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={severity === opt.id}
                        onClick={() => setSeverity(opt.id)}
                        className={`min-h-12 rounded-2xl border-2 px-4 py-2.5 font-semibold transition-colors ${
                          severity === opt.id
                            ? "border-brand-600 bg-brand-50 text-brand-900"
                            : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                        }`}
                      >
                        {isMm ? opt.mm : opt.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className={`text-sm font-bold text-ink ${leading}`}>{v2Tr(v2Text.trendLabel, lang)}</p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {(catalog.context_options?.trend ?? []).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={trend === opt.id}
                        onClick={() => setTrend(opt.id)}
                        className={`min-h-12 rounded-2xl border-2 px-4 py-2.5 text-left font-semibold transition-colors ${
                          trend === opt.id
                            ? "border-brand-600 bg-brand-50 text-brand-900"
                            : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                        }`}
                      >
                        {isMm ? opt.mm : opt.en}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {submitError && (
                <p role="alert" className={`rounded-2xl border border-[#F5C2C2] bg-[#FFF5F5] p-4 font-semibold text-[#991B1B] ${leading}`}>
                  {submitError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setStep(1)} className={btnSecondary}>
                  <ArrowLeft size={19} aria-hidden="true" />
                  {v2Tr(v2Text.wizardBack, lang)}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  data-testid="wizard-submit-btn"
                  onClick={() => submitCheck({ shortCircuit: false })}
                  className={`${btnPrimary} w-full sm:w-auto`}
                >
                  {submitting && <Loader2 size={20} className="animate-spin" aria-hidden="true" />}
                  {submitting ? v2Tr(v2Text.submitting, lang) : v2Tr(v2Text.submitCheck, lang)}
                  {!submitting && <ArrowRight size={20} aria-hidden="true" />}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
