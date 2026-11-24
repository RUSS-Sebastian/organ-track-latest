import { Link } from "react-router-dom";
import { ArrowRight, Baby, ChevronRight, CircleCheckBig, ClipboardCheck, ClipboardPlus, RefreshCw, Scissors, X } from "lucide-react";
import { formatNumber } from "../landing/content";
import { statusStyles } from "../landing/styles";
import { StatusPill } from "../landing/ui";
import { tr } from "../questions/questionsText";
import { hText } from "./homeText";

/** Today's check-in: start it, or "done for today". */
export function CheckinCard({ lang, state }) {
  const done = state === "done";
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
        {done ? tr(hText.checkinDone, lang) : tr(hText.checkinTodo, lang)}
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

/** Counts per status, a proportional bar and a one-line takeaway. */
export function SummaryCard({ lang, counts, updatedLabel, statusLabels }) {
  const total = counts.good + counts.moderate + counts.attention;
  const message =
    counts.attention > 1
      ? tr(hText.attentionMany, lang, { n: formatNumber(counts.attention, lang) })
      : counts.attention === 1
        ? tr(hText.attentionOne, lang)
        : counts.moderate > 0
          ? tr(hText.moderateOnly, lang)
          : tr(hText.allGood, lang);

  return (
    <div className="flex h-full flex-col rounded-3xl border border-line bg-white p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-ink">{tr(hText.overviewTitle, lang)}</h2>
        {updatedLabel && <p className="text-sm font-medium text-muted">{updatedLabel}</p>}
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2.5">
        {["good", "moderate", "attention"].map((key) => (
          <div key={key} className={`rounded-2xl px-3 py-3 ${statusStyles[key].soft}`}>
            <dd className={`text-2xl font-extrabold text-ink ${lang === "mm" ? "leading-[1.5]" : ""}`}>{formatNumber(counts[key], lang)}</dd>
            <dt className="mt-0.5 flex items-center gap-1.5 text-[0.8rem] font-semibold leading-tight text-body">
              <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${statusStyles[key].dot}`} />
              {statusLabels[key]}
            </dt>
          </div>
        ))}
      </dl>

      {total > 0 && (
        <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
          {["attention", "moderate", "good"].map((key) =>
            counts[key] > 0 ? (
              <div key={key} className={statusStyles[key].bar} style={{ width: `${(counts[key] / total) * 100}%` }} />
            ) : null,
          )}
        </div>
      )}

      <p className="mt-4 leading-relaxed text-body">{message}</p>
    </div>
  );
}

/** Segmented filter: All / Needs attention / Moderate / Good, with counts. */
export function StatusFilter({ lang, value, onChange, counts, statusLabels }) {
  const options = [
    ["all", tr(hText.all, lang), counts.all ?? counts.good + counts.moderate + counts.attention],
    ["attention", statusLabels.attention, counts.attention],
    ["moderate", statusLabels.moderate, counts.moderate],
    ["good", statusLabels.good, counts.good],
  ];
  return (
    <div role="group" aria-label={tr(hText.filterLabel, lang)} className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map(([key, label, count]) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 font-semibold transition-colors duration-200 ${
              active ? "border-brand-700 bg-brand-700 text-white" : "border-line bg-white text-body hover:border-brand-300 hover:text-ink"
            }`}
          >
            {key !== "all" && (
              <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${statusStyles[key].dot} ${active ? "ring-2 ring-white/70" : ""}`} />
            )}
            {label}
            <span className={`text-sm ${active ? "text-white/80" : "text-muted"}`}>{formatNumber(count, lang)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** One organ: picture, name, score, status and a small bar. Opens the organ page. */
export function OrganCard({ lang, organ, statusLabel }) {
  if (organ.removed) return <RemovedOrganCard lang={lang} organ={organ} />;
  const style = statusStyles[organ.statusKey];
  const Icon = organ.icon;
  const hasScore = typeof organ.score === "number";
  const scoreText = hasScore ? formatNumber(Math.round(organ.score), lang) : "–";

  return (
    <Link
      data-organ-card
      to={`/each-organ/${organ.id}`}
      aria-label={tr(hText.organAria, lang, { name: organ.label, status: statusLabel, score: scoreText })}
      className="group flex h-full flex-col rounded-3xl border border-line bg-white p-4 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_20px_40px_-28px_rgba(15,45,34,0.5)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ${style.soft}`}>
          {organ.image ? (
            <img src={organ.image} alt="" width="52" height="52" loading="lazy" decoding="async" className="h-[52px] w-[52px] object-contain transition-transform duration-300 group-hover:scale-105" />
          ) : (
            Icon && <Icon size={28} className="text-brand-700" aria-hidden="true" />
          )}
        </span>
        <ChevronRight size={20} className="mt-1 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </div>

      <p className={`mt-3 font-bold text-ink ${lang === "mm" ? "text-[1rem] leading-[1.6]" : "text-[1.05rem] leading-snug"}`}>
        {organ.label}
      </p>

      <div className="mt-auto pt-3">
        {/* Badge drops below the score on narrow cards instead of overflowing */}
        <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-2">
          <p className="leading-none">
            <span className="text-[1.75rem] font-extrabold tabular-nums text-ink">{scoreText}</span>
            {hasScore && <span className="ml-0.5 text-sm font-semibold text-muted">{tr(hText.outOf, lang)}</span>}
          </p>
          <StatusPill status={organ.statusKey}>{statusLabel}</StatusPill>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${hasScore ? Math.max(4, Math.min(100, organ.score)) : 0}%` }} />
        </div>
      </div>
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
            <img src={organ.image} alt="" width="52" height="52" loading="lazy" decoding="async" className="h-[52px] w-[52px] object-contain opacity-45 grayscale" />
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
export function HealthReminder({ lang, kind, to, onDismiss }) {
  const text = hText.reminder[kind];
  if (!text) return null;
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
      <div className="mt-8 flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-11 w-28 rounded-full bg-white" />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-52 rounded-3xl bg-white" />
        ))}
      </div>
    </div>
  );
}
