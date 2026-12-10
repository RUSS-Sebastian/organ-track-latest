import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, EyeOff, FileText, Info, RotateCcw, WifiOff, X } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { checkInDateString, getDayResetHour } from "../utils/checkInClock";
import { getReminderPrefs, isReminderDueToday } from "../utils/displayPrefs";
import { organs as ORGAN_LIST } from "../data/organ";
import { FormAlert } from "../components/auth/FormControls";
import { formatNumber } from "../components/landing/content";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { organVisual } from "../components/questions/organVisuals";
import { tr } from "../components/questions/questionsText";
import { CheckinCard, DailyCheckinReminderBanner, HealthReminder, HomeSkeleton, OpenSignsBanner, OrganCard, RecentMeasurementsSection, SummaryCard } from "../components/home/HomeParts";
import { formatLongDate, greetingKey, hText } from "../components/home/homeText";
import { hasRecentHomeMeasurements } from "../components/clinic/clinicSummaryLogic";
import { filterAndSortOrgans, overviewText } from "../components/organ/buildUpLogic";
import AgeNote from "../components/healthProfile/AgeNote";
import SmallStepCard from "../components/checkin/SmallStepCard";
import usePrivacyMask from "../components/checkin/usePrivacyMask";
import { ciText, t as ciT } from "../components/checkin/checkinV3Text";
import { useHealthProfile } from "../components/healthProfile/useHealthProfile";
import { PREGNANCY_STEP, profileAgeNote, reminderToShow } from "../components/healthProfile/profileEntry";

gsap.registerPlugin(useGSAP);

