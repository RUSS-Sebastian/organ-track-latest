import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, FileQuestion, Home } from "lucide-react";
import { useUser } from "../context/UserContext";
import logo from "../assets/landing/organtrack-logo.svg";
import { LanguageToggle } from "../components/landing/LandingHeader";
import { btnPrimary, btnSecondary } from "../components/landing/styles";

const COPY = {
  langLabel: { en: "Language", mm: "ဘာသာစကား" },
  eyebrow: { en: "Page not found", mm: "စာမျက်နှာ မတွေ့ပါ" },
  title: { en: "We could not find that page", mm: "သင်ရှာနေသော စာမျက်နှာကို မတွေ့ပါ" },
  body: {
    en: "The link may have been mistyped or moved. You can go back or return to the Home page.",
    mm: "လိပ်စာ စာလုံးပေါင်း မှားနေခြင်း သို့မဟုတ် ပြောင်းရွှေ့သွားခြင်း ဖြစ်နိုင်ပါသည်။ အရှေ့သို့ ပြန်သွားနိုင်သည် သို့မဟုတ် ပင်မစာမျက်နှာသို့ ပြန်နိုင်ပါသည်။",
  },
  goHome: { en: "Go to Home", mm: "ပင်မစာမျက်နှာသို့ သွားရန်" },
  goBack: { en: "Go back", mm: "အရှေ့သို့ ပြန်ရန်" },
};

function readInitialLang(user) {
  if (user?.language_preference === "Bur") return "mm";
  if (user?.language_preference === "Eng") return "en";
  try {
    const saved = localStorage.getItem("landingLang");
    return saved === "mm" || saved === "my" ? "mm" : "en";
  } catch {
    return "en";
  }
}

export default function NotFound() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [langOverride, setLangOverride] = useState(null);
  const lang = langOverride ?? readInitialLang(user);
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";

  return (
    <div data-lang={lang} className="public-page min-h-screen bg-[#F5F9F7] px-4 py-6 font-display sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-[680px]">
        <header className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex min-h-12 items-center gap-2.5 rounded-full pr-2 text-lg font-extrabold text-ink transition-opacity hover:opacity-85"
          >
            <img src={logo} alt="" className="h-8 w-8 shrink-0" />
            <span>OrganTrack</span>
          </Link>

          <LanguageToggle lang={lang} setLang={setLangOverride} label={COPY.langLabel[lang]} />
        </header>

        <main className="mt-8 rounded-3xl border border-line bg-white p-6 text-center shadow-[0_24px_60px_-44px_rgba(15,45,34,0.4)] sm:p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <FileQuestion size={32} aria-hidden="true" />
          </span>
          <p className="mt-5 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
            {COPY.eyebrow[lang]}
          </p>
          <h1
            className={`mt-2 text-2xl font-extrabold text-ink sm:text-[1.9rem] ${
              isMm ? "leading-[1.55]" : "leading-tight tracking-[-0.02em]"
            }`}
          >
            {COPY.title[lang]}
          </h1>
          <p className={`mx-auto mt-3 max-w-md text-body ${leading}`}>{COPY.body[lang]}</p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/" className={`${btnPrimary} min-h-12 w-full sm:w-auto`}>
              <Home size={19} aria-hidden="true" />
              {COPY.goHome[lang]}
            </Link>
            {window.history.length > 1 && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className={`${btnSecondary} min-h-12 w-full sm:w-auto`}
              >
                <ArrowLeft size={19} aria-hidden="true" />
                {COPY.goBack[lang]}
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
