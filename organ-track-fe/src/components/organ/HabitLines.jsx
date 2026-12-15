import { Eye, TrendingUp } from "lucide-react";
import { useMaskReveal } from "../checkin/usePrivacyMask";
import { tr } from "../questions/questionsText";
import { habitTitle, improvingBadgeText, isHidden, isImprovingHabit, lineCountText } from "./buildUpLogic";
import { oText } from "./organText";

const DOT = { watch: "bg-[#C98A00]", help: "bg-brand-600", weak: "bg-muted" };

/** One habit of an organ. A private habit stays neutral until tapped while the mask is on. */
function HabitLine({ line, lang, maskOn, tone }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const hidden = isHidden(line, maskOn) && !revealed;
  const leading = lang === "mm" ? "leading-[1.85]" : "leading-relaxed";
  const improving = !hidden && tone === "watch" && isImprovingHabit(line);
  return (
    <li className="rounded-2xl border border-line bg-white p-4">
      <p className={`flex items-start gap-3 text-lg font-bold text-ink ${leading}`}>
        <span aria-hidden="true" className={`mt-[0.6em] h-2.5 w-2.5 shrink-0 rounded-full ${DOT[tone]}`} />
        <span className="min-w-0 break-words">{habitTitle(line, hidden, lang)}</span>
      </p>
      {hidden ? (
        <button
          type="button"
          onClick={reveal}
          className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-4 font-semibold text-brand-700"
        >
          <Eye size={18} aria-hidden="true" />
          {tr(oText.tapToSee, lang)}
        </button>
      ) : (
        <div className={`mt-1 pl-[1.4rem] ${leading}`}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-body">{lineCountText(line, lang)}</p>
            {improving && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-800">
                <TrendingUp size={14} className="shrink-0 text-brand-700" aria-hidden="true" />
                <span>{improvingBadgeText(lang)}</span>
              </span>
            )}
          </div>
          <p className="mt-1 text-body">{lang === "mm" ? line.reason_mm : line.reason_en}</p>
          <p className="mt-1 text-sm text-muted">{tr(oText.strength[line.strength], lang)}</p>
        </div>
      )}
    </li>
  );
}

/** A titled group of habit lines. Renders nothing when empty unless it has an empty text. */
export default function HabitSection({ id, title, hint, lines, tone, lang, maskOn, emptyText }) {
  if (lines.length === 0 && !emptyText) return null;
  return (
    <section aria-labelledby={id} className="mt-6">
      <h2 id={id} className="text-xl font-bold text-ink">
        {title}
      </h2>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {lines.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-line bg-white p-4 text-body">{emptyText}</p>
      ) : (
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {lines.map((line) => (
            <HabitLine key={`${line.code}-${line.effect}`} line={line} lang={lang} maskOn={maskOn} tone={tone} />
          ))}
        </ul>
      )}
    </section>
  );
}
