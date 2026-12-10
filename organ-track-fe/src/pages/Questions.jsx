import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  ClipboardCheck,
  Grid3x3,
  House,
  Info,
  Loader2,
  RotateCcw,
  Save,
  Send,
} from "lucide-react";
import axios from "../api/axios";
import { useOrgan } from "../context/OrganContext";
import { useUser } from "../context/UserContext";
import { draftMatchesGender } from "../utils/draftStorage";
import { LanguageToggle } from "../components/landing/LandingHeader";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { formatNumber } from "../components/landing/content";
import {
  Dialog,
  NotSureButton,
  OptionList,
  ProgressHeader,
  QuestionMap,
  QuestionSkeleton,
  StatusCard,
} from "../components/questions/QuestionParts";
import { organVisual } from "../components/questions/organVisuals";
import { qText, tr } from "../components/questions/questionsText";

gsap.registerPlugin(useGSAP);

// After choosing a single answer, move on by itself so the choice is still
// visible for a moment first. Set to 0 to turn it off.
const AUTO_ADVANCE_MS = 0;
const UNKNOWN_VALUE = "__unknown__";

function hasAnswer(question, value) {
  if (value === UNKNOWN_VALUE) return true;
  if (value === undefined || value === null) return false;
  if (question.question_type === "multiple") return Array.isArray(value) && value.length > 0;
  return true;
}

/**
 * Question page for the daily check-in (/questions/daily) and the symptom
 * checker (/questions/:organId). Drafts, submission and the 409 "already
 * submitted today" case behave as before; only the presentation changed.
 */
