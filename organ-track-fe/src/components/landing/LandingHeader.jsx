import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import logo from "../../assets/landing/logo.png";
import { btnPrimary, container } from "./styles";

const SECTIONS = ["how", "features", "organs", "faq"];

export function LanguageToggle({ lang, setLang, label }) {
  const options = [
    { code: "en", text: "EN", name: "English", htmlLang: "en" },
    { code: "mm", text: "မြန်မာ", name: "မြန်မာ", htmlLang: "my" },
  ];

  return (
    <div role="group" aria-label={label} className="flex items-center rounded-full border border-line bg-white p-1">
      {options.map((option) => {
        const active = lang === option.code;
        return (
          <button
            key={option.code}
            type="button"
            lang={option.htmlLang}
            aria-pressed={active}
            aria-label={option.name}
            onClick={() => setLang(option.code)}
            className={`min-h-9 rounded-full px-3 text-sm font-semibold transition-colors duration-200 ${
              active ? "bg-brand-700 text-white" : "text-body hover:bg-brand-50 hover:text-ink"
            }`}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}

export default function LandingHeader({ t, lang, setLang, routeLang }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 8);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const solid = scrolled || menuOpen;
  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        solid
          ? "border-line bg-white/90 shadow-[0_4px_20px_-12px_rgba(15,45,34,0.25)] backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className={`${container} flex h-16 items-center justify-between gap-3 lg:h-[72px]`}>
        <a href="#top" onClick={closeMenu} className="flex shrink-0 items-center gap-2 rounded-lg">
          <img src={logo} alt="" width="40" height="40" className="h-8 w-8 sm:h-10 sm:w-10" />
          <span className="text-[1.05rem] font-extrabold tracking-tight text-ink sm:text-xl">
            Organ<span className="text-brand-700">Track</span>
          </span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full px-4 py-2 text-[0.98rem] font-medium text-body transition-colors hover:bg-brand-50 hover:text-ink"
            >
              {t.nav[id]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageToggle lang={lang} setLang={setLang} label={t.nav.language} />
          <Link
            to="/login"
            state={{ lang: routeLang }}
            className="hidden min-h-11 items-center rounded-full px-4 font-semibold text-ink transition-colors hover:bg-brand-50 sm:inline-flex"
          >
            {t.nav.login}
          </Link>
          <Link
            to="/register"
            state={{ lang: routeLang }}
            className="hidden min-h-11 items-center rounded-full bg-brand-700 px-5 font-semibold text-white transition-colors hover:bg-brand-800 sm:inline-flex"
          >
            {t.nav.getStarted}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="landing-menu"
            aria-label={menuOpen ? t.nav.close : t.nav.menu}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-brand-50 lg:hidden"
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="landing-menu" className="border-t border-line bg-white lg:hidden">
          <nav aria-label="Mobile" className={`${container} flex flex-col py-3`}>
            {SECTIONS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMenu}
                className="flex min-h-12 items-center rounded-xl px-3 text-lg font-semibold text-ink hover:bg-brand-50"
              >
                {t.nav[id]}
              </a>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:hidden">
              <Link
                to="/login"
                state={{ lang: routeLang }}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-line font-semibold text-ink"
              >
                {t.nav.login}
              </Link>
              <Link to="/register" state={{ lang: routeLang }} className={btnPrimary}>
                {t.nav.getStarted}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
