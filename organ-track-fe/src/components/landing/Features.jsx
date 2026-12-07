import { CalendarCheck, Languages, LayoutGrid, ShieldCheck, Stethoscope, TriangleAlert } from "lucide-react";
import { container } from "./styles";
import { SectionHeading } from "./ui";

const ICONS = [CalendarCheck, LayoutGrid, Stethoscope, TriangleAlert, Languages, ShieldCheck];

export default function Features({ t, lang }) {
  const isMm = lang === "mm";

  return (
    <section id="features" aria-labelledby="features-title" className="scroll-mt-20 py-20 sm:py-24">
      <div className={container}>
        <SectionHeading
          id="features-title"
          eyebrow={t.features.eyebrow}
          title={t.features.title}
          subtitle={t.features.subtitle}
          isMm={isMm}
        />

        <ul data-reveal-group className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((item, i) => {
            const Icon = ICONS[i];
            return (
              <li
                key={item.title}
                data-reveal-child
                className="group rounded-3xl border border-line bg-white p-6 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_24px_48px_-32px_rgba(15,45,34,0.45)] sm:p-7"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-700 transition-colors duration-300 group-hover:bg-brand-700 group-hover:text-white">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className={`mt-5 font-bold text-ink ${isMm ? "text-[1.15rem]" : "text-[1.2rem]"}`}>{item.title}</h3>
                <p className="mt-2.5 leading-relaxed text-body">{item.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
