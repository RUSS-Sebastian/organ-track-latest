import { Link } from "react-router-dom";
import { ArrowRight, CircleCheck, HeartPulse } from "lucide-react";
import DashboardPreview from "./DashboardPreview";
import { btnPrimary, btnSecondary, container } from "./styles";

export default function Hero({ t, lang, routeLang }) {
  const isMm = lang === "mm";
  const titleSize = isMm
    ? "text-[1.85rem] leading-[1.5] sm:text-[2.4rem] lg:text-[2.75rem]"
    : "text-[2.35rem] leading-[1.08] tracking-[-0.025em] sm:text-[3.1rem] lg:text-[3.6rem]";

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* Static, soft background: two colour glows and a faint dot grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-48 h-[560px] w-[560px] rounded-full bg-brand-100 opacity-70 blur-3xl" />
        <div className="absolute -left-48 top-48 h-[440px] w-[440px] rounded-full bg-[#e6f0fa] opacity-70 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#0b7a3e1f_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_30%,transparent_75%)]" />
      </div>

      <div className={`${container} relative grid items-center gap-12 pb-16 pt-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:pb-24 lg:pt-14`}>
        <div className="max-w-2xl">
          <p
            data-hero-item
            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-brand-800 backdrop-blur"
          >
            <HeartPulse size={16} aria-hidden="true" />
            {t.hero.eyebrow}
          </p>

          <h1 id="hero-title" data-hero-item className={`mt-5 font-extrabold text-ink ${titleSize}`}>
            {t.hero.titleBefore}
            <span className="relative inline-block whitespace-nowrap text-brand-700">
              {t.hero.titleHighlight}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1.5 left-0 h-3 w-full"
              >
                <path
                  data-hero-underline
                  d="M2 8 C 50 2, 150 2, 198 7"
                  fill="none"
                  stroke="#8fd3ad"
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="0"
                />
              </svg>
            </span>
            {t.hero.titleAfter}
          </h1>

          <p data-hero-item className="mt-6 max-w-xl text-lg leading-relaxed text-body sm:text-xl">
            {t.hero.subtitle}
          </p>

          <div data-hero-item className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" state={{ lang: routeLang }} className={`${btnPrimary} sm:px-7`}>
              {t.hero.primary}
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
            <Link to="/login" state={{ lang: routeLang }} className={`${btnSecondary} sm:px-7`}>
              {t.hero.secondary}
            </Link>
          </div>

          <ul data-hero-item className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {t.hero.points.map((point) => (
              <li key={point} className="flex items-center gap-2 font-medium text-ink">
                <CircleCheck size={20} className="shrink-0 text-brand-500" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <DashboardPreview t={t} lang={lang} />
      </div>
    </section>
  );
}
