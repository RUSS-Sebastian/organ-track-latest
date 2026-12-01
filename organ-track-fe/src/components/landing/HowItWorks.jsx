import { ChartLine, ChevronRight, ClipboardCheck, Sparkles } from "lucide-react";
import { formatNumber } from "./content";
import { container } from "./styles";
import { SectionHeading } from "./ui";

const ICONS = [ClipboardCheck, Sparkles, ChartLine];

export default function HowItWorks({ t, lang }) {
  const isMm = lang === "mm";

  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-20 bg-brand-50 py-20 sm:py-24">
      <div className={container}>
        <SectionHeading id="how-title" eyebrow={t.how.eyebrow} title={t.how.title} subtitle={t.how.subtitle} isMm={isMm} />

        {/* Stacked until there is room for three readable columns */}
        <ol data-reveal-group className="mx-auto mt-14 grid max-w-2xl gap-5 lg:max-w-none lg:grid-cols-3 lg:gap-8">
          {t.how.steps.map((step, i) => {
            const Icon = ICONS[i];
            return (
              <li
                key={step.title}
                data-reveal-child
                className="relative rounded-3xl border border-line bg-white p-6 shadow-[0_18px_40px_-30px_rgba(15,45,34,0.4)] sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-700 text-white shadow-[0_12px_24px_-12px_rgba(11,122,62,0.8)]">
                    <Icon size={26} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-bold uppercase tracking-[0.14em] text-brand-700">
                    {t.how.stepLabel} {formatNumber(i + 1, lang)}
                  </span>
                </div>
                <h3 className={`mt-6 font-bold text-ink ${isMm ? "text-[1.2rem]" : "text-[1.3rem] leading-snug"}`}>
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-body">{step.text}</p>

                {i < t.how.steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-[34px] top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-brand-700 shadow-sm lg:grid"
                  >
                    <ChevronRight size={18} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
