import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { container } from "./styles";
import { SectionHeading } from "./ui";

function FaqItem({ question, answer, open, onToggle }) {
  const id = useId();
  const buttonId = `${id}-q`;
  const panelId = `${id}-a`;

  return (
    <li data-reveal-child className={`rounded-2xl border bg-white transition-colors duration-300 ${open ? "border-brand-200" : "border-line"}`}>
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-4 text-left text-[1.05rem] font-semibold text-ink sm:px-6 sm:text-lg"
        >
          <span>{question}</span>
          <span
            aria-hidden="true"
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-300 ${
              open ? "bg-brand-700 text-white" : "bg-brand-50 text-brand-700"
            }`}
          >
            <Plus size={20} className={`transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
          </span>
        </button>
      </h3>
      {/* grid-rows 0fr -> 1fr gives a smooth open/close without measuring heights */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 leading-relaxed text-body sm:px-6 sm:pb-6">{answer}</p>
        </div>
      </div>
    </li>
  );
}

export default function Faq({ t, lang, routeLang }) {
  const isMm = lang === "mm";
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 bg-brand-50 py-20 sm:py-24">
      <div className={`${container} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            id="faq-title"
            eyebrow={t.faq.eyebrow}
            title={t.faq.title}
            subtitle={t.faq.subtitle}
            isMm={isMm}
            align="left"
          />
          <Link
            to="/register"
            state={{ lang: routeLang }}
            className="mt-6 inline-flex min-h-12 items-center gap-2 font-semibold text-brand-700 underline-offset-4 hover:underline"
          >
            {t.cta.primary}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <ul data-reveal-group className="space-y-3">
          {t.faq.items.map((item, i) => (
            <FaqItem
              key={item.q}
              question={item.q}
              answer={item.a}
              open={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
