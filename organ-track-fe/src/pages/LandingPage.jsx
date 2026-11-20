import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import LandingHeader from "../components/landing/LandingHeader";
import Hero from "../components/landing/Hero";
import HowItWorks from "../components/landing/HowItWorks";
import Features from "../components/landing/Features";
import Organs from "../components/landing/Organs";
import Results from "../components/landing/Results";
import Faq from "../components/landing/Faq";
import FinalCta from "../components/landing/FinalCta";
import LandingFooter from "../components/landing/LandingFooter";
import { content } from "../components/landing/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LANG_KEY = "landingLang";
const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";

// A ?lang=my / ?lang=en link wins (handy for sharing a Burmese link), then the
// remembered choice, then the browser's language, then English.
function initialLang() {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl === "my" || fromUrl === "mm") return "mm";
  if (fromUrl === "en") return "en";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "mm") return saved;
  } catch {
    // Storage can be blocked (private mode); fall through.
  }
  return (navigator.language || "").toLowerCase().startsWith("my") ? "mm" : "en";
}

export default function LandingPage() {
  const [lang, setLang] = useState(initialLang);
  const rootRef = useRef(null);
  const t = content[lang];
  // Login, Register and Terms use "my" for Burmese.
  const routeLang = lang === "mm" ? "my" : "en";

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Not saved; the page still works.
    }
    document.documentElement.lang = lang === "mm" ? "my" : "en";
    document.title = t.meta.title;
  }, [lang, t.meta.title]);

  useEffect(
    () => () => {
      document.documentElement.lang = "en";
      document.title = DEFAULT_TITLE;
    },
    [],
  );

  // A few calm, one-time animations. Nothing loops, and everything is
  // skipped for visitors who ask their device for reduced motion.
  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Hero: text, then the dashboard filling in like a real report.
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from(q("[data-hero-item]"), { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.09 })
          .fromTo(
            q("[data-hero-underline]"),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" },
            0.45,
          )
          .from(q("[data-hero-preview]"), { y: 36, autoAlpha: 0, duration: 0.9 }, 0.25)
          .from(
            q("[data-score-bar]"),
            { scaleX: 0, transformOrigin: "0% 50%", duration: 0.9, stagger: 0.1, ease: "power2.out" },
            0.8,
          )
          .from(q("[data-float-card]"), { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.15 }, 1.0)
          .fromTo(
            q("[data-chart-line]"),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.3, ease: "power1.inOut" },
            1.15,
          )
          .from(q("[data-chart-area]"), { autoAlpha: 0, duration: 0.8 }, 1.8)
          .from(
            q("[data-chart-dot]"),
            { scale: 0, transformOrigin: "50% 50%", duration: 0.45, ease: "back.out(2)" },
            2.3,
          );

        // Sections fade up once as they come into view.
        q("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 28,
            autoAlpha: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        q("[data-reveal-group]").forEach((group) => {
          gsap.from(group.querySelectorAll("[data-reveal-child]"), {
            y: 24,
            autoAlpha: 0,
            duration: 0.6,
            ease: "power2.out",
            stagger: Number(group.dataset.stagger || 0.08),
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          });
        });

        // Example score bars fill once, showing what a score looks like.
        q("[data-result-bar]").forEach((bar) => {
          gsap.from(bar, {
            scaleX: 0,
            transformOrigin: "0% 50%",
            duration: 1.1,
            ease: "power2.out",
            scrollTrigger: { trigger: bar, start: "top 92%", once: true },
          });
        });
      });

      // Web fonts change text height; re-measure trigger positions after they load.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} data-lang={lang} className="landing-root min-h-screen bg-white font-display text-body antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-700 focus:px-5 focus:py-3 focus:font-semibold focus:text-white"
      >
        {t.skip}
      </a>

      <LandingHeader t={t} lang={lang} setLang={setLang} routeLang={routeLang} />

      <main id="main">
        <Hero t={t} lang={lang} routeLang={routeLang} />
        <HowItWorks t={t} lang={lang} />
        <Features t={t} lang={lang} />
        <Organs t={t} lang={lang} />
        <Results t={t} lang={lang} />
        <Faq t={t} lang={lang} routeLang={routeLang} />
        <FinalCta t={t} lang={lang} routeLang={routeLang} />
      </main>

      <LandingFooter t={t} routeLang={routeLang} />
    </div>
  );
}
