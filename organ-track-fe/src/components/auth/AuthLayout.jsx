import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, CircleCheck, Info } from "lucide-react";
import AnimatedLogo from "../landing/AnimatedLogo";
import { LanguageToggle } from "../landing/LandingHeader";
import { content, formatNumber } from "../landing/content";
import { statusStyles } from "../landing/styles";
import { StatusPill } from "../landing/ui";
import heartImg from "../../assets/landing/heart.png";
import kidneyImg from "../../assets/landing/kidney.png";
import liverImg from "../../assets/landing/liver.png";
import { common } from "./authText";

gsap.registerPlugin(useGSAP);

// Example rows only, same style as the landing page preview.
const PREVIEW = [
  { key: "heart", img: heartImg, score: 82, status: "good" },
  { key: "kidney", img: kidneyImg, score: 78, status: "good" },
  { key: "liver", img: liverImg, score: 66, status: "moderate" },
];

/**
 * Shared frame for Login and Register: a brand panel on large screens and a
 * simple header with the language switch everywhere. `lang` is "en" or "my".
 */
export default function AuthLayout({ lang, setLang, asideTitle, asidePoints, children }) {
  const rootRef = useRef(null);
  const isMy = lang === "my";
  const landingT = content[isMy ? "mm" : "en"];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-auth-form]", { y: 24, autoAlpha: 0, duration: 0.6, ease: "power2.out", delay: 0.1 });
        gsap.from("[data-auth-aside-item]", { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.1, ease: "power2.out", delay: 0.2 });
        gsap.from("[data-auth-bar]", {
          scaleX: 0,
          transformOrigin: "0% 50%",
          duration: 0.9,
          stagger: 0.1,
          ease: "power2.out",
          delay: 0.7,
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      data-lang={isMy ? "mm" : "en"}
      className="public-page min-h-screen bg-white font-display text-body antialiased lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      {/* Brand panel (laptops and up). It stays in view while a long form
          (sign up) scrolls, so its content must fit the screen height: parts are
          spaced with fixed gaps, the middle block centres only when there is
          room, the example card hides on short screens, and as a last resort
          the panel scrolls on its own instead of overflowing. */}
      <aside className="relative hidden overflow-hidden border-r border-line bg-brand-50 lg:sticky lg:top-0 lg:block lg:h-screen lg:self-start">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand-100 opacity-80 blur-3xl" />
          <div className="absolute -bottom-40 -left-32 h-[380px] w-[380px] rounded-full bg-[#e6f0fa] opacity-80 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(#0b7a3e1a_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_80%_70%_at_30%_20%,#000_30%,transparent_75%)]" />
        </div>

        <div className="relative flex h-full flex-col gap-12 overflow-y-auto px-10 py-10 xl:px-14 [@media(max-height:760px)]:gap-8 [@media(max-height:760px)]:py-7">
          <div className="shrink-0">
            <AnimatedLogo to="/" />
          </div>

          <div className="my-auto max-w-md">
            <h2
              data-auth-aside-item
              className={`font-extrabold text-ink ${isMy ? "text-[1.5rem]" : "text-[2.1rem] leading-[1.15] tracking-[-0.02em]"}`}
            >
              {asideTitle}
            </h2>
            <ul data-auth-aside-item className={`space-y-3 ${isMy ? "mt-5" : "mt-6"}`}>
              {asidePoints.map((point) => (
                <li key={point} className={`flex items-start gap-3 font-medium text-ink ${isMy ? "text-[1rem]" : "text-[1.05rem]"}`}>
                  <CircleCheck size={22} className="mt-0.5 shrink-0 text-brand-500" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>

            {/* Small example of what users get */}
            <div
              data-auth-aside-item
              aria-hidden="true"
              className={`mt-10 rounded-3xl border border-line bg-white p-5 shadow-[0_30px_60px_-36px_rgba(15,45,34,0.45)] ${
                // Decorative only: hide it when the screen is too short to fit it.
                // Burmese text is taller, so it hides a little earlier.
                isMy ? "[@media(max-height:940px)]:hidden" : "[@media(max-height:820px)]:hidden"
              }`}
            >
              <p className="text-sm font-bold text-ink">{common.previewTitle[lang]}</p>
              <ul className="mt-3 space-y-3">
                {PREVIEW.map((row) => (
                  <li key={row.key} className="flex items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50">
                      <img src={row.img} alt="" width="32" height="32" className="h-8 w-8 object-contain" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-ink">{landingT.organs.names[row.key]}</span>
                        <StatusPill status={row.status}>{landingT.status[row.status]}</StatusPill>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2.5">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                          <div
                            data-auth-bar
                            className={`h-full rounded-full ${statusStyles[row.status].bar}`}
                            style={{ width: `${row.score}%` }}
                          />
                        </div>
                        <span className="w-7 text-right text-sm font-bold text-ink">{formatNumber(row.score, isMy ? "mm" : "en")}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="flex shrink-0 items-start gap-2 text-sm text-muted">
            <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            {common.disclaimer[lang]}
          </p>
        </div>
      </aside>

      {/* Form side */}
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between gap-3 px-4 sm:px-8 lg:h-20 lg:px-12">
          <div className="lg:hidden">
            <AnimatedLogo to="/" />
          </div>
          <Link
            to="/"
            className="hidden min-h-11 items-center gap-2 rounded-full px-3 font-semibold text-body transition-colors hover:bg-brand-50 hover:text-ink lg:inline-flex"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            {common.home[lang]}
          </Link>
          <LanguageToggle
            lang={isMy ? "mm" : "en"}
            setLang={(code) => setLang(code === "mm" ? "my" : "en")}
            label={common.language[lang]}
          />
        </header>

        <main className="flex flex-1 justify-center px-4 pb-14 pt-6 sm:px-8 lg:items-center lg:pt-0">
          <div data-auth-form className="w-full max-w-[460px]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