export default function Questions() {
  const { user } = useUser();
  const userId = user?.id;
  const gender = user?.gender;
  const [lang, setLang] = useState(user?.language_preference === "Bur" ? "mm" : "en");
  const isMm = lang === "mm";

  const { organId } = useParams();
  const { organ, setOrgan } = useOrgan();
  const navigate = useNavigate();
  const isDaily = organId === "daily";
  const isOrgan = Boolean(organId) && !isDaily;

  const [questions, setQuestions] = useState([]);
  const [organName, setOrganName] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [pendingDraft, setPendingDraft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  // null | "submitted" | "already"
  const [outcome, setOutcome] = useState(null);
  const [notice, setNotice] = useState(null); // { type: "unanswered", count } | { type: "error" }

  const cardRef = useRef(null);
  const directionRef = useRef(1);
  const advanceTimer = useRef(null);

  const getDraftKey = useCallback(
    (id) => {
      if (!userId) return null;
      if (id === "daily") return `draft_daily_user_${userId}`;
      if (id) return `draft_organ_${id}_user_${userId}`;
      return null;
    },
    [userId],
  );

  // Restore organ if refreshed
  useEffect(() => {
    if (!organ && organId) {
      const numericId = Number(organId);
      if (!isNaN(numericId)) setOrgan(numericId);
    }
  }, [organ, organId, setOrgan]);

  // Offer a saved draft (same rules as before: daily drafts only count today).
  const findDraft = useCallback(() => {
    const draftKey = getDraftKey(organId);
    if (!draftKey) return null;
    const saved = localStorage.getItem(draftKey);
    if (!saved) return null;
    try {
      const parsed = JSON.parse(saved);
      if (isDaily) {
        const draftDate = new Date(parsed.timestamp);
        const today = new Date();
        if (
          draftDate.getFullYear() !== today.getFullYear() ||
          draftDate.getMonth() !== today.getMonth() ||
          draftDate.getDate() !== today.getDate()
        ) {
          localStorage.removeItem(draftKey);
          return null;
        }
        if (parsed.userId && parsed.userId !== userId) return null;
        // Saved for the other gender: those questions are no longer asked.
        if (!draftMatchesGender(parsed, gender)) return null;
      }
      return parsed.answers && Object.keys(parsed.answers).length > 0 ? parsed : null;
    } catch {
      return null;
    }
  }, [getDraftKey, organId, isDaily, userId, gender]);

  // Load the questions, then look for a draft.
  useEffect(() => {
    if (!isOrgan && !isDaily) {
      navigate("/");
      return undefined;
    }
    let cancelled = false;
    (async () => {
      try {
        const response = await axios.get(isDaily ? "/daily-questions" : `/organs/${organId}`);
        if (cancelled) return;
        setQuestions(response.data.questions ?? []);
        if (isOrgan) setOrganName(response.data.organ_name ?? "");
        setPendingDraft(findDraft());
      } catch {
        if (!cancelled) navigate(isDaily ? "/checkin" : "/track");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [organId, isDaily, isOrgan, navigate, findDraft]);

  // Save a draft whenever answers or position change (unchanged format).
  useEffect(() => {
    if (!organId || questions.length === 0 || outcome) return;
    const draftKey = getDraftKey(organId);
    if (!draftKey) return;

    const anyAnswer = Object.values(answers).some((val) =>
      Array.isArray(val) ? val.length > 0 : val !== null && val !== undefined,
    );
    if (!anyAnswer) {
      // Do not wipe a saved draft while the resume dialog is still open.
      if (!pendingDraft) localStorage.removeItem(draftKey);
      return;
    }

    localStorage.setItem(
      draftKey,
      JSON.stringify({
        organId,
        organName,
        answers,
        currentIndex,
        version: 1,
        timestamp: Date.now(),
        ...(isDaily && { userId, gender }),
      }),
    );
  }, [answers, currentIndex, organId, questions, organName, getDraftKey, isDaily, userId, gender, outcome, pendingDraft]);

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  const total = questions.length;
  const currentQuestion = questions[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === total - 1;
  const answeredCount = questions.filter((q) => hasAnswer(q, answers[q.id])).length;

  const goTo = useCallback(
    (index) => {
      clearTimeout(advanceTimer.current);
      if (index < 0 || index >= total || index === currentIndex) return;
      directionRef.current = index > currentIndex ? 1 : -1;
      setCurrentIndex(index);
    },
    [total, currentIndex],
  );

  // ← / → keys move between questions on a keyboard.
  useEffect(() => {
    if (loading || outcome || pendingDraft || submitting) return undefined;
    const onKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      // Arrow keys on a focused answer already move between that question's answers.
      if (["INPUT", "SELECT", "TEXTAREA"].includes(event.target?.tagName)) return;
      if (event.key === "ArrowRight") goTo(currentIndex + 1);
      if (event.key === "ArrowLeft") goTo(currentIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loading, outcome, pendingDraft, submitting, currentIndex, goTo]);

  // Gentle slide between questions, in the direction of travel.
  useGSAP(
    () => {
      if (!cardRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          cardRef.current,
          { autoAlpha: 0, x: 18 * directionRef.current },
          { autoAlpha: 1, x: 0, duration: 0.28, ease: "power2.out", clearProps: "transform" },
        );
      });
    },
    { dependencies: [currentIndex] },
  );

  const handleSelect = (question, optionId) => {
    setNotice(null);
    setAnswers((prev) => {
      const current = prev[question.id];
      if (question.question_type === "multiple") {
        const arr = Array.isArray(current) ? current : [];
        return {
          ...prev,
          [question.id]: arr.includes(optionId) ? arr.filter((id) => id !== optionId) : [...arr, optionId],
        };
      }
      return { ...prev, [question.id]: optionId };
    });

    if (AUTO_ADVANCE_MS > 0 && question.question_type !== "multiple" && currentIndex < total - 1) {
      clearTimeout(advanceTimer.current);
      const from = currentIndex;
      advanceTimer.current = setTimeout(() => {
        directionRef.current = 1;
        setCurrentIndex((idx) => (idx === from ? idx + 1 : idx));
      }, AUTO_ADVANCE_MS);
    }
  };

  const handleToggleUnknown = (question) => {
    setNotice(null);
    setAnswers((prev) => {
      if (prev[question.id] === UNKNOWN_VALUE) {
        const next = { ...prev };
        delete next[question.id];
        return next;
      }
      return { ...prev, [question.id]: UNKNOWN_VALUE };
    });
  };

  const clearDraft = () => {
    const draftKey = getDraftKey(organId);
    if (draftKey) localStorage.removeItem(draftKey);
  };

  const handleSubmit = async () => {
    setNotice(null);
    const unanswered = questions.filter((q) => !hasAnswer(q, answers[q.id]));
    if (unanswered.length > 0) {
      setNotice({ type: "unanswered", count: unanswered.length });
      goTo(questions.indexOf(unanswered[0]));
      return;
    }

    const payload = {
      // Only the questions asked now: a leftover draft answer to a question
      // that is no longer shown (e.g. after a gender change) is never sent.
      answers: questions.map((q) => {
        const val = answers[q.id];
        if (val === UNKNOWN_VALUE) {
          return { question_id: q.id, status: "unknown" };
        }
        return {
          question_id: q.id,
          option_ids: val,
        };
      }),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };

    setSubmitting(true);
    if (isDaily) {
      try {
        const response = await axios.post("/submit-daily", payload);
        // The progress card (ReportBubble) follows this report and records its start time.
        localStorage.setItem("pendingReportId", response.data.health_report_id);
        window.dispatchEvent(new Event("pendingReportChanged"));
        clearDraft();
        setOutcome("submitted");
      } catch (err) {
        if (err.response?.status === 409) {
          // Today's check-in already exists: follow its progress instead.
          const { health_report_id, status } = err.response.data ?? {};
          if (health_report_id && status !== "completed") {
            localStorage.setItem("pendingReportId", health_report_id);
            window.dispatchEvent(new Event("pendingReportChanged"));
          }
          clearDraft();
          setOutcome("already");
        } else {
          setNotice({ type: "error" });
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    try {
      const response = await axios.post("/submit-and-generate-report", payload);
      clearDraft();
      let data = response.data;
      if (typeof data === "string") data = JSON.parse(data.substring(data.indexOf("{")));
      const reportId = Object.values(data.report_ids || {})[0];
      navigate(`/thanks/syms/${reportId}`);
    } catch {
      setNotice({ type: "error" });
      setSubmitting(false);
    }
  };

  const handleResume = () => {
    setAnswers(pendingDraft.answers || {});
    directionRef.current = 1;
    setCurrentIndex(Math.min(pendingDraft.currentIndex || 0, Math.max(total - 1, 0)));
    setPendingDraft(null);
  };

  const handleStartOver = () => {
    clearDraft();
    setAnswers({});
    setCurrentIndex(0);
    setPendingDraft(null);
  };

  // ---------- Header ----------
  const organ_ = isOrgan ? organVisual(organName, lang) : null;
  const OrganIcon = organ_?.icon;
  const title = isDaily ? tr(qText.titleDaily, lang) : organ_?.label;
  const eyebrow = isDaily ? tr(qText.eyebrowDaily, lang) : tr(qText.eyebrowSymptom, lang);

  const header = (
    <>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          {tr(qText.back, lang)}
        </button>
        <LanguageToggle lang={lang} setLang={setLang} label={tr(qText.language, lang)} />
      </div>

      <div className="mt-6 flex items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-line bg-white shadow-sm">
          {isDaily && <ClipboardCheck size={30} className="text-brand-700" aria-hidden="true" />}
          {organ_?.image && <img src={organ_.image} alt="" width="48" height="48" className="h-12 w-12 object-contain" />}
          {OrganIcon && <OrganIcon size={30} className="text-brand-700" aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">{eyebrow}</p>
          <h1
            className={`font-extrabold text-ink ${isMm ? "text-[1.6rem] leading-[1.5]" : "text-[1.9rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]"}`}
          >
            {title || " "}
          </h1>
        </div>
      </div>
    </>
  );

  // ---------- Page ----------
  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1080px] font-display">
      {header}

      <div className="mt-8">
        {loading && (
          <>
            <p className="sr-only" role="status">
              {tr(qText.loading, lang)}
            </p>
            <div className="max-w-2xl">
              <QuestionSkeleton />
            </div>
          </>
        )}

        {!loading && outcome === "submitted" && (
          <StatusCard icon={CircleCheck} title={tr(qText.successTitle, lang)} text={tr(qText.successText, lang)}>
            <button type="button" onClick={() => navigate("/")} className={btnPrimary} data-autofocus>
              <House size={20} aria-hidden="true" />
              {tr(qText.goHome, lang)}
            </button>
          </StatusCard>
        )}

        {!loading && outcome === "already" && (
          <StatusCard icon={Info} tone="info" title={tr(qText.alreadyTitle, lang)} text={tr(qText.alreadyText, lang)}>
            <button type="button" onClick={() => navigate("/")} className={btnPrimary}>
              <House size={20} aria-hidden="true" />
              {tr(qText.goHome, lang)}
            </button>
          </StatusCard>
        )}

        {!loading && !outcome && currentQuestion && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-8">
            <section aria-labelledby="question-title" className="min-w-0">
              <ProgressHeader lang={lang} index={currentIndex} total={total} answeredCount={answeredCount} />

              <div
                ref={cardRef}
                className="mt-6 rounded-3xl border border-line bg-white p-5 shadow-[0_24px_60px_-44px_rgba(15,45,34,0.5)] sm:p-8"
              >
                <fieldset>
                  <legend className="w-full">
                    <span
                      id="question-title"
                      className={`block font-bold text-ink ${isMm ? "text-[1.25rem] leading-[1.7]" : "text-[1.35rem] leading-snug sm:text-[1.5rem]"}`}
                    >
                      {isMm ? currentQuestion.question_text_mm : currentQuestion.question_text_en}
                    </span>
                    <span className="mt-2 block text-[0.95rem] text-muted">
                      {currentQuestion.question_type === "multiple" ? tr(qText.chooseMany, lang) : tr(qText.chooseOne, lang)}
                    </span>
                  </legend>

                  <OptionList
                    question={currentQuestion}
                    value={answers[currentQuestion.id]}
                    lang={lang}
                    onSelect={handleSelect}
                  />
                  {isOrgan && (
                    <NotSureButton
                      selected={answers[currentQuestion.id] === UNKNOWN_VALUE}
                      lang={lang}
                      onClick={() => handleToggleUnknown(currentQuestion)}
                    />
                  )}
                </fieldset>

                {notice && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 rounded-2xl border border-[#F5D58A] bg-[#FFF8E6] p-4 font-medium leading-relaxed text-[#7A4B00]"
                  >
                    <CircleAlert size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p>
                      {notice.type === "unanswered"
                        ? tr(qText.unanswered, lang, { n: formatNumber(notice.count, lang) })
                        : tr(isDaily ? qText.errorDaily : qText.errorSymptom, lang)}
                    </p>
                  </div>
                )}

                <div className="mt-7 flex gap-3">
                  <button
                    type="button"
                    onClick={() => goTo(currentIndex - 1)}
                    disabled={isFirst}
                    className={`${btnSecondary} flex-1 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:px-7`}
                  >
                    <ArrowLeft size={20} aria-hidden="true" />
                    {tr(qText.previous, lang)}
                  </button>
                  {isLast ? (
                    <button type="button" onClick={handleSubmit} disabled={submitting} className={`${btnPrimary} flex-1`}>
                      {notice?.type === "error" ? (
                        <RotateCcw size={20} aria-hidden="true" />
                      ) : (
                        <Send size={20} aria-hidden="true" />
                      )}
                      {notice?.type === "error" ? tr(qText.tryAgain, lang) : tr(qText.submit, lang)}
                    </button>
                  ) : (
                    <button type="button" onClick={() => goTo(currentIndex + 1)} className={`${btnPrimary} flex-1`}>
                      {tr(qText.next, lang)}
                      <ArrowRight size={20} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                <Save size={16} aria-hidden="true" />
                {tr(qText.savedNote, lang)}
              </p>

              {/* Phones and tablets: the question map folds away */}
              <details className="group mt-6 rounded-2xl border border-line bg-white lg:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-bold text-ink [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2">
                    <Grid3x3 size={20} className="text-brand-700" aria-hidden="true" />
                    {tr(qText.allQuestions, lang)}
                    <span className="font-medium text-muted">
                      ({formatNumber(answeredCount, lang)}/{formatNumber(total, lang)})
                    </span>
                  </span>
                  <ChevronDown size={20} className="transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="px-5 pb-5">
                  <p className="mb-3 text-sm text-muted">{tr(qText.mapHint, lang)}</p>
                  <QuestionMap
                    lang={lang}
                    questions={questions}
                    currentIndex={currentIndex}
                    isAnswered={(q) => hasAnswer(q, answers[q.id])}
                    onJump={goTo}
                  />
                </div>
              </details>
            </section>

            {/* Laptops: question map beside the card */}
            <aside className="hidden lg:sticky lg:top-8 lg:block">
              <div className="rounded-3xl border border-line bg-white p-5">
                <p className="font-bold text-ink">{tr(qText.allQuestions, lang)}</p>
                <p className="mb-4 mt-1 text-sm text-muted">{tr(qText.mapHint, lang)}</p>
                <QuestionMap
                  lang={lang}
                  questions={questions}
                  currentIndex={currentIndex}
                  isAnswered={(q) => hasAnswer(q, answers[q.id])}
                  onJump={goTo}
                  compact
                />
              </div>
            </aside>
          </div>
        )}
      </div>

      {pendingDraft && !loading && (
        <Dialog labelledBy="resume-title" describedBy="resume-text">
          <h2 id="resume-title" className="text-xl font-extrabold text-ink">
            {tr(qText.resumeTitle, lang)}
          </h2>
          <p id="resume-text" className="mt-3 text-lg leading-relaxed text-body">
            {tr(qText.resumeText, lang, {
              n: formatNumber(
                questions.filter((q) => hasAnswer(q, pendingDraft.answers?.[q.id])).length,
                lang,
              ),
              total: formatNumber(total, lang),
            })}
          </p>
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" onClick={handleStartOver} className={`${btnSecondary} sm:flex-1`}>
              <RotateCcw size={20} aria-hidden="true" />
              {tr(qText.startOver, lang)}
            </button>
            <button type="button" onClick={handleResume} className={`${btnPrimary} sm:flex-1`} data-autofocus>
              {tr(qText.resume, lang)}
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </Dialog>
      )}

      {submitting && (
        <Dialog labelledBy="sending-title">
          <div className="flex flex-col items-center text-center" role="status">
            <Loader2 size={44} className="animate-spin text-brand-700" aria-hidden="true" />
            <p id="sending-title" className="mt-5 text-lg font-semibold leading-relaxed text-ink">
              {isDaily ? tr(qText.sendingDaily, lang) : tr(qText.sendingSymptom, lang)}
            </p>
          </div>
        </Dialog>
      )}
    </div>
  );
}
