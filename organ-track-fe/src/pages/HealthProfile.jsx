import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CloudOff,
  House,
  Loader2,
  Lock,
  RefreshCw,
} from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { tr } from "../components/questions/questionsText";
import { ymd } from "../components/organ/organText";
import { MESSAGES, STEPS } from "../components/healthProfile/profileSchema";
import {
  cleanSection,
  firstUnsavedStep,
  isSectionVisible,
  readingErrors,
  stripPaths,
} from "../components/healthProfile/profileLogic";
import { pText } from "../components/healthProfile/profileText";
import StepFields from "../components/healthProfile/StepFields";
import ReviewStep from "../components/healthProfile/ReviewStep";
import ConsentSwitch from "../components/healthProfile/ConsentSwitch";

gsap.registerPlugin(useGSAP);

const REVIEW = STEPS.length; // ?step=9 is the review page
const DEBOUNCE_MS = 1000;
const RETRY_MS = [2000, 5000, 10000, 20000, 30000]; // stays far below the 60/min limit
const INVALID = '[aria-invalid="true"]';

function SaveLine({ state, lang }) {
  const look = {
    saving: [Loader2, "text-body", pText.saving, "animate-spin"],
    saved: [Check, "text-brand-700", pText.saved, ""],
    retrying: [CloudOff, "text-[#9B1C1C]", pText.retrying, ""],
    invalid: [CircleAlert, "text-[#9B1C1C]", pText.checkMarked, ""],
  }[state];
  const Icon = look?.[0];
  return (
    <span role="status" className="text-sm font-semibold">
      {look && (
        <span className={`inline-flex items-center gap-1.5 ${look[1]}`}>
          <Icon size={16} className={look[3]} aria-hidden="true" />
          {tr(look[2], lang)}
        </span>
      )}
    </span>
  );
}