// Body order, with each organ's id for its detail page (/each-organ/:id).
const ALL_ORGANS = [...ORGAN_LIST.common, ...ORGAN_LIST.male, ...ORGAN_LIST.female];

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
  const [organData, setOrganData] = useState([]);
  const [openSigns, setOpenSigns] = useState([]);
  const [measurements, setMeasurements] = useState(null);
  const [checkin, setCheckin] = useState("loading"); // "loading" | "todo" | "done"
  const [reloadKey, setReloadKey] = useState(0);
  const [resetHour, setResetHour] = useState(() => getDayResetHour(user?.id));
  const [today, setToday] = useState(() => checkInDateString(new Date(), getDayResetHour(user?.id)));
  // Health profile: reminder and under-18 note. A failed request means "no profile".
  const [profile] = useHealthProfile();
  const [reminderHidden, setReminderHidden] = useState(false);
  const [organFilter, setOrganFilter] = useState("all");
  const [reminderPrefsOverride, setReminderPrefsOverride] = useState(null);
  const reminderPrefs =
    reminderPrefsOverride && reminderPrefsOverride.userId === user?.id
      ? reminderPrefsOverride.prefs
      : getReminderPrefs(user?.id);

  useEffect(() => {
    const onPrefsChanged = () => {
      setReminderPrefsOverride({ userId: user?.id, prefs: getReminderPrefs(user?.id) });
    };
    window.addEventListener("reminderPrefsChanged", onPrefsChanged);
    return () => window.removeEventListener("reminderPrefsChanged", onPrefsChanged);
  }, [user?.id]);

  // The habit counts per organ and today's check-in status. Refreshes when a
  // report finishes (ReportBubble fires "reportCompleted") or day reset changes.
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      const hour = getDayResetHour(user?.id);
      setResetHour(hour);
      const currentDay = checkInDateString(new Date(), hour);
      setToday(currentDay);
      axios
        .get("/organs/build-up", { params: { today: currentDay } })
        .then((res) => {
          if (cancelled) return;
          setOrganData(res.data.organs ?? []);
          setOpenSigns(res.data.open_signs ?? []);
          setMeasurements(res.data.measurements ?? null);
          setStatus("ready");
        })
        .catch(() => {
          if (!cancelled) setStatus("error");
        });
      axios
        .get("/daily-check", { params: { today: currentDay } })
        .then((res) => {
          if (!cancelled) setCheckin(res.data.answered_today ? "done" : "todo");
        })
        .catch(() => {
          if (!cancelled) setCheckin("todo");
        });
    };
    load();
    window.addEventListener("reportCompleted", load);
    window.addEventListener("dayResetHourChanged", load);
    return () => {
      cancelled = true;
      window.removeEventListener("reportCompleted", load);
      window.removeEventListener("dayResetHourChanged", load);
    };
  }, [reloadKey, user?.id]);

  const retry = () => {
    setStatus("loading");
    setReloadKey((k) => k + 1);
  };

  const handleSnoozeSign = async (sign) => {
    if (!sign?.id || sign.snoozeable !== true) return;
    await axios.post(`/open-signs/${sign.id}/snooze`, { today });
    setOpenSigns((prev) => prev.filter((item) => item.id !== sign.id));
  };

  // Every organ of the user, in body order. One without enough answers says so.
  const organList = useMemo(
    () =>
      ALL_ORGANS.map((o) => {
        const row = organData.find((r) => r.organ_id === o.id);
        if (!row) return null;
        const visual = organVisual(o.name, lang);
        return {
          id: o.id,
          label: visual.label,
          image: visual.image,
          icon: visual.icon,
          removed: row.removed,
          enough: row.enough,
          watch: row.watch,
          helping: row.helping,
        };
      }).filter(Boolean),
    [organData, lang],
  );

  const organCounts = useMemo(
    () => ({
      all: organList.length,
      watch: organList.filter((o) => !o.removed && o.enough && o.watch > 0).length,
      helping: organList.filter((o) => !o.removed && o.helping > 0).length,
    }),
    [organList],
  );

  const filteredOrgans = useMemo(
    () => filterAndSortOrgans(organList, organFilter),
    [organList, organFilter],
  );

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

  const reminder = reminderHidden ? null : reminderToShow(profile.data, user?.gender);
  const reminderTo = reminder === "pregnancy" ? `/health-profile?step=${PREGNANCY_STEP}` : "/health-profile";
  const showDailyReminder = isReminderDueToday(reminderPrefs, checkin, new Date());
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
            {openSigns.length > 0 && (
              <div className="mb-5">
                <OpenSignsBanner signs={openSigns} lang={lang} maskOn={maskOn} onSnooze={handleSnoozeSign} />
              </div>
            )}
            {showDailyReminder && (
              <div className="mb-5">
                <DailyCheckinReminderBanner lang={lang} hour={reminderPrefs.hour} />
              </div>
            )}
            {reminder && (
              <div ref={reminderRef} className="mb-5">
                <HealthReminder lang={lang} kind={reminder} to={reminderTo} onDismiss={dismissReminder} />
              </div>
            )}
            <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <CheckinCard lang={lang} state={checkin} resetHour={resetHour} />
              <SummaryCard lang={lang} text={overviewText(organList, lang)} />
            </div>

            <div className="mt-5">
              <SmallStepCard today={today} lang={lang} compact />
            </div>

            {hasRecentHomeMeasurements(measurements) && (
              <div className="mt-5">
                <RecentMeasurementsSection measurements={measurements} lang={lang} />
              </div>
            )}

            <div className="mt-5 flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <FileText size={22} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className={`font-bold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
                    {tr(hText.clinicTitle, lang)}
                  </h2>
                  <p className={`mt-0.5 text-sm text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
                    {tr(hText.clinicHint, lang)}
                  </p>
                </div>
              </div>
              <Link to="/clinic-summary" className={`${btnSecondary} w-full shrink-0 sm:w-auto`}>
                {tr(hText.clinicButton, lang)}
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            </div>

            <section aria-labelledby="organs-title" className="mt-10">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 id="organs-title" className={`font-bold text-ink ${isMm ? "text-[1.3rem]" : "text-[1.45rem]"}`}>
                  {tr(hText.allOrgans, lang)}
                </h2>
                <div
                  role="group"
                  aria-label={tr(hText.organFilterLabel, lang)}
                  className="flex flex-wrap gap-2"
                >
                  {["all", "watch", "helping"].map((key) => {
                    const active = organFilter === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setOrganFilter(key)}
                        className={`inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-4 font-semibold transition-colors ${
                          active
                            ? "border-brand-700 bg-brand-700 text-white"
                            : "border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50"
                        }`}
                      >
                        <span>{tr(hText.organFilters[key], lang)}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                            active ? "bg-white/20 text-white" : "bg-[#EEF2F0] text-ink"
                          }`}
                        >
                          {formatNumber(organCounts[key], lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div ref={gridRef}>
                {filteredOrgans.length === 0 ? (
                  <div className="mt-5 rounded-3xl border border-line bg-white p-6 text-center">
                    <p className="font-semibold text-body">
                      {tr(hText.organFilterEmpty[organFilter] ?? hText.organFilterEmpty.all, lang)}
                    </p>
                    {organFilter !== "all" && (
                      <button
                        type="button"
                        onClick={() => setOrganFilter("all")}
                        className={`${btnSecondary} mt-4`}
                      >
                        {tr(hText.organFilterShowAll, lang)}
                      </button>
                    )}
                  </div>
                ) : (
                  <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                    {filteredOrgans.map((organ) => (
                      <li key={organ.id}>
                        <OrganCard lang={lang} organ={organ} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <AgeNote lang={lang} note={ageNote} className="mt-6" />
              <p className="mt-6 flex items-start gap-2 text-sm leading-relaxed text-muted">
                <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                {tr(hText.disclaimer, lang)}
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
