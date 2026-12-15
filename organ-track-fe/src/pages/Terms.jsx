import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheck,
  FileText,
  Info,
  ListOrdered,
  TriangleAlert,
  X,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import logo from "../assets/landing/organtrack-logo.svg";
import { LanguageToggle } from "../components/landing/LandingHeader";
import { formatNumber } from "../components/landing/content";
import { btnPrimary, btnSecondary, container } from "../components/landing/styles";
import { LAST_UPDATED, sections, ui } from "../components/terms/termsContent";

gsap.registerPlugin(useGSAP);

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";

// A logged-out visitor may have picked Burmese on the landing page.
function landingLanguage() {
  try {
    return localStorage.getItem("landingLang") === "mm" ? "my" : null;
  } catch {
    return null;
  }
}

function SectionNumber({ n, lang }) {
  return formatNumber(String(n).padStart(2, "0"), lang === "my" ? "mm" : "en");
}

function Block({ block, lang }) {
  if (block.type === "p") {
    return <p className="leading-relaxed text-body">{block[lang]}</p>;
  }

  if (block.type === "list") {
    return (
      <ul className="space-y-3">
        {block.items.map((item) => (
          <li key={item.en} className="flex gap-3 leading-relaxed text-body">
            <span aria-hidden="true" className="mt-[0.65em] h-2 w-2 shrink-0 rounded-full bg-brand-500" />
            <span>{item[lang]}</span>
          </li>
        ))}
      </ul>
    );
  }

  const warning = block.tone === "warning";
  const Icon = warning ? TriangleAlert : Info;
  return (
    <div
      className={`flex gap-3 rounded-2xl border p-4 sm:p-5 ${
        warning ? "border-[#F5D58A] bg-[#FFF8E6] text-[#7A4B00]" : "border-[#CFE0F3] bg-[#EEF5FC] text-[#174A7C]"
      }`}
    >
      <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p className="font-medium leading-relaxed">{block[lang]}</p>
    </div>
  );
}

