import { Stethoscope, TriangleAlert } from "lucide-react";
import { formatNumber } from "./content";
import { container, statusStyles } from "./styles";
import { SectionHeading, StatusPill } from "./ui";

// Example score shown on each card's bar (inside that status's range).
const EXAMPLE_SCORE = { good: 84, moderate: 67, attention: 48 };

export default function Results({ t, lang }) {
  const isMm = lang === "mm";

  return (
    <section aria-labelledby="results-title" className="py-20 sm:py-24">
      <div className={container}>
        <SectionHeading
          id="results-title"
          eyebrow={t.results.eyebrow}
          title={t.results.title}
          subtitle={t.results.subtitle}
          isMm={isMm}
        />

        <ul data-reveal-group className="mt-14 grid gap-5 md:grid-cols-3">
          {t.results.items.map((item) => {
            const style = statusStyles[item.key];
            const score = EXAMPLE_SCORE[item.key];
            return (
              <li key={item.key} data-reveal-child className={`rounded-3xl border border-line p-6 sm:p-7 ${style.soft}`}>
                <div className="flex items-center justify-between gap-3">
                  <StatusPill status={item.key} size="md">
                    {t.status[item.key]}
                  </StatusPill>
                  <span className="text-lg font-extrabold text-ink">{item.range}</span>
                </div>

                <div className="mt-6" aria-hidden="true">
                  <div className="flex items-baseline justify-between text-sm text-muted">
                    <span>{t.results.scoreLabel}</span>
                    <span className="text-2xl font-extrabold text-ink">{formatNumber(score, lang)}</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white">
                    <div data-result-bar className={`h-full rounded-full ${style.bar}`} style={{ width: `${score}%` }} />
                  </div>
                </div>

                <p className="mt-5 font-medium leading-relaxed text-ink">{item.text}</p>
              </li>
            );
          })}
        </ul>

        {/* Safety note: always visible, never hidden behind a click */}
        <div
          data-reveal
          className="mt-10 flex flex-col gap-5 rounded-3xl border border-brand-200 bg-brand-50 p-6 sm:flex-row sm:items-start sm:gap-6 sm:p-8"
        >
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-700 text-white">
            <Stethoscope size={26} aria-hidden="true" />
          </span>
          <div>
            <h3 className={`font-bold text-ink ${isMm ? "text-[1.2rem]" : "text-[1.35rem]"}`}>{t.safety.title}</h3>
            <p className="mt-2 max-w-3xl leading-relaxed text-body">{t.safety.text}</p>
            <p className="mt-4 flex items-start gap-2 font-semibold text-[#B91C1C]">
              <TriangleAlert size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
              {t.safety.emergency}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
