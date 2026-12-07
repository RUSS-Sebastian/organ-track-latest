import { formatNumber } from "../landing/content";
import { tr } from "../questions/questionsText";
import { oText } from "./organText";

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
