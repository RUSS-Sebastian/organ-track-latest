import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { formatNumber } from "../landing/content";
import { tr } from "../questions/questionsText";
import { oText } from "./organText";

const RING_COLOR = { good: "#14ae5c", moderate: "#F2B705", attention: "#E5484D" };

/** Circular score (0–100) in the status colour. */
export function ScoreRing({ score, statusKey, lang }) {
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  return (
    <div className="relative grid h-36 w-36 shrink-0 place-items-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e3ece7" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={RING_COLOR[statusKey]}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="relative text-center">
        <p className={`text-4xl font-extrabold tabular-nums text-ink ${lang === "mm" ? "leading-[1.45]" : "leading-none"}`}>
          {formatNumber(Math.round(value), lang)}
        </p>
        <p className="mt-1 text-sm font-semibold text-muted">{tr(oText.scoreLabel, lang)}</p>
      </div>
    </div>
  );
}

/** Previous day / date input / next day / latest. */
export function DateNav({ lang, value, max, latest, onChange, label }) {
  const isMax = value >= max;
  const shift = (days) => {
    const d = new Date(value + "T00:00:00");
    d.setDate(d.getDate() + days);
    const next = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (next <= max) onChange(next);
  };
  const iconBtn =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
      <button type="button" onClick={() => shift(-1)} aria-label={tr(oText.previousDay, lang)} className={iconBtn}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <label className="relative flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-3xl border border-line bg-white px-4 py-1.5 text-center font-semibold text-ink has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 sm:flex-none">
        <CalendarDays size={18} className="shrink-0 text-brand-700" aria-hidden="true" />
        <span className="min-w-0">{label}</span>
        <input
          type="date"
          value={value}
          max={max}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          aria-label={tr(oText.pickDate, lang)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
      <button type="button" onClick={() => shift(1)} disabled={isMax} aria-label={tr(oText.nextDay, lang)} className={iconBtn}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
      </div>
      {latest && value !== latest && (
        <button
          type="button"
          onClick={() => onChange(latest)}
          className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
        >
          {tr(oText.latest, lang)}
        </button>
      )}
    </div>
  );
}

const TONES = {
  good: "border-brand-200 bg-brand-50 [&_[data-icon]]:bg-brand-600",
  bad: "border-[#F5C2C2] bg-[#FDF3F3] [&_[data-icon]]:bg-[#E5484D]",
  watch: "border-[#F5D58A] bg-[#FFFAEB] [&_[data-icon]]:bg-[#C98A00]",
  todo: "border-line bg-white [&_[data-icon]]:bg-brand-700",
};

/** One list of AI findings (helped / hurt / watch / what to do). */
export function InsightCard({ lang, title, icon, tone, items, numbered = false, emptyText, textLang = lang }) {
  const Icon = icon;
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  return (
    <section className={`rounded-3xl border p-5 sm:p-6 ${TONES[tone]}`}>
      <h3 className="flex items-center gap-3 text-lg font-bold text-ink">
        <span data-icon className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white">
          <Icon size={20} aria-hidden="true" />
        </span>
        {title}
      </h3>
      {list.length === 0 ? (
        <p className="mt-4 text-body">{emptyText ?? tr(oText.nothingNoted, lang)}</p>
      ) : (
        <ol className="mt-4 space-y-3">
          {list.map((item, i) => (
            <li key={i} className={`flex gap-3 text-ink ${textLang === "mm" ? "leading-[1.9]" : "leading-relaxed"}`}>
              {numbered ? (
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-800">
                  {formatNumber(i + 1, lang)}
                </span>
              ) : (
                <span aria-hidden="true" className="mt-[0.6em] h-2 w-2 shrink-0 rounded-full bg-current opacity-50" />
              )}
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function OrganSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
      <div className="h-56 rounded-3xl bg-white" />
      <div className="mt-6 h-80 rounded-3xl bg-white" />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-40 rounded-3xl bg-white" />
        ))}
      </div>
    </div>
  );
}
