import { CircleDashed, Eye, Sprout, Stethoscope, TriangleAlert } from "lucide-react";
import { container } from "./styles";
import { SectionHeading } from "./ui";
import { tileText } from "../organ/buildUpLogic";

const LOOK = {
  watch: { icon: Eye, card: "bg-[#FFFAEB]", badge: "bg-[#C98A00]" },
  help: { icon: Sprout, card: "bg-brand-50", badge: "bg-brand-600" },
  unknown: { icon: CircleDashed, card: "bg-[#F4F7F5]", badge: "bg-muted" },
};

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
            const { icon: Icon, card, badge } = LOOK[item.key];
            return (
              <li key={item.key} data-reveal-child className={`rounded-3xl border border-line p-6 sm:p-7 ${card}`}>
                <h3 className="flex items-center gap-3 text-lg font-bold text-ink">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white ${badge}`}>
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">{item.title}</span>
                </h3>
                {/* The same words an organ tile shows in the app */}
                <p className="mt-5 rounded-2xl bg-white px-4 py-3 font-bold text-ink">{tileText(item, lang)}</p>
                <p className="mt-4 font-medium leading-relaxed text-ink">{item.text}</p>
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
