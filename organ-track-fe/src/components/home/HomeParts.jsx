import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Baby,
  Bell,
  Check,
  ChevronRight,
  CircleCheckBig,
  ClipboardCheck,
  ClipboardPlus,
  Eye,
  EyeOff,
  HeartPulse,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Scissors,
  X,
} from "lucide-react";
import { formatResetHour } from "../../utils/checkInClock";
import { formatReminderHour } from "../../utils/displayPrefs";
import { isPrivateOrgan } from "../questions/organVisuals";
import { tileText } from "../organ/buildUpLogic";
import { tr } from "../questions/questionsText";
import MeasurementSparkline from "../clinic/MeasurementSparkline";
import { formatClinicDate, shouldMaskItem } from "../clinic/clinicSummaryLogic";
import { useMaskReveal, useMaskRevealMap } from "../checkin/usePrivacyMask";
import { hText } from "./homeText";

/** Today's check-in: start it, or "done for today". */
export function CheckinCard({ lang, state, resetHour = 0 }) {
  const done = state === "done";
  const doneText = resetHour !== 0
    ? tr(hText.checkinDoneAt, lang, { time: formatResetHour(resetHour, lang) })
    : tr(hText.checkinDone, lang);
  return (
    <div
      className={`flex h-full flex-col rounded-3xl border p-6 ${
        done ? "border-line bg-white" : "border-brand-700 bg-brand-700 text-white shadow-[0_24px_50px_-28px_rgba(11,122,62,0.9)]"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${done ? "bg-brand-100 text-brand-700" : "bg-white/15 text-white"}`}
        >
          {done ? <CircleCheckBig size={24} aria-hidden="true" /> : <ClipboardCheck size={24} aria-hidden="true" />}
        </span>
        <h2 className={`text-lg font-bold ${done ? "text-ink" : "text-white"}`}>{tr(hText.checkinTitle, lang)}</h2>
        {done && (
          <span className="ml-auto rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-800">
            {tr(hText.checkinDoneBadge, lang)}
          </span>
        )}
      </div>
      <p className={`mt-3 leading-relaxed ${done ? "text-body" : "text-brand-50"}`}>
        {done ? doneText : tr(hText.checkinTodo, lang)}
      </p>
      <div className="mt-auto pt-5">
        {state === "loading" ? (
          <div className="h-12 w-44 animate-pulse rounded-full bg-white/25 motion-reduce:animate-none" aria-hidden="true" />
        ) : (
          <Link
            to="/checkin"
            className={`inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-semibold transition-colors duration-200 ${
              done ? "border border-line text-ink hover:bg-brand-50" : "bg-white text-brand-800 hover:bg-brand-50"
            }`}
          >
            {done ? tr(hText.openCheckin, lang) : tr(hText.start, lang)}
            <ArrowRight size={19} aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

/** One line about the whole body. Counts only: no scores and no grades. */
export function SummaryCard({ lang, text }) {
  return (
    <div className="flex h-full flex-col justify-center rounded-3xl border border-line bg-white p-6">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
        <LayoutGrid size={24} aria-hidden="true" />
      </span>
      <h2 className={`mt-4 text-lg font-bold text-ink ${lang === "mm" ? "leading-[1.7]" : "leading-snug"}`}>{tr(hText.overviewTitle, lang)}</h2>
      <p className={`mt-2 text-body ${lang === "mm" ? "leading-[1.85]" : "leading-relaxed"}`}>{text}</p>
    </div>
  );
}

/** One organ: picture, name and how many habits are building up on it. Opens the organ page. */
export function OrganCard({ lang, organ, maskOn = false }) {
  if (organ.removed) return <RemovedOrganCard lang={lang} organ={organ} />;
  const masked = Boolean(maskOn && isPrivateOrgan(organ.name));
  const Icon = masked ? EyeOff : organ.icon;
  const label = masked ? tr(hText.privateOrgan, lang) : organ.label;
  const text = tileText(organ, lang);
  const watching = organ.enough && organ.watch > 0;

  return (
    <Link
      data-organ-card
      to={`/each-organ/${organ.id}`}
      aria-label={tr(hText.organAria, lang, { name: label, status: text })}
      className="group flex h-full flex-col rounded-3xl border border-line bg-white p-4 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_20px_40px_-28px_rgba(15,45,34,0.5)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-50">
          {!masked && organ.image ? (
            <img src={organ.image} alt="" width="52" height="52" decoding="async" className="h-[52px] w-[52px] object-contain transition-transform duration-300 group-hover:scale-105" />
          ) : (
            Icon && <Icon size={28} className="text-brand-700" aria-hidden="true" />
          )}
        </span>
        <ChevronRight size={20} className="mt-1 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </div>

      <p className={`mt-3 font-bold text-ink ${lang === "mm" ? "text-[1rem] leading-[1.6]" : "text-[1.05rem] leading-snug"}`}>
        {label}
      </p>

      <p className={`mt-auto flex items-start gap-2 pt-3 text-sm font-semibold text-body ${lang === "mm" ? "leading-[1.8]" : "leading-snug"}`}>
        {watching && <span aria-hidden="true" className="mt-[0.4em] h-2.5 w-2.5 shrink-0 rounded-full bg-[#C98A00]" />}
        <span className="min-w-0">{text}</span>
      </p>
    </Link>
  );
}

/** An organ taken out in an operation: muted, no score or status. Still opens the organ page. */
function RemovedOrganCard({ lang, organ }) {
  const Icon = organ.icon;
  return (
    <Link
      data-organ-card
      to={`/each-organ/${organ.id}`}
      aria-label={tr(hText.removedAria, lang, { name: organ.label })}
      className="group flex h-full flex-col rounded-3xl border border-dashed border-[#C9D6CF] bg-[#F4F7F5] p-4 transition-colors duration-300 hover:border-brand-300 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/80">
          {organ.image ? (
            <img src={organ.image} alt="" width="52" height="52" decoding="async" className="h-[52px] w-[52px] object-contain opacity-45 grayscale" />
          ) : (
            Icon && <Icon size={28} className="text-muted" aria-hidden="true" />
          )}
        </span>
        <ChevronRight size={20} className="mt-1 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </div>

      <p className={`mt-3 font-bold text-body ${lang === "mm" ? "text-[1rem] leading-[1.6]" : "text-[1.05rem] leading-snug"}`}>
        {organ.label}
      </p>

      <div className="mt-auto pt-3">
        <p className={`flex items-start gap-1.5 text-sm font-semibold text-muted ${lang === "mm" ? "leading-[1.7]" : "leading-snug"}`}>
          <Scissors size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {tr(hText.removed, lang)}
        </p>
      </div>
    </Link>
  );
}

const REMINDER_ICONS = { start: ClipboardPlus, review: RefreshCw, pregnancy: Baby };

/**
 * Health profile reminder (start / review / pregnancy). Start and review can be
 * dismissed; the pregnancy one only offers "Update".
 */
export function HealthReminder({ lang, kind, to, onDismiss, maskOn = false }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const text = hText.reminder[kind];
  if (!text) return null;
  if (kind === "pregnancy" && maskOn && !revealed) {
    return (
      <section
        aria-labelledby="hp-reminder-title"
        className="flex flex-col gap-4 rounded-3xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6"
      >
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-brand-700">
            <ClipboardPlus size={24} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="hp-reminder-title" className={`text-lg font-bold text-ink ${lang === "mm" ? "leading-[1.7]" : "leading-snug"}`}>
              {lang === "mm" ? "ကိုယ်ရေးကိုယ်တာ ကျန်းမာရေး ပရိုဖိုင် သတိပေးချက်" : "Personal health profile reminder"}
            </h2>
            <p className={`mt-1 text-body ${lang === "mm" ? "leading-[1.8]" : "leading-relaxed"}`}>
              {lang === "mm"
                ? "ကိုယ်ရေးလုံခြုံမှု အကာအကွယ် ဖွင့်ထားသဖြင့် အကြောင်းအရာကို ဖုံးထားပါသည်။"
                : "Details are hidden while Privacy Shield is on."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <button
            type="button"
            data-testid="reveal-home-pregnancy-reminder"
            onClick={reveal}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 font-semibold text-brand-700 transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50 sm:flex-none"
          >
            <Eye size={19} aria-hidden="true" />
            {lang === "mm" ? "သတိပေးချက် ကြည့်ရန်" : "Show reminder"}
          </button>
        </div>
      </section>
    );
  }
  const Icon = REMINDER_ICONS[kind];
  const canDismiss = kind !== "pregnancy";
  return (
    <section
      aria-labelledby="hp-reminder-title"
      className="flex flex-col gap-4 rounded-3xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-brand-700">
          <Icon size={24} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="hp-reminder-title" className={`text-lg font-bold text-ink ${lang === "mm" ? "leading-[1.7]" : "leading-snug"}`}>
            {tr(text.title, lang)}
          </h2>
          <p className={`mt-1 text-body ${lang === "mm" ? "leading-[1.8]" : "leading-relaxed"}`}>{tr(text.text, lang)}</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
        <Link
          to={to}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand-700 px-6 font-semibold text-white transition-colors duration-200 hover:bg-brand-800 sm:flex-none"
        >
          {tr(text.action, lang)}
          <ArrowRight size={19} aria-hidden="true" />
        </Link>
        {canDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 font-semibold text-body transition-colors duration-200 hover:text-ink sm:flex-none"
          >
            <X size={19} aria-hidden="true" />
            {tr(hText.reminderDismiss, lang)}
          </button>
        )}
      </div>
    </section>
  );
}

/** Shapes shown while the page loads, matching the real layout. */
export function HomeSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="h-52 rounded-3xl bg-line/70" />
        <div className="h-52 rounded-3xl bg-white" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-52 rounded-3xl bg-white" />
        ))}
      </div>
    </div>
  );
}

