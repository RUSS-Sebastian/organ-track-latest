import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLocation, useNavigate } from "react-router-dom";
import { EyeOff, Hourglass, Info, LayoutGrid, RotateCcw, WifiOff, X } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { organs as ORGAN_LIST } from "../data/organ";
import { content } from "../components/landing/content";
import { FormAlert } from "../components/auth/FormControls";
import { btnPrimary } from "../components/landing/styles";
import { organKey, organVisual } from "../components/questions/organVisuals";
import { tr } from "../components/questions/questionsText";
import { CheckinCard, HealthReminder, HomeSkeleton, OrganCard, StatusFilter, SummaryCard } from "../components/home/HomeParts";
import { formatLongDate, formatShortDate, greetingKey, hText, STATUS_KEY } from "../components/home/homeText";
import AgeNote from "../components/healthProfile/AgeNote";
import usePrivacyMask from "../components/checkin/usePrivacyMask";
import { ciText, t as ciT } from "../components/checkin/checkinV3Text";
import { useHealthProfile } from "../components/healthProfile/useHealthProfile";
import {
  organCounts,
  PREGNANCY_STEP,
  profileAgeNote,
  reminderToShow,
  visibleOrgans,
} from "../components/healthProfile/profileEntry";

gsap.registerPlugin(useGSAP);

// Body order, with each organ's id for its detail page (/each-organ/:id).
const ALL_ORGANS = [...ORGAN_LIST.common, ...ORGAN_LIST.male, ...ORGAN_LIST.female];

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Result for one organ. The gender organ may come as prostate/uterus or maleOrgan/femaleOrgan. */
function resultFor(health, key) {
  if (health[key]) return health[key];
  if (key === "prostate") return health.maleOrgan ?? null;
  if (key === "uterus") return health.femaleOrgan ?? null;
  return null;
}

