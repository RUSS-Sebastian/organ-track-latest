import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarX, Eye, EyeOff, Info, RotateCcw, Scissors, WifiOff } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { checkInDateString, getDayResetHour } from "../utils/checkInClock";
import { organs as ORGAN_LIST } from "../data/organ";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { isPrivateOrgan, organVisual } from "../components/questions/organVisuals";
import { tr } from "../components/questions/questionsText";
import HabitSection from "../components/organ/HabitLines";
import { OrganSkeleton } from "../components/organ/OrganParts";
import { habitTitles } from "../components/organ/buildUpLogic";
import { oText } from "../components/organ/organText";
import usePrivacyMask, { useMaskReveal } from "../components/checkin/usePrivacyMask";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import AgeNote from "../components/healthProfile/AgeNote";
import { useHealthProfile } from "../components/healthProfile/useHealthProfile";
import { OPERATIONS_STEP, profileAgeNote } from "../components/healthProfile/profileEntry";

const ALL_ORGANS = [...ORGAN_LIST.common, ...ORGAN_LIST.male, ...ORGAN_LIST.female];

/** One organ: the habits building up on it, from the last 30 days of check-ins. */
export default function EachOrgan() {
  const navigate = useNavigate();
  const { organId } = useParams();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";
  const [maskOn, setMaskOn] = usePrivacyMask();
  const [organRevealed, revealOrgan] = useMaskReveal(maskOn);

  const meta = ALL_ORGANS.find((o) => String(o.id) === String(organId));
  const visual = meta ? organVisual(meta.name, lang) : null;
  const OrganIcon = visual?.icon;
  const organHidden = Boolean(maskOn && isPrivateOrgan(meta?.name) && !organRevealed);

  const [reloadKey, setReloadKey] = useState(0);
  const key = `${organId}:${reloadKey}`;
  const [loaded, setLoaded] = useState({ key: null, data: null });

  useEffect(() => {
    const onResetChange = () => setReloadKey((k) => k + 1);
    window.addEventListener("dayResetHourChanged", onResetChange);
    return () => window.removeEventListener("dayResetHourChanged", onResetChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const today = checkInDateString(new Date(), getDayResetHour(user?.id));
    axios
      .get(`/organs/${organId}/build-up`, { params: { today } })
      .then((res) => {
        if (!cancelled) setLoaded({ key, data: res.data });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ key, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [organId, key, user?.id]);

  const loading = loaded.key !== key;
  const data = loading ? null : loaded.data;
  const failed = !loading && !data;
  // Under-18 note (spec 5.4); a failed profile request just means no note.
  const [profile] = useHealthProfile();
  const ageNote = profileAgeNote(profile.data);

  const notEnoughList = data && data.not_enough.length > 0 && (
    <section aria-labelledby="more-title" className="mt-6 rounded-3xl border border-dashed border-brand-300 bg-white p-5">
      <h2 id="more-title" className="font-bold text-ink">
        {tr(oText.notAskedYet, lang)}
      </h2>
      <ul className={`mt-2 list-disc pl-5 text-body ${isMm ? "leading-[1.9]" : "leading-relaxed"}`}>
        {habitTitles(data.not_enough, maskOn, lang).map((title) => (
          <li key={title}>{title}</li>
        ))}
      </ul>
    </section>
  );

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1080px] font-display">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
      >
        <ArrowLeft size={20} aria-hidden="true" />
        {tr(oText.back, lang)}
      </button>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-line bg-white shadow-sm">
          {organHidden ? (
            <EyeOff size={32} className="text-brand-700" aria-hidden="true" />
          ) : (
            <>
              {visual?.image && <img src={visual.image} alt="" width="60" height="60" className="h-[60px] w-[60px] object-contain" />}
              {OrganIcon && <OrganIcon size={34} className="text-brand-700" aria-hidden="true" />}
            </>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">{tr(oText.eyebrow, lang)}</p>
          <h1
            className={`font-extrabold text-ink ${isMm ? "text-[1.7rem] leading-[1.5]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"}`}
          >
            {organHidden ? tr(oText.privateOrgan, lang) : (visual?.label ?? " ")}
          </h1>
          {organHidden && (
            <button
              type="button"
              onClick={revealOrgan}
              className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
            >
              <Eye size={18} aria-hidden="true" />
              {tr(oText.tapToSee, lang)}
            </button>
          )}
        </div>
      </div>

      <div className="mt-6">
        {loading && (
          <>
            <p className="sr-only" role="status">
              {tr(oText.loading, lang)}
            </p>
            <OrganSkeleton />
          </>
        )}

        {failed && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
              <WifiOff size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink">{tr(oText.errorTitle, lang)}</h2>
            <p className="mt-2 text-body">{tr(oText.errorText, lang)}</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={`${btnPrimary} mt-6`}>
              <RotateCcw size={20} aria-hidden="true" />
              {tr(oText.retry, lang)}
            </button>
          </div>
        )}

        {data?.removed && (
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

        {data && !data.removed && (
          <>
            <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} showHelp showActiveHint />

            {!data.enough && (
              <div className="mt-6 rounded-3xl border border-dashed border-brand-300 bg-white p-8 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <CalendarX size={30} aria-hidden="true" />
                </span>
                <h2 className="mt-5 text-xl font-bold text-ink">{tr(oText.notEnoughTitle, lang)}</h2>
                <p className={`mx-auto mt-2 max-w-md text-body ${isMm ? "leading-[1.85]" : ""}`}>{tr(oText.notEnoughText, lang)}</p>
                <Link to="/checkin" className={`${btnPrimary} mt-6`}>
                  {tr(oText.startCheckin, lang)}
                  <ArrowRight size={19} aria-hidden="true" />
                </Link>
              </div>
            )}
            {data.enough && (
              <>
                <p className="mt-4 text-body">{tr(oText.window, lang)}</p>
                <HabitSection id="watch-title" title={tr(oText.watchTitle, lang)} lines={data.watch} tone="watch" lang={lang} maskOn={maskOn} emptyText={tr(oText.noneWatch, lang)} />
              </>
            )}
            <HabitSection id="help-title" title={tr(oText.helpTitle, lang)} lines={data.helping} tone="help" lang={lang} maskOn={maskOn} />
            <HabitSection id="weak-title" title={tr(oText.weakTitle, lang)} hint={tr(oText.weakHint, lang)} lines={data.weak} tone="weak" lang={lang} maskOn={maskOn} />
            {notEnoughList}

            <p className={`mt-6 flex items-start gap-2 text-sm text-muted ${isMm ? "leading-[1.9]" : "leading-relaxed"}`}>
              <Info size={16} className="mt-1 shrink-0" aria-hidden="true" />
              {tr(oText.footer, lang)}
            </p>
            <AgeNote lang={lang} note={ageNote} className="mt-6" />
          </>
        )}
      </div>
    </div>
  );
}