/** Persistent, high-contrast active warning banner for open_signs on Home. */
export function OpenSignsBanner({ signs, lang, maskOn, onSnooze }) {
  const [revealed, revealSign] = useMaskRevealMap(maskOn);
  const [busyId, setBusyId] = useState(null);
  const [snoozeError, setSnoozeError] = useState("");

  if (!Array.isArray(signs) || signs.length === 0) return null;

  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";

  const handleSnooze = async (sign) => {
    if (!onSnooze || busyId !== null) return;
    setBusyId(sign.id);
    setSnoozeError("");
    try {
      await onSnooze(sign);
    } catch {
      setSnoozeError(tr(hText.openSignSnoozeError, lang));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section
      role="region"
      aria-labelledby="home-open-signs-title"
      className="rounded-3xl border-2 border-[#E6B84C] bg-[#FFFBEB] p-5 text-ink sm:p-6"
    >
      <div className="flex flex-wrap items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FFF0C2] text-[#7A5200]">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="home-open-signs-title" className={`text-lg font-extrabold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
            {tr(hText.openSignsTitle, lang)}
          </h2>
          <p className={`mt-1 text-sm text-[#5E4200] ${leading}`}>{tr(hText.openSignsSubtitle, lang)}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5">
        {signs.map((sign) => {
          const key = `home-sign:${sign.id ?? sign.sign_code}`;
          const masked = shouldMaskItem(sign, maskOn, revealed, key);
          const label = isMm && sign.label_mm ? sign.label_mm : sign.label_en;
          const statusEntry = hText.openSignStatus[sign.status] ?? { en: sign.status, mm: sign.status };

          return (
            <li
              key={key}
              className="flex flex-col gap-3 rounded-2xl border border-[#EED28A] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full border border-[#F2D57E] bg-[#FFF4CC] px-2.5 py-0.5 text-xs font-bold text-[#7A5200]">
                    {tr(statusEntry, lang)}
                  </span>
                  {sign.opened_on && (
                    <span className="text-xs font-semibold text-muted">{formatClinicDate(sign.opened_on, lang)}</span>
                  )}
                </div>

                {masked ? (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => revealSign(key)}
                      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
                    >
                      <Eye size={17} className="shrink-0" aria-hidden="true" />
                      <span>{tr(hText.openSignReveal, lang)}</span>
                    </button>
                  </div>
                ) : (
                  <p className={`break-words font-bold text-ink ${leading}`}>{label}</p>
                )}
              </div>

              {sign.snoozeable === true && (
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => handleSnooze(sign)}
                  className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60 sm:w-auto"
                >
                  {busyId === sign.id ? (
                    <>
                      <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                      {tr(hText.openSignSnoozing, lang)}
                    </>
                  ) : (
                    <>
                      <Check size={17} aria-hidden="true" />
                      {tr(hText.openSignSnooze, lang)}
                    </>
                  )}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {snoozeError && (
        <p role="alert" className={`mt-3 text-sm font-semibold text-[#B91C1C] ${leading}`}>
          {snoozeError}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <Link
          to="/questions/daily"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#7A5200] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#5E3E00] sm:w-auto"
        >
          {tr(hText.openSignCheckIn, lang)}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
        <Link
          to="/clinic-summary"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#DFC072] bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-[#FFF9E6] sm:w-auto"
        >
          {tr(hText.openSignClinic, lang)}
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** Compact Home section showing BP, sugar, and weight sparklines linking to /clinic-summary. */
export function RecentMeasurementsSection({ measurements, lang }) {
  const items = [
    { kind: "bp", title: tr(hText.bpTitle, lang), entries: measurements?.bp ?? [] },
    { kind: "sugar", title: tr(hText.sugarTitle, lang), entries: measurements?.sugar ?? [] },
    { kind: "weight", title: tr(hText.weightTitle, lang), entries: measurements?.weight ?? [] },
  ].filter((item) => Array.isArray(item.entries) && item.entries.length > 0);

  if (items.length === 0) return null;

  const isMm = lang === "mm";

  return (
    <section aria-labelledby="home-meas-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <HeartPulse size={22} aria-hidden="true" />
          </span>
          <h2 id="home-meas-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
            {tr(hText.recentMeasurementsTitle, lang)}
          </h2>
        </div>

        <Link
          to="/clinic-summary"
          className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
        >
          {tr(hText.recentMeasurementsLink, lang)}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.kind}
            to="/clinic-summary"
            className="block rounded-2xl border border-line bg-[#FAFDFB] p-4 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
          >
            <h3 className={`mb-2 text-sm font-bold text-muted ${isMm ? "leading-[1.7]" : ""}`}>{item.title}</h3>
            <MeasurementSparkline kind={item.kind} title={item.title} entries={item.entries} lang={lang} compact />
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Calm in-app reminder banner shown on Home when user's daily reminder is due. */
export function DailyCheckinReminderBanner({ lang, hour }) {
  const isMm = lang === "mm";
  return (
    <section
      role="status"
      aria-labelledby="daily-reminder-banner-title"
      className="flex flex-col gap-4 rounded-3xl border border-brand-200 bg-brand-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-brand-700">
          <Bell size={24} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 id="daily-reminder-banner-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.7]" : "leading-snug"}`}>
            {tr(hText.dailyReminderTitle, lang)}
          </h2>
          <p className={`mt-1 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
            {tr(hText.dailyReminderText, lang, { time: formatReminderHour(hour, lang) })}
          </p>
        </div>
      </div>
      <Link
        to="/checkin"
        className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-brand-700 px-6 font-semibold text-white transition-colors duration-200 hover:bg-brand-800 sm:w-auto"
      >
        {tr(hText.dailyReminderAction, lang)}
        <ArrowRight size={19} aria-hidden="true" />
      </Link>
    </section>
  );
}
