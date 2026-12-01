import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronRight, Circle, CircleAlert, CircleCheck, LoaderCircle, RotateCcw, X } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { tr } from "./questions/questionsText";
import { rText, localDigits } from "./report/reportText";
import { closeAction, ensureStartedAt, pollDecision, reportProgress, STARTED_AT_KEY } from "./report/reportProgress";

const POLL_MS = 3000;
// Only used to notice when the "taking longer" time has passed.
const TICK_MS = 30000;
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

const startTimeFor = (id) => (id ? ensureStartedAt(id, localStorage, Date.now()) : null);

/**
 * Floating card that follows the daily report while the AI prepares it
 * (GET /report-status/{id}). Shown whenever localStorage.pendingReportId is set.
 */
export default function ReportBubble() {
  const navigate = useNavigate();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const t = (key, values) => tr(rText[key], lang, values);
  // Burmese script needs more line height than Latin, or wrapped lines touch.
  const lead = lang === "mm" ? "leading-relaxed" : "leading-snug";

  const [reportId, setReportId] = useState(() => localStorage.getItem("pendingReportId"));
  const [status, setStatus] = useState(undefined);
  const [startedAt, setStartedAt] = useState(() => startTimeFor(localStorage.getItem("pendingReportId")));
  const [now, setNow] = useState(() => Date.now());
  const [pollKey, setPollKey] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [confirmHide, setConfirmHide] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState(false);

  const rootRef = useRef(null);
  const mainButtonRef = useRef(null);
  const panelTitleRef = useRef(null);
  const panelId = useId();

  const view = reportProgress(status, startedAt, now);
  const working = view.stage === "working";

  // A new report id (submit, retry elsewhere, logout): start fresh.
  useEffect(() => {
    const onChange = () => {
      const id = localStorage.getItem("pendingReportId");
      setReportId(id);
      setStatus(undefined);
      setStartedAt(startTimeFor(id));
      setNow(Date.now());
      setPanelOpen(false);
      setHidden(false);
      setConfirmHide(false);
      setRetryError(false);
    };
    window.addEventListener("pendingReportChanged", onChange);
    return () => window.removeEventListener("pendingReportChanged", onChange);
  }, []);

  // Ask the server every few seconds until the report is completed or failed.
  useEffect(() => {
    if (!reportId) return undefined;
    let stopped = false;
    let timer;
    const poll = async () => {
      let httpStatus = null;
      let nextStatus;
      try {
        const res = await axios.get(`/report-status/${reportId}`);
        httpStatus = res.status;
        nextStatus = res.data.status;
      } catch (error) {
        httpStatus = error.response?.status ?? null;
      }
      if (stopped) return;
      const storedId = localStorage.getItem("pendingReportId");
      const decision = pollDecision({ storedId, reportId, httpStatus, status: nextStatus });
      if (decision === "reset") {
        // Not ours any more (logout, another user, 401/404): forget it and re-read storage.
        if (storedId === reportId) {
          localStorage.removeItem("pendingReportId");
          localStorage.removeItem(STARTED_AT_KEY);
        }
        window.dispatchEvent(new Event("pendingReportChanged"));
        return;
      }
      if (nextStatus) setStatus(nextStatus);
      if (decision === "stop") return;
      timer = setTimeout(poll, POLL_MS);
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [reportId, pollKey]);

  // While working, refresh "now" now and then so the "taking longer" line can appear.
  useEffect(() => {
    if (!reportId || !working) return undefined;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, [reportId, working]);

  // The step panel closes on Escape or a click outside the card.
  useEffect(() => {
    if (!panelOpen) return undefined;
    const close = () => {
      setPanelOpen(false);
      mainButtonRef.current?.focus();
    };
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event) => {
      if (!rootRef.current?.contains(event.target)) close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    panelTitleRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panelOpen]);

  const visible = Boolean(reportId) && !hidden;

  // On phones the card floats above the bottom menu; reserve its height at the end of the page
  // (Layout.jsx reads --report-card-space) so the last content can scroll clear of it.
  useEffect(() => {
    const el = rootRef.current;
    if (!visible || !el || typeof ResizeObserver === "undefined") return undefined;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty("--report-card-space", `${Math.ceil(el.offsetHeight) + 12}px`);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--report-card-space");
    };
  }, [visible]);

  // Card slides in once; the newest filled bar segment grows; the panel fades in.
  const { contextSafe } = useGSAP(
    () => {
      if (!visible) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(rootRef.current, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" });
      });
      return () => mm.revert();
    },
    { dependencies: [visible, reportId], scope: rootRef },
  );

  useGSAP(
    () => {
      if (!visible) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-latest='true']", { scaleX: 0, duration: 0.4, ease: "power2.out", transformOrigin: "left center" });
      });
      return () => mm.revert();
    },
    { dependencies: [visible, view.stage, view.activeStep], scope: rootRef },
  );

  useGSAP(
    () => {
      if (!panelOpen) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-panel]", { autoAlpha: 0, y: 6, duration: 0.2, ease: "power1.out" });
      });
      return () => mm.revert();
    },
    { dependencies: [panelOpen], scope: rootRef },
  );

  // Fade the card out, then run `done` (at once when motion is reduced).
  const fadeOut = contextSafe((done) => {
    const reduce = !window.matchMedia(MOTION_OK).matches;
    if (reduce || !rootRef.current) {
      done();
      return;
    }
    gsap.to(rootRef.current, { autoAlpha: 0, y: 12, duration: 0.25, ease: "power1.in", onComplete: done });
  });

  const clearReport = () => {
    localStorage.removeItem("pendingReportId");
    localStorage.removeItem(STARTED_AT_KEY);
    setReportId(null);
    setStatus(undefined);
    setPanelOpen(false);
    setConfirmHide(false);
  };

  const openResults = () => {
    fadeOut(() => {
      clearReport();
      window.dispatchEvent(new Event("reportCompleted"));
      navigate("/");
    });
  };

  const handleMain = () => {
    if (view.stage === "ready") openResults();
    else if (working) setPanelOpen((open) => !open);
  };

  const handleClose = () => {
    const action = closeAction(view.stage);
    if (action === "confirm") {
      setConfirmHide(true);
      return;
    }
    setPanelOpen(false);
    if (action === "clear") {
      // A finished report the user dismissed stays dismissed; Home still refreshes.
      fadeOut(() => {
        clearReport();
        window.dispatchEvent(new Event("reportCompleted"));
      });
      return;
    }
    fadeOut(() => setHidden(true));
  };

  const handleRetry = async () => {
    setRetrying(true);
    setRetryError(false);
    try {
      await axios.post(`/retry-report/${reportId}`);
      localStorage.removeItem(STARTED_AT_KEY);
      setStartedAt(startTimeFor(reportId));
      setNow(Date.now());
      setStatus("pending");
      setPollKey((k) => k + 1);
    } catch {
      setRetryError(true);
    } finally {
      setRetrying(false);
    }
  };

  if (!visible) return null;

  const title = view.stage === "ready" ? t("ready") : view.stage === "failed" ? t("failed") : t("preparing");
  const detail = view.detail ? t(view.detail) : null;
  const stepNumber = view.stage === "ready" ? 3 : view.activeStep;

  const StatusIcon =
    view.stage === "ready" ? (
      <CircleCheck size={28} className="shrink-0 text-brand-600" aria-hidden="true" />
    ) : view.stage === "failed" ? (
      <CircleAlert size={28} className="shrink-0 text-red-600" aria-hidden="true" />
    ) : (
      <LoaderCircle
        size={28}
        className="shrink-0 text-brand-600 motion-safe:animate-spin [animation-duration:1.6s]"
        aria-hidden="true"
      />
    );

  // Bar segment i (1–3): done, active (working) or failed (step 2).
  const segment = (i) => {
    const done = view.stage === "ready" || i < view.activeStep;
    const active = working && i === view.activeStep;
    const failedHere = view.stage === "failed" && i === view.activeStep;
    const fill = done ? "bg-brand-500" : active ? "bg-brand-300" : failedHere ? "bg-red-400" : null;
    const latest = view.stage === "ready" ? i === 3 : i === view.activeStep;
    return (
      <span key={i} className={`h-1.5 flex-1 overflow-hidden rounded-full ${failedHere ? "bg-red-100" : "bg-brand-100"}`}>
        {fill && <span data-latest={latest ? "true" : "false"} className={`block h-full w-full rounded-full ${fill}`} />}
      </span>
    );
  };

  const steps = [
    { key: "stepSaved", state: "done" },
    { key: "stepWriting", state: "active" },
    { key: "stepReady", state: "todo" },
  ];

  return (
    <div
      ref={rootRef}
      className="report-bubble fixed z-[1000] flex w-[min(20rem,calc(100vw-2rem))] flex-col-reverse gap-2 lg:flex-col"
    >
      <p className="sr-only" role="status" aria-live="polite">
        {title}. {detail}
      </p>

      <div className="rounded-2xl border border-line bg-white shadow-[0_14px_36px_-14px_rgba(15,45,34,0.4)]">
        <div className="flex items-start gap-1 p-2">
          <button
            ref={mainButtonRef}
            type="button"
            onClick={handleMain}
            disabled={view.stage === "failed"}
            aria-expanded={working ? panelOpen : undefined}
            aria-controls={working ? panelId : undefined}
            className="flex min-h-12 min-w-0 flex-1 items-start gap-3 rounded-xl p-2 text-left transition-colors hover:bg-brand-50 disabled:cursor-default disabled:hover:bg-transparent"
          >
            {StatusIcon}
            <span className="min-w-0 flex-1">
              <span className={`block text-[1.0625rem] font-semibold ${lead} text-ink`}>{title}</span>
              {detail && <span className={`mt-0.5 block text-[0.9375rem] ${lead} text-body`}>{detail}</span>}
            </span>
            {view.stage === "ready" && <ChevronRight size={22} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t("close")}
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-brand-50 hover:text-ink"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 pb-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {[1, 2, 3].map(segment)}
          </div>
          <p className="mt-1.5 text-[0.8125rem] text-muted">{t("stepOf", { n: localDigits(stepNumber, lang) })}</p>

          {view.stage === "ready" && (
            <button
              type="button"
              onClick={openResults}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-700 px-5 font-semibold text-white transition-colors hover:bg-brand-800"
            >
              {t("view")}
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          )}

          {view.stage === "failed" && !confirmHide && (
            <>
              <button
                type="button"
                onClick={handleRetry}
                disabled={retrying}
                className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-700 px-5 font-semibold text-white transition-colors hover:bg-brand-800 disabled:opacity-70"
              >
                <RotateCcw size={18} aria-hidden="true" />
                {retrying ? t("retrying") : t("tryAgain")}
              </button>
              {retryError && (
                <p className={`mt-2 text-[0.875rem] ${lead} text-red-700`} role="alert">
                  {t("retryError")}
                </p>
              )}
            </>
          )}

          {view.stage === "failed" && confirmHide && (
            <div className="mt-3 rounded-xl bg-red-50 p-3">
              <p className="font-semibold text-ink">{t("hideTitle")}</p>
              <p className="mt-0.5 text-[0.9375rem] text-body">{t("hideText")}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => fadeOut(clearReport)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-red-700 px-4 font-semibold text-white transition-colors hover:bg-red-800"
                >
                  {t("hide")}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmHide(false)}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
                >
                  {t("keep")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {working && panelOpen && (
        <div
          id={panelId}
          data-panel
          role="dialog"
          aria-labelledby={`${panelId}-title`}
          className="max-h-[calc(100dvh-21rem)] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white p-4 shadow-[0_14px_36px_-14px_rgba(15,45,34,0.4)] lg:max-h-[calc(100dvh-14rem)]"
        >
          <div className="flex items-start justify-between gap-2">
            <h2
              id={`${panelId}-title`}
              ref={panelTitleRef}
              tabIndex={-1}
              className="text-[1.0625rem] font-semibold text-ink outline-none"
            >
              {t("panelTitle")}
            </h2>
            <button
              type="button"
              onClick={() => {
                setPanelOpen(false);
                mainButtonRef.current?.focus();
              }}
              aria-label={t("close")}
              className="-m-2 flex size-12 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-brand-50 hover:text-ink"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <ol className="mt-2 space-y-2.5">
            {steps.map(({ key, state }) => (
              <li key={key} className="flex items-center gap-3">
                {state === "done" && <CircleCheck size={22} className="shrink-0 text-brand-600" aria-hidden="true" />}
                {state === "active" && (
                  <LoaderCircle
                    size={22}
                    className="shrink-0 text-brand-600 motion-safe:animate-spin [animation-duration:1.6s]"
                    aria-hidden="true"
                  />
                )}
                {state === "todo" && <Circle size={22} className="shrink-0 text-brand-200" aria-hidden="true" />}
                <span className={state === "todo" ? "text-muted" : "font-medium text-ink"}>{t(key)}</span>
              </li>
            ))}
          </ol>
          <p className={`mt-3 text-[0.9375rem] ${lead} text-body`}>{t("panelNote")}</p>
        </div>
      )}
    </div>
  );
}