export default function Home() {
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";
  const gridRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  // Set by the Google sign-in page when an email account was just linked to Google.
  const [googleLinked, setGoogleLinked] = useState(Boolean(location.state?.googleLinked));

  const dismissGoogleNotice = () => {
    setGoogleLinked(false);
    navigate(".", { replace: true, state: null });
  };

  // "loading" | "ready" | "error"
  const [status, setStatus] = useState("loading");
  const [maskOn, setMaskOn] = usePrivacyMask();
  const [organData, setOrganData] = useState(null);
  const [checkin, setCheckin] = useState("loading"); // "loading" | "todo" | "done"
  const [filter, setFilter] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);
  // Health profile: reminder and under-18 note. A failed request means "no profile".
  const [profile] = useHealthProfile();
  const [reminderHidden, setReminderHidden] = useState(false);

  // Organ results and today's check-in status. Refreshes when a daily
  // report finishes (ReportBubble fires "reportCompleted").
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      axios
        .get("/latest-organ-status")
        .then((res) => {
          if (cancelled) return;
          setOrganData(res.data);
          setStatus("ready");
        })
        .catch(() => {
          if (!cancelled) setStatus("error");
        });
      axios
        .get("/daily-check", { params: { today: localDateString() } })
        .then((res) => {
          if (!cancelled) setCheckin(res.data.answered_today ? "done" : "todo");
        })
        .catch(() => {
          if (!cancelled) setCheckin("todo");
        });
    };
    load();
    window.addEventListener("reportCompleted", load);
    return () => {
      cancelled = true;
      window.removeEventListener("reportCompleted", load);
    };
  }, [reloadKey]);

  const retry = () => {
    setStatus("loading");
    setReloadKey((k) => k + 1);
  };

  const statusLabels = content[isMm ? "mm" : "en"].status;

  // Organs that have a result, in body order. An organ the user says was
  // removed keeps its place as a "Removed (operation)" tile (no score, no status).
  const organList = useMemo(() => {
    const health = organData?.organHealth ?? {};
    const removed = Array.isArray(organData?.removedOrgans) ? organData.removedOrgans : [];
    return ALL_ORGANS.map((o) => {
      const key = organKey(o.name);
      const visual = organVisual(o.name, lang);
      const base = { id: o.id, key, label: visual.label, image: visual.image, icon: visual.icon };
      if (removed.includes(key)) return { ...base, removed: true, score: null, statusKey: null };
      const result = resultFor(health, key);
      if (!result?.status) return null;
      return {
        ...base,
        score: typeof result.score === "number" ? result.score : null,
        statusKey: STATUS_KEY[result.status] ?? "moderate",
      };
    }).filter(Boolean);
  }, [organData, lang]);

  const counts = useMemo(() => organCounts(organList), [organList]);

  const visible = visibleOrgans(organList, filter);

  const reportDate = organData?.reportDate;
  const updatedLabel = reportDate
    ? reportDate === localDateString()
      ? tr(hText.updatedToday, lang)
      : tr(hText.updated, lang, { date: formatShortDate(reportDate, lang) })
    : "";

  // Cards fade up once when results arrive (skipped for reduced motion).
  useGSAP(
    () => {
      if (status !== "ready" || organList.length === 0) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-organ-card]", {
          y: 14,
          autoAlpha: 0,
          duration: 0.45,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform",
        });
      });
    },
    { scope: gridRef, dependencies: [status, organList.length] },
  );

  const greeting = tr(hText.greeting[greetingKey(new Date().getHours())], lang);
  // Removed tiles alone are not results: the empty state stays until a score exists.
  const hasResults = organList.some((o) => !o.removed);

  const reminder = reminderHidden ? null : reminderToShow(profile.data, user?.gender);
  const reminderTo = reminder === "pregnancy" ? `/health-profile?step=${PREGNANCY_STEP}` : "/health-profile";
  const dismissReminder = () => {
    // Hide at once; if the request fails the reminder simply comes back next time.
    setReminderHidden(true);
    axios.post("/health-profile/reminder/dismiss").catch(() => {});
  };
  const ageNote = profileAgeNote(profile.data);

  // Home never waits for the profile: the reminder slot fills in when it
  // arrives, with a quiet fade (skipped for reduced motion).
  const reminderRef = useRef(null);
  useGSAP(
    () => {
      if (!reminder || !reminderRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(reminderRef.current, { autoAlpha: 0, duration: 0.35, ease: "power1.out", clearProps: "opacity,visibility" });
      });
    },
    { dependencies: [reminder, status] },
  );

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1120px] font-display">
      {googleLinked && (
        <div className="relative mb-6">
          <div className="pr-12">
            <FormAlert tone="success">{tr(hText.googleLinked, lang)}</FormAlert>
          </div>
          <button
            type="button"
            onClick={dismissGoogleNotice}
            aria-label={tr(hText.dismiss, lang)}
            className="absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-full text-brand-900 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
      )}
      <header>
        <p className="text-sm font-semibold text-muted">{formatLongDate(new Date(), lang)}</p>
        <h1
          className={`mt-1 font-extrabold text-ink ${
            isMm ? "text-[1.65rem] leading-[1.55]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"
          }`}
        >
          {greeting}
          {isMm ? " " : ", "}
          <span className="text-brand-700">{user?.name}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-body">{tr(hText.subtitle, lang)}</p>
        <div className="mt-4">
          <button
            type="button"
            aria-pressed={maskOn}
            onClick={() => setMaskOn(!maskOn)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
          >
            <EyeOff size={20} aria-hidden="true" />
            {ciT(maskOn ? ciText.maskOff : ciText.maskOn, lang)}
          </button>
          <p className="mt-1 text-sm text-body">{ciT(ciText.maskNote, lang)}</p>
        </div>
      </header>

      <div className="mt-8">
        {status === "loading" && (
          <>
            <p className="sr-only" role="status">
              {tr(hText.loading, lang)}
            </p>
            <HomeSkeleton />
          </>
        )}

        {status === "error" && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
              <WifiOff size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink">{tr(hText.errorTitle, lang)}</h2>
            <p className="mt-2 text-body">{tr(hText.errorText, lang)}</p>
            <button type="button" onClick={retry} className={`${btnPrimary} mt-6`}>
              <RotateCcw size={20} aria-hidden="true" />
              {tr(hText.retry, lang)}
            </button>
          </div>
        )}

        {status === "ready" && (
          <>
            {reminder && (
              <div ref={reminderRef} className="mb-5">
                <HealthReminder lang={lang} kind={reminder} to={reminderTo} onDismiss={dismissReminder} />
              </div>
            )}
            <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <CheckinCard lang={lang} state={checkin} />
              {hasResults ? (
                <SummaryCard lang={lang} counts={counts} updatedLabel={updatedLabel} statusLabels={statusLabels} />
              ) : (
                <div className="flex flex-col justify-center rounded-3xl border border-dashed border-brand-300 bg-white p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                    {checkin === "done" ? <Hourglass size={24} aria-hidden="true" /> : <LayoutGrid size={24} aria-hidden="true" />}
                  </span>
                  <h2 className="mt-4 text-lg font-bold text-ink">
                    {checkin === "done" ? tr(hText.preparingTitle, lang) : tr(hText.emptyTitle, lang)}
                  </h2>
                  <p className="mt-2 leading-relaxed text-body">
                    {checkin === "done" ? tr(hText.preparingText, lang) : tr(hText.emptyText, lang)}
                  </p>
                </div>
              )}
            </div>

            {hasResults && (
              <section aria-labelledby="organs-title" className="mt-10">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <h2 id="organs-title" className={`font-bold text-ink ${isMm ? "text-[1.3rem]" : "text-[1.45rem]"}`}>
                    {tr(hText.allOrgans, lang)}
                  </h2>
                </div>
                <div className="mt-4">
                  <StatusFilter lang={lang} value={filter} onChange={setFilter} counts={counts} statusLabels={statusLabels} />
                </div>

                <div ref={gridRef}>
                  {visible.length > 0 ? (
                    <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                      {visible.map((organ) => (
                        <li key={organ.key}>
                          <OrganCard lang={lang} organ={organ} statusLabel={statusLabels[organ.statusKey]} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-6 rounded-2xl border border-line bg-white p-6 text-center text-body">
                      {tr(hText.filterEmpty, lang)}
                    </p>
                  )}
                </div>

                <AgeNote lang={lang} note={ageNote} className="mt-6" />
                <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-muted">
                  <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {tr(hText.disclaimer, lang)}
                </p>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
