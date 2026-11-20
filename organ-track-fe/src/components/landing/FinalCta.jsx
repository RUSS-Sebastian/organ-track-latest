import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { container } from "./styles";

export default function FinalCta({ t, lang, routeLang }) {
  const isMm = lang === "mm";

  return (
    <section aria-labelledby="cta-title" className="py-20 sm:py-24">
      <div className={container}>
        <div
          data-reveal
          className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-14 text-center sm:px-12 sm:py-16"
        >
          {/* Decorative rings and an ECG line, static */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -left-20 -top-24 h-72 w-72 rounded-full border-[28px] border-white/5" />
            <div className="absolute -bottom-28 -right-16 h-80 w-80 rounded-full border-[32px] border-white/5" />
            <svg viewBox="0 0 600 80" preserveAspectRatio="none" className="absolute bottom-6 left-0 h-16 w-full opacity-15">
              <path
                d="M0 50 H210 L230 50 L245 18 L262 70 L278 34 L292 50 H600"
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="relative mx-auto max-w-2xl">
            <h2
              id="cta-title"
              className={`font-extrabold text-white ${
                isMm ? "text-[1.6rem] sm:text-[2.1rem]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.6rem]"
              }`}
            >
              {t.cta.title}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-brand-100">{t.cta.subtitle}</p>

            <div className="mt-8 flex flex-col items-center gap-4">
              <Link
                to="/register"
                state={{ lang: routeLang }}
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-white px-8 text-lg font-bold text-brand-800 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.5)] transition-colors hover:bg-brand-50 sm:w-auto"
              >
                {t.cta.primary}
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
              <p className="text-brand-100">
                {t.cta.secondaryPrefix}{" "}
                <Link
                  to="/login"
                  state={{ lang: routeLang }}
                  className="inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4"
                >
                  {t.cta.secondary}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
