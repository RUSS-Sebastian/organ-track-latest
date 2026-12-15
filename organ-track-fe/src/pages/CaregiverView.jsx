import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CalendarCheck2,
  Eye,
  Footprints,
  HeartHandshake,
  Info,
  Link2Off,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import api from "../api/axios";
import logo from "../assets/landing/organtrack-logo.svg";
import { LanguageToggle } from "../components/landing/LandingHeader";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import {
  formatCaregiverDigits,
  formatShareDate,
  smallStepLocalizedTitle,
} from "../components/caregiver/caregiverLogic";
import { cgText, cgTr } from "../components/caregiver/caregiverText";

function readInitialLang() {
  try {
    return localStorage.getItem("landingLang") === "mm" ? "mm" : "en";
  } catch {
    return "en";
  }
}

export default function CaregiverView() {
  const { token } = useParams();
  const [lang, setLang] = useState(readInitialLang);
  const isMm = lang === "mm";

  const [reloadTick, setReloadTick] = useState(0);
  const [state, setState] = useState({
    loadedToken: null,
    loadedTick: -1,
    status: "loading", // ready | not_found | error
    data: null,
  });

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    const currentTick = reloadTick;

    api
      .get(`/caregiver/view/${encodeURIComponent(token)}`, { skipAuthRedirect: true })
      .then((res) => {
        if (cancelled) return;
        setState({
          loadedToken: token,
          loadedTick: currentTick,
          status: "ready",
          data: res.data || null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const code = err?.response?.status;
        setState({
          loadedToken: token,
          loadedTick: currentTick,
          status: code === 404 || code === 410 ? "not_found" : "error",
          data: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [token, reloadTick]);

  const effectiveStatus = !token
    ? "not_found"
    : state.loadedToken === token && state.loadedTick === reloadTick
      ? state.status
      : "loading";
  const data = effectiveStatus === "ready" ? state.data : null;
  const loadSummary = () => setReloadTick((n) => n + 1);
  const windowDays = Math.max(1, Number(data?.window_days) || 7);
  const checkInDays = Math.max(0, Math.min(windowDays, Number(data?.check_in_days) || 0));
  const watchCount = Math.max(0, Number(data?.organs_to_watch_count) || 0);
  const helpingCount = Math.max(0, Number(data?.organs_helping_count) || 0);
  const openSignsCount = Math.max(0, Number(data?.open_signs_count) || 0);
  const showUrgentBanner = Boolean(data?.has_urgent_warning || data?.needs_doctor_visit_note);
  const stepTitle = smallStepLocalizedTitle(data?.small_step, lang);
  const disclaimerText = isMm
    ? data?.disclaimer_mm || cgTr(cgText.defaultDisclaimer, lang)
    : data?.disclaimer_en || cgTr(cgText.defaultDisclaimer, lang);

  return (
    <div
      data-lang={lang}
      className="public-page min-h-screen overflow-x-hidden bg-[#F5F9F7] text-ink font-display"
    >
      <header className="border-b border-line bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[720px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="flex min-h-12 items-center gap-2.5 rounded-full pr-2 text-lg font-extrabold text-ink transition-opacity hover:opacity-85"
          >
            <img src={logo} alt="" className="h-8 w-8 shrink-0" />
            <span>OrganTrack</span>
          </Link>

          <LanguageToggle lang={lang} setLang={setLang} label={cgTr(cgText.langLabel, lang)} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[720px] px-4 py-6 sm:px-6 sm:py-10">
        {effectiveStatus === "loading" && (
          <div
            aria-busy="true"
            aria-label={cgTr(cgText.loadingView, lang)}
            className="animate-pulse space-y-5 motion-reduce:animate-none"
          >
            <div className="h-32 rounded-3xl bg-white" />
            <div className="h-36 rounded-3xl bg-white" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="h-32 rounded-3xl bg-white" />
              <div className="h-32 rounded-3xl bg-white" />
            </div>
            <div className="h-28 rounded-3xl bg-white" />
          </div>
        )}

        {effectiveStatus === "not_found" && (
          <section
            data-testid="caregiver-view-not-found"
            className="rounded-3xl border border-line bg-white p-6 text-center sm:p-8"
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#F4F8F6] text-muted">
              <Link2Off size={26} aria-hidden="true" />
            </span>
            <h1
              className={`mt-5 text-2xl font-extrabold text-ink ${
                isMm ? "leading-[1.6]" : "leading-tight"
              }`}
            >
              {cgTr(cgText.notFoundTitle, lang)}
            </h1>
            <p
              className={`mx-auto mt-3 max-w-md text-body ${
                isMm ? "leading-[1.85]" : "leading-relaxed"
              }`}
            >
              {cgTr(cgText.notFoundBody, lang)}
            </p>
            <div className="mt-6 flex justify-center">
              <Link to="/" className={`${btnPrimary} w-full sm:w-auto`}>
                {cgTr(cgText.goHomeBtn, lang)}
              </Link>
            </div>
          </section>
        )}

        {effectiveStatus === "error" && (
          <section
            role="alert"
            className="rounded-3xl border border-[#F3C4C4] bg-white p-6 text-center sm:p-8"
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FFF5F5] text-[#B91C1C]">
              <TriangleAlert size={26} aria-hidden="true" />
            </span>
            <h1
              className={`mt-5 text-2xl font-extrabold text-ink ${
                isMm ? "leading-[1.6]" : "leading-tight"
              }`}
            >
              {cgTr(cgText.viewErrorTitle, lang)}
            </h1>
            <p
              className={`mx-auto mt-3 max-w-md text-body ${
                isMm ? "leading-[1.85]" : "leading-relaxed"
              }`}
            >
              {cgTr(cgText.viewErrorBody, lang)}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={loadSummary}
                className={`${btnPrimary} w-full sm:w-auto`}
              >
                <RefreshCw size={18} aria-hidden="true" />
                <span>{cgTr(cgText.retryBtn, lang)}</span>
              </button>
              <Link to="/" className={`${btnSecondary} w-full sm:w-auto`}>
                {cgTr(cgText.goHomeBtn, lang)}
              </Link>
            </div>
          </section>
        )}

        {effectiveStatus === "ready" && data && (
          <div data-testid="caregiver-view-content" className="space-y-5">
            {/* Greeting Header */}
            <section className="rounded-3xl border border-line bg-white p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <HeartHandshake size={24} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-700">
                    {cgTr(cgText.pageEyebrow, lang)}
                  </p>
                  <h1
                    className={`mt-1 text-2xl font-extrabold text-ink sm:text-[1.75rem] ${
                      isMm ? "leading-[1.55]" : "leading-tight tracking-[-0.015em]"
                    }`}
                  >
                    {data.display_name
                      ? cgTr(cgText.greetingTitle, lang, { name: data.display_name })
                      : cgTr(cgText.greetingFallback, lang)}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.label && (
                      <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-900">
                        {cgTr(cgText.sharedFor, lang, { label: data.label })}
                      </span>
                    )}
                    {data.generated_on && (
                      <span className="inline-flex items-center rounded-full bg-[#F4F8F6] px-3 py-1 text-sm font-semibold text-body">
                        {cgTr(cgText.updatedOn, lang, {
                          date: formatShareDate(data.generated_on, lang),
                        })}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Urgent attention calm banner */}
            {showUrgentBanner && (
              <section
                role="alert"
                data-testid="caregiver-urgent-banner"
                className="rounded-3xl border-2 border-[#E6B8B8] bg-[#FFF5F5] p-5 text-[#8E1B1B]"
              >
                <div className="flex items-start gap-3.5">
                  <TriangleAlert size={24} className="mt-0.5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h2 className={`text-lg font-extrabold ${isMm ? "leading-[1.6]" : ""}`}>
                      {cgTr(cgText.urgentTitle, lang)}
                    </h2>
                    <p className={`mt-1 font-semibold ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                      {cgTr(cgText.urgentBody, lang)}
                    </p>
                    {openSignsCount > 0 && (
                      <p className={`mt-1.5 text-sm font-medium ${isMm ? "leading-[1.85]" : ""}`}>
                        {cgTr(cgText.openSignsNote, lang, {
                          count: formatCaregiverDigits(openSignsCount, lang),
                        })}
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* 7-day check-in progress */}
            <section
              aria-labelledby="caregiver-checkin-title"
              className="rounded-3xl border border-line bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <CalendarCheck2 size={20} aria-hidden="true" />
                  </span>
                  <h2
                    id="caregiver-checkin-title"
                    className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}
                  >
                    {cgTr(cgText.checkInTitle, lang)}
                  </h2>
                </div>

                <span
                  data-testid="caregiver-checkin-count"
                  className="inline-flex rounded-full bg-brand-100 px-3.5 py-1 text-base font-extrabold text-brand-900"
                >
                  {cgTr(cgText.checkInProgress, lang, {
                    done: formatCaregiverDigits(checkInDays, lang),
                    total: formatCaregiverDigits(windowDays, lang),
                  })}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="mt-4 grid gap-2"
                style={{ gridTemplateColumns: `repeat(${windowDays}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: windowDays }).map((_, idx) => {
                  const filled = idx < checkInDays;
                  return (
                    <span
                      key={idx}
                      className={`h-3.5 rounded-full transition-colors ${
                        filled ? "bg-brand-600" : "bg-[#E2ECE6]"
                      }`}
                    />
                  );
                })}
              </div>

              <p className={`mt-3 text-sm text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                {cgTr(cgText.checkInHint, lang, {
                  total: formatCaregiverDigits(windowDays, lang),
                })}
              </p>
            </section>

            {/* Organs to watch / Organs helping */}
            <div className="grid gap-4 sm:grid-cols-2">
              <section
                aria-labelledby="caregiver-watch-title"
                className="rounded-3xl border border-[#F2D57E] bg-[#FFFDF5] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFF4CC] text-[#7A5200]">
                    <Eye size={20} aria-hidden="true" />
                  </span>
                  <span
                    data-testid="caregiver-watch-count"
                    className="text-3xl font-extrabold text-[#7A5200]"
                  >
                    {formatCaregiverDigits(watchCount, lang)}
                  </span>
                </div>
                <h2
                  id="caregiver-watch-title"
                  className={`mt-3 text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}
                >
                  {cgTr(cgText.organsWatchLabel, lang)}
                </h2>
                <p className={`mt-1 text-sm text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                  {cgTr(cgText.organsWatchHint, lang)}
                </p>
              </section>

              <section
                aria-labelledby="caregiver-helping-title"
                className="rounded-3xl border border-brand-200 bg-[#F7FCF9] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                    <Sparkles size={20} aria-hidden="true" />
                  </span>
                  <span
                    data-testid="caregiver-helping-count"
                    className="text-3xl font-extrabold text-brand-800"
                  >
                    {formatCaregiverDigits(helpingCount, lang)}
                  </span>
                </div>
                <h2
                  id="caregiver-helping-title"
                  className={`mt-3 text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}
                >
                  {cgTr(cgText.organsHelpingLabel, lang)}
                </h2>
                <p className={`mt-1 text-sm text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                  {cgTr(cgText.organsHelpingHint, lang)}
                </p>
              </section>
            </div>

            {/* Current Small Step */}
            <section
              aria-labelledby="caregiver-step-title"
              className="rounded-3xl border border-line bg-white p-5 sm:p-6"
            >
              <div className="flex items-start gap-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Footprints size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2
                    id="caregiver-step-title"
                    className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}
                  >
                    {cgTr(cgText.smallStepTitle, lang)}
                  </h2>

                  {data.small_step && stepTitle ? (
                    <div className="mt-2">
                      <p
                        data-testid="caregiver-small-step-title"
                        className={`text-lg font-semibold text-ink ${
                          isMm ? "leading-[1.85]" : "leading-snug"
                        }`}
                      >
                        {stepTitle}
                      </p>
                      <span className="mt-2.5 inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-900">
                        {cgTr(cgText.smallStepStreak, lang, {
                          n: formatCaregiverDigits(Math.max(0, Number(data.small_step.streak_7d) || 0), lang),
                        })}
                      </span>
                    </div>
                  ) : (
                    <p className={`mt-1.5 text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                      {cgTr(cgText.smallStepEmpty, lang)}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Privacy & Disclaimer Footer */}
            <footer className="space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3.5 text-sm text-body">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
                <p className={isMm ? "leading-[1.85]" : "leading-relaxed"}>
                  {cgTr(cgText.privacyFooter, lang)}
                </p>
              </div>
              <div
                role="note"
                className="flex items-start gap-3 rounded-2xl border border-[#E7DEC3] bg-[#FFFDF5] px-4 py-3.5 text-sm text-ink"
              >
                <Info size={18} className="mt-0.5 shrink-0 text-[#8A6200]" aria-hidden="true" />
                <p className={isMm ? "leading-[1.85]" : "leading-relaxed"}>{disclaimerText}</p>
              </div>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}