/** /health-profile?step=N — the optional 9-step health profile, then a review page. */
export default function HealthProfile() {
  const navigate = useNavigate();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";
  const gender = user?.gender;
  const [searchParams, setSearchParams] = useSearchParams();

  const [load, setLoad] = useState("loading"); // loading | error | ready
  const [server, setServer] = useState(null); // last GET/PUT response
  const [local, setLocal] = useState({}); // unsaved answers per step
  const [saveState, setSaveState] = useState("idle");
  const [serverErrors, setServerErrors] = useState({}); // step -> {path: true}
  const [notice, setNotice] = useState(null); // null | "fixFirst" | "saveFailed"
  const [consent, setConsent] = useState({ busy: false, error: false, pending: null });
  const [finish, setFinish] = useState(null); // null | "saving" | "done"
  const contentRef = useRef(null);

  // Save engine state; read and written only in handlers, timers and effects.
  const engineRef = useRef({ local: {}, version: {}, flight: {}, timers: {}, retry: {}, server: null, mounted: true, save: null });

  const takeResponse = (data) => {
    engineRef.current.server = data;
    setServer(data);
  };

  const requestProfile = () =>
    api
      .get("/health-profile")
      .then((res) => {
        takeResponse(res.data);
        setLoad("ready");
      })
      .catch(() => setLoad("error"));

  useEffect(() => {
    requestProfile();
    // Load once on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Saving ----

  const stored = (key) => engineRef.current.local[key] ?? engineRef.current.server?.sections?.[key] ?? {};

  const clearRetry = (key) => {
    const r = engineRef.current.retry[key];
    if (r) clearTimeout(r.timer);
    delete engineRef.current.retry[key];
  };

  const retryLater = (key) => {
    const e = engineRef.current;
    const r = e.retry[key] ?? { attempt: 0, timer: null };
    clearTimeout(r.timer);
    const delay = RETRY_MS[Math.min(r.attempt, RETRY_MS.length - 1)];
    r.attempt += 1;
    r.timer = setTimeout(() => {
      r.timer = null;
      if (e.mounted) e.save?.(key);
    }, delay);
    e.retry[key] = r;
  };

  /** PUT one step if it has unsaved changes. One request per step at a time. Resolves true when saved. */
  const saveStep = (key) => {
    const e = engineRef.current;
    clearTimeout(e.timers[key]);
    if (e.flight[key]) return e.flight[key].then(() => saveStep(key));
    if (!(key in e.local)) return Promise.resolve(true);

    const version = e.version[key];
    let data = e.local[key];
    // Leave out readings the API would reject (the form marks them).
    if (key === "readings") data = stripPaths(data, Object.keys(readingErrors(data, ymd(new Date()))));
    const payload = cleanSection(key, data, { birthYear: stored("body").birth_year });

    setSaveState("saving");
    const request = api
      .put(`/health-profile/sections/${key}`, { data: payload })
      .then((res) => {
        takeResponse(res.data);
        clearRetry(key);
        if (e.version[key] === version) {
          const rest = { ...e.local };
          delete rest[key];
          e.local = rest;
          setLocal(rest);
        } else {
          schedule(key); // changed while saving
        }
        setSaveState("saved");
        return true;
      })
      .catch((err) => {
        const status = err.response?.status;
        if (status === 422) {
          const paths = Object.keys(err.response.data?.errors ?? { data: true }).map((p) => p.replace(/^data\./, ""));
          setServerErrors((all) => ({ ...all, [key]: Object.fromEntries(paths.map((p) => [p, true])) }));
          setSaveState("invalid");
          clearRetry(key);
        } else if (status !== 401) {
          setSaveState("retrying");
          retryLater(key);
        }
        return false;
      })
      .finally(() => {
        delete e.flight[key];
      });
    e.flight[key] = request;
    return request;
  };

  /** Autosave about a second after the last change, unless a retry is already waiting. */
  function schedule(key) {
    const e = engineRef.current;
    clearTimeout(e.timers[key]);
    if (e.retry[key]?.timer) return;
    e.timers[key] = setTimeout(() => {
      if (contentRef.current?.querySelector(INVALID)) setSaveState("invalid");
      else saveStep(key);
    }, DEBOUNCE_MS);
  }

  const flushAll = () => Promise.all(Object.keys(engineRef.current.local).map((key) => saveStep(key))).then((r) => r.every(Boolean));

  useEffect(() => {
    engineRef.current.save = saveStep;
  });

  // Stop timers when leaving the page; send what is still unsaved once.
  useEffect(() => {
    const e = engineRef.current;
    e.mounted = true;
    return () => {
      e.mounted = false;
      Object.values(e.timers).forEach(clearTimeout);
      Object.values(e.retry).forEach((r) => clearTimeout(r.timer));
      Object.keys(e.local).forEach((key) => e.save?.(key));
    };
  }, []);

  const edit = (key, updater) => {
    const e = engineRef.current;
    const prev = stored(key);
    const next = updater(prev);
    if (JSON.stringify(next) === JSON.stringify(prev)) return;
    e.local = { ...e.local, [key]: next };
    e.version[key] = (e.version[key] ?? 0) + 1;
    setLocal(e.local);
    setServerErrors((all) => {
      if (!all[key]) return all;
      const rest = { ...all };
      delete rest[key];
      return rest;
    });
    setNotice(null);
    schedule(key);
  };

  // ---- Steps ----

  const visibleSteps = STEPS.map((s, i) => i).filter((i) => isSectionVisible(STEPS[i].key, gender));
  const raw = searchParams.get("step");
  const asked = raw === null || raw === "" ? NaN : Number(raw);
  let step = null;
  if (server) {
    if (!Number.isInteger(asked) || asked < 0 || asked > REVIEW) step = firstUnsavedStep(server.section_dates, gender);
    else if (asked < REVIEW && !visibleSteps.includes(asked)) step = visibleSteps.find((i) => i > asked) ?? REVIEW;
    else step = asked;
  }

  // Put the opening step in the address, so Back in the browser works step by step.
  useEffect(() => {
    if (step !== null && String(step) !== raw) setSearchParams({ step: String(step) }, { replace: true });
  }, [step, raw, setSearchParams]);

  // Leaving a step (any way: buttons, browser back, Edit) saves its changes.
  const prevStepRef = useRef(null);
  useEffect(() => {
    const prev = prevStepRef.current;
    prevStepRef.current = step;
    if (prev !== null && prev !== step && prev < REVIEW) engineRef.current.save?.(STEPS[prev].key);
  }, [step]);

  // New step: back to the top, focus its heading (not on first load, so screen
  // readers hear the new step and keyboard users keep their place), and a short
  // fade. The fade uses opacity only: visibility: hidden would drop the focus.
  const headingRef = useRef(null);
  const firstStepRef = useRef(true);
  useGSAP(
    () => {
      if (step === null) return;
      window.scrollTo(0, 0);
      if (firstStepRef.current) firstStepRef.current = false;
      else headingRef.current?.focus({ preventScroll: true });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(contentRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform" });
      });
    },
    { dependencies: [step], scope: contentRef },
  );

  const goTo = (target) => {
    setNotice(null);
    setFinish(null);
    setSearchParams({ step: String(target) });
  };

  const nextOf = (i) => visibleSteps.find((v) => v > i) ?? REVIEW;
  const prevOf = (i) => [...visibleSteps].reverse().find((v) => v < i) ?? null;

  const leave = (target) => {
    const bad = contentRef.current?.querySelector(INVALID);
    if (bad) {
      setNotice("fixFirst");
      bad.focus();
      return;
    }
    goTo(target);
  };

  const finishLater = () =>
    flushAll().then((ok) => {
      if (ok) navigate("/");
      else setNotice("saveFailed");
    });

  const saveAll = () => {
    setFinish("saving");
    flushAll().then((ok) => {
      setFinish(ok ? "done" : null);
      setNotice(ok ? null : "saveFailed");
    });
  };

  const changeConsent = (next) => {
    setConsent({ busy: true, error: false, pending: next });
    api
      .put("/health-profile/consent", { consent: next })
      .then((res) => {
        takeResponse(res.data);
        setConsent({ busy: false, error: false, pending: null });
      })
      .catch(() => setConsent({ busy: false, error: true, pending: null }));
  };

  // ---- Render ----

  if (load !== "ready" || step === null) {
    return (
      <div data-lang={lang} className="mx-auto w-full max-w-[760px] font-display">
        {load === "error" ? (
          <div role="alert" className="rounded-3xl border border-line bg-white p-6 text-center sm:p-8">
            <CircleAlert size={32} className="mx-auto text-[#B91C1C]" aria-hidden="true" />
            <h1 className="mt-3 text-xl font-extrabold text-ink">{tr(pText.loadFailed, lang)}</h1>
            <p className="mt-2 text-body">{tr(pText.loadFailedText, lang)}</p>
            <button
              type="button"
              className={`${btnPrimary} mt-6`}
              onClick={() => {
                setLoad("loading");
                requestProfile();
              }}
            >
              <RefreshCw size={19} aria-hidden="true" />
              {tr(pText.tryAgain, lang)}
            </button>
          </div>
        ) : (
          <div role="status" aria-label={tr(pText.loading, lang)} className="space-y-4 motion-safe:animate-pulse">
            <div className="h-4 w-40 rounded-full bg-[#E3ECE7]" />
            <div className="h-2 w-full rounded-full bg-[#E3ECE7]" />
            <div className="h-9 w-3/4 rounded-xl bg-[#E3ECE7]" />
            <div className="h-48 rounded-3xl bg-white" />
            <div className="h-48 rounded-3xl bg-white" />
          </div>
        )}
      </div>
    );
  }

  const isReview = step === REVIEW;
  const stepDef = STEPS[step];
  const dataFor = (key) => local[key] ?? server.sections?.[key] ?? {};
  const birthYear = dataFor("body").birth_year;
  const pregnant = gender === "female" ? dataFor("sex_health").pregnant : undefined;
  const dueDate = server.sections?.sex_health?.due_date;
  const today = ymd(new Date());

  const position = isReview ? visibleSteps.length : visibleSteps.indexOf(step) + 1;
  const title = isReview ? pText.reviewTitle : (stepDef.titleByGender?.[gender] ?? stepDef.title);
  const hint = isReview ? pText.reviewText : stepDef.hint;
  const stepErrors = isReview ? {} : (serverErrors[stepDef.key] ?? {});
  const cross = !isReview && stepDef.key === "readings" ? readingErrors(dataFor("readings"), today) : {};
  const errorFor = (path) => {
    if (cross[path] === "diastolic") return tr(pText.errDiastolic, lang);
    if (cross[path] === "future") return tr(pText.errFuture, lang);
    return stepErrors[path] ? tr(pText.errServer, lang) : null;
  };
  const consentOn = consent.busy ? consent.pending : server.consent;
  const back = isReview ? visibleSteps[visibleSteps.length - 1] : prevOf(step);

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[760px] font-display">
      <header>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700 [[data-lang=mm]_&]:normal-case [[data-lang=mm]_&]:tracking-normal">
            {tr(pText.eyebrow, lang)}
          </p>
          <button
            type="button"
            onClick={finishLater}
            className="-mr-3 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-3 font-semibold text-body transition-colors hover:bg-brand-50 hover:text-ink"
          >
            <House size={18} aria-hidden="true" />
            {tr(pText.finishLater, lang)}
          </button>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
          <p className="flex min-h-12 flex-wrap items-center gap-x-3 font-semibold text-ink">
            <span>{isReview ? tr(pText.reviewStep, lang) : tr(pText.stepOf, lang, { n: position, total: visibleSteps.length })}</span>
            <SaveLine state={saveState} lang={lang} />
          </p>
          {!isReview && (
            <button
              type="button"
              onClick={() => goTo(nextOf(step))}
              className="-mr-3 inline-flex min-h-12 items-center gap-1 rounded-full px-3 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
            >
              {tr(pText.skip, lang)}
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <div aria-hidden="true" className="mt-2 flex gap-1.5">
          {visibleSteps.map((i, n) => (
            <span
              key={i}
              className={`h-2 flex-1 rounded-full transition-colors ${
                n + 1 < position || isReview ? "bg-brand-600" : n + 1 === position ? "bg-brand-300" : "bg-[#E3ECE7]"
              }`}
            />
          ))}
        </div>
      </header>

      <div ref={contentRef} className="mt-6">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className={`font-extrabold text-ink ${
            isMm ? "text-[1.6rem] leading-[1.55]" : "text-[1.9rem] leading-tight tracking-[-0.02em] sm:text-[2.3rem]"
          }`}
        >
          {tr(title, lang)}
        </h1>
        {hint && <p className="mt-2 text-lg leading-relaxed text-body">{tr(hint, lang)}</p>}
        <p className="mt-4 flex items-start gap-3 rounded-2xl bg-brand-50 p-4 leading-relaxed text-brand-900">
          <Lock size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{tr(MESSAGES.stepNote, lang)}</span>
        </p>

        <div className="mt-6">
          {isReview ? (
            <ReviewStep
              sections={Object.fromEntries(STEPS.map((s) => [s.key, dataFor(s.key)]))}
              sectionDates={server.section_dates}
              lang={lang}
              gender={gender}
              birthYear={birthYear}
              pregnant={pregnant}
              dueDate={dueDate}
              onEdit={goTo}
            />
          ) : (
            <StepFields
              key={stepDef.key}
              step={stepDef}
              data={dataFor(stepDef.key)}
              onChange={(updater) => edit(stepDef.key, updater)}
              lang={lang}
              gender={gender}
              birthYear={birthYear}
              pregnant={pregnant}
              dueDate={dueDate}
              errorFor={errorFor}
              today={today}
            />
          )}
        </div>

        {(step === visibleSteps[0] || isReview) && (
          <div className="mt-5">
            <ConsentSwitch consent={consentOn} onChange={changeConsent} busy={consent.busy} error={consent.error} />
          </div>
        )}

        {Object.keys(stepErrors).length > 0 && (
          <p role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-[#F5C2C2] bg-[#FDF0F0] p-4 font-medium text-[#9B1C1C]">
            <CircleAlert size={22} className="shrink-0" aria-hidden="true" />
            {tr(pText.errStep, lang)}
          </p>
        )}
        {notice && (
          <p role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-[#F5C2C2] bg-[#FDF0F0] p-4 font-medium text-[#9B1C1C]">
            <CircleAlert size={22} className="shrink-0" aria-hidden="true" />
            {tr(notice === "fixFirst" ? pText.fixFirst : pText.saveFailed, lang)}
          </p>
        )}

        {finish === "done" ? (
          <div role="status" className="mt-6 rounded-3xl border border-brand-200 bg-brand-50 p-6 text-center sm:p-8">
            <CircleCheck size={40} className="mx-auto text-brand-700" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-extrabold text-ink">{tr(pText.doneTitle, lang)}</h2>
            <p className="mt-2 text-body">{tr(pText.doneText, lang)}</p>
            <button type="button" onClick={() => navigate("/")} className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
              <House size={19} aria-hidden="true" />
              {tr(pText.goHome, lang)}
            </button>
          </div>
        ) : (
          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            {back !== null ? (
              <button type="button" onClick={() => leave(back)} className={`${btnSecondary} sm:min-w-40`}>
                <ArrowLeft size={19} aria-hidden="true" />
                {tr(pText.back, lang)}
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}
            {isReview ? (
              <button type="button" onClick={saveAll} disabled={finish === "saving"} className={`${btnPrimary} disabled:opacity-70 sm:min-w-40`}>
                {finish === "saving" ? <Loader2 size={19} className="animate-spin" aria-hidden="true" /> : <Check size={19} aria-hidden="true" />}
                {tr(pText.save, lang)}
              </button>
            ) : (
              <button type="button" onClick={() => leave(nextOf(step))} className={`${btnPrimary} sm:min-w-40`}>
                {tr(nextOf(step) === REVIEW ? pText.toReview : pText.next, lang)}
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