export default function Terms() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const rootRef = useRef(null);

  const formData = location.state?.formData ?? {};
  const fromRegister = location.state?.from === "register";
  const fromPath = typeof location.state?.from === "string" && location.state.from.startsWith("/") ? location.state.from : null;

  // "en" / "my", the codes Register and Login use.
  const [chosenLang, setChosenLang] = useState(null);
  const urlLang = new URLSearchParams(location.search).get("lang");
  const lang =
    chosenLang ||
    location.state?.lang ||
    (urlLang === "my" || urlLang === "mm" ? "my" : urlLang === "en" ? "en" : null) ||
    (user ? (user.language_preference === "Bur" ? "my" : "en") : landingLanguage() || "en");
  const isMy = lang === "my";

  const [activeSection, setActiveSection] = useState(1);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section being read in the contents list.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(Number(entry.target.dataset.section));
        });
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    rootRef.current?.querySelectorAll("[data-section]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.lang = isMy ? "my" : "en";
    document.title = `${ui.title[lang]} — OrganTrack`;
  }, [lang, isMy]);

  useEffect(
    () => () => {
      document.documentElement.lang = "en";
      document.title = DEFAULT_TITLE;
    },
    [],
  );

  // One calm fade-in for the header area; skipped for reduced motion.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-terms-hero]", { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" });
      });
    },
    { scope: rootRef },
  );

  const goBack = () =>
    navigate(fromRegister ? "/register" : (fromPath || "/"), fromRegister ? { state: { formData, lang } } : undefined);
  const handleAccept = () => navigate("/register", { state: { ...formData, termsAccepted: true, lang } });
  const handleDecline = () => navigate("/register", { state: { ...formData, termsAccepted: false, lang } });

  const backLabel = fromRegister ? ui.backToSignUp[lang] : ui.back[lang];

  const contentsLinks = (onPick) =>
    sections.map((section, i) => {
      const n = i + 1;
      const active = activeSection === n;
      return (
        <li key={section.title.en}>
          <a
            href={`#section-${n}`}
            onClick={onPick}
            aria-current={active ? "true" : undefined}
            className={`flex min-h-11 items-start gap-3 rounded-xl px-3 py-2 text-[0.95rem] transition-colors ${
              active ? "bg-brand-50 font-semibold text-brand-800" : "text-body hover:bg-brand-50/60 hover:text-ink"
            }`}
          >
            <span className={`w-6 shrink-0 font-bold ${active ? "text-brand-700" : "text-muted"}`}>
              <SectionNumber n={n} lang={lang} />
            </span>
            <span>{section.title[lang]}</span>
          </a>
        </li>
      );
    });

  return (
    <div
      ref={rootRef}
      id="top"
      data-lang={isMy ? "mm" : "en"}
      className="public-page min-h-screen bg-white font-display text-body antialiased"
    >
      <a
        href="#terms-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand-700 focus:px-5 focus:py-3 focus:font-semibold focus:text-white"
      >
        {isMy ? "ပင်မအကြောင်းအရာသို့ သွားရန်" : "Skip to main content"}
      </a>

      {/* Header */}
      <header
        className={`sticky top-0 z-50 border-b transition-[background-color,box-shadow] duration-300 ${
          scrolled
            ? "border-line bg-white/90 shadow-[0_4px_20px_-12px_rgba(15,45,34,0.25)] backdrop-blur-md"
            : "border-line bg-white"
        }`}
      >
        <div className={`${container} flex h-16 items-center justify-between gap-3 lg:h-[72px]`}>
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={goBack}
              aria-label={backLabel}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-3 font-semibold text-ink transition-colors hover:bg-brand-50 sm:pr-4"
            >
              <ArrowLeft size={20} aria-hidden="true" />
              <span className="hidden sm:inline">{backLabel}</span>
            </button>
            <Link to="/" className="flex min-w-0 items-center gap-2 rounded-lg">
              <img src={logo} alt="" width="41" height="58" className="h-9 w-auto sm:h-10" />
              <span className="truncate text-[1.05rem] font-extrabold tracking-tight text-ink sm:text-xl">
                Organ<span className="text-brand-700">Track</span>
              </span>
            </Link>
          </div>
          <LanguageToggle
            lang={isMy ? "mm" : "en"}
            setLang={(code) => setChosenLang(code === "mm" ? "my" : "en")}
            label={ui.language[lang]}
          />
        </div>
      </header>

      {/* Title band */}
      <section aria-labelledby="terms-title" className="relative overflow-hidden border-b border-line bg-brand-50">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-32 -top-40 h-[420px] w-[420px] rounded-full bg-brand-100 opacity-80 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(#0b7a3e1a_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_70%_at_20%_0%,#000_30%,transparent_75%)]" />
        </div>

        <div className={`${container} relative grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14 lg:py-20`}>
          <div>
            <p
              data-terms-hero
              className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-brand-800"
            >
              <FileText size={16} aria-hidden="true" />
              {ui.eyebrow[lang]}
            </p>
            <h1
              id="terms-title"
              data-terms-hero
              className={`mt-5 font-extrabold text-ink ${
                isMy ? "text-[2rem] sm:text-[2.5rem]" : "text-[2.4rem] leading-[1.1] tracking-[-0.025em] sm:text-[3.2rem]"
              }`}
            >
              {ui.title[lang]}
            </h1>
            <p data-terms-hero className="mt-5 max-w-xl text-lg leading-relaxed text-body">
              {ui.subtitle[lang]}
            </p>
            <ul data-terms-hero className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] font-medium text-ink">
              <li className="flex items-center gap-2">
                <CalendarDays size={18} className="text-brand-700" aria-hidden="true" />
                {ui.lastUpdated[lang]}: {LAST_UPDATED[lang]}
              </li>
              <li className="flex items-center gap-2">
                <ListOrdered size={18} className="text-brand-700" aria-hidden="true" />
                {ui.sectionsCount[lang]}
              </li>
            </ul>

            {fromRegister && (
              <div data-terms-hero className="mt-7 rounded-2xl border border-brand-200 bg-white p-4 sm:p-5">
                <p className="leading-relaxed text-ink">{ui.readThenDecide[lang]}</p>
                <a href="#decision" className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 underline-offset-4 hover:underline">
                  {ui.goToDecision[lang]}
                  <ChevronDown size={18} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <aside
            data-terms-hero
            aria-labelledby="terms-summary-title"
            className="rounded-3xl border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgba(15,45,34,0.45)] sm:p-7"
          >
            <h2 id="terms-summary-title" className="text-xl font-bold text-ink">
              {ui.summaryTitle[lang]}
            </h2>
            <ul className="mt-5 space-y-4">
              {ui.summary.map((point) => (
                <li key={point.en} className="flex gap-3 leading-relaxed text-ink">
                  <CircleCheck size={22} className="mt-0.5 shrink-0 text-brand-500" aria-hidden="true" />
                  <span>{point[lang]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-line pt-4 text-sm leading-relaxed text-muted">{ui.summaryNote[lang]}</p>
          </aside>
        </div>
      </section>

      {/* Contents + full terms */}
      <div className={`${container} grid gap-10 py-12 sm:py-16 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-16`}>
        <nav aria-label={ui.contents[lang]} className="hidden lg:block">
          <div className="sticky top-28">
            <p className="px-3 text-sm font-bold uppercase tracking-[0.14em] text-brand-700">{ui.contents[lang]}</p>
            <ol className="mt-3 space-y-1">{contentsLinks()}</ol>
          </div>
        </nav>

        <main id="terms-main" className="min-w-0">
          {/* Phones and tablets: contents in a collapsible box */}
          <details className="group mb-10 rounded-2xl border border-line bg-white lg:hidden">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-bold text-ink [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2">
                <ListOrdered size={20} className="text-brand-700" aria-hidden="true" />
                {ui.contents[lang]}
              </span>
              <ChevronDown size={20} className="transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ol className="space-y-1 px-2 pb-3">
              {contentsLinks((event) => event.currentTarget.closest("details")?.removeAttribute("open"))}
            </ol>
          </details>

          {sections.map((section, i) => {
            const n = i + 1;
            return (
              <section
                key={section.title.en}
                id={`section-${n}`}
                data-section={n}
                aria-labelledby={`section-${n}-title`}
                className="scroll-mt-24 border-b border-line py-9 first:pt-0 last:border-b-0"
              >
                <div className="flex items-start gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-700 text-[0.95rem] font-bold text-white">
                    <SectionNumber n={n} lang={lang} />
                  </span>
                  <h2
                    id={`section-${n}-title`}
                    className={`pt-1 font-bold text-ink ${isMy ? "text-[1.25rem]" : "text-[1.3rem] leading-snug sm:text-[1.45rem]"}`}
                  >
                    {section.title[lang]}
                  </h2>
                </div>
                <div className="mt-5 space-y-4 sm:pl-14">
                  {section.blocks.map((block, j) => (
                    <Block key={j} block={block} lang={lang} />
                  ))}
                </div>
              </section>
            );
          })}

          {fromRegister && (
            <div id="decision" className="mt-6 scroll-mt-24 rounded-3xl border border-brand-200 bg-brand-50 p-6 sm:p-8">
              <h2 className={`font-bold text-ink ${isMy ? "text-[1.3rem]" : "text-[1.5rem] leading-snug"}`}>
                {ui.decisionTitle[lang]}
              </h2>
              <p className="mt-3 leading-relaxed text-body">{ui.acceptNote[lang]}</p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={handleDecline} className={`${btnSecondary} sm:min-w-40`}>
                  <X size={20} aria-hidden="true" />
                  {ui.decline[lang]}
                </button>
                <button type="button" onClick={handleAccept} className={`${btnPrimary} sm:min-w-40`}>
                  <Check size={20} aria-hidden="true" />
                  {ui.accept[lang]}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="border-t border-line">
        <div className={`${container} flex flex-col items-start justify-between gap-3 py-6 text-sm text-muted sm:flex-row sm:items-center`}>
          <p>{ui.copyright[lang]}</p>
          <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700">
            <ArrowUp size={16} aria-hidden="true" />
            {ui.backToTop[lang]}
          </a>
        </div>
      </footer>
    </div>
  );
}
