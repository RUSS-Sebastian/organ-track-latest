import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronRight, FileText, Info, Languages, Loader2, LogOut, Mail, PencilLine } from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { UserAvatar } from "../components/app/AppNav";
import GoogleBadge from "../components/auth/GoogleBadge";
import { btnSecondary } from "../components/landing/styles";
import { Dialog } from "../components/questions/QuestionParts";
import { tr } from "../components/questions/questionsText";
import { LANGUAGES, stText } from "../components/settings/settingsText";

const card = "rounded-3xl border border-line bg-white p-5 sm:p-6";
const rowLink =
  "flex min-h-16 items-center gap-4 rounded-2xl px-3 py-2 transition-colors hover:bg-[#F4F8F6]";

function RowIcon({ icon, tone = "brand" }) {
  const Icon = icon;
  return (
    <span
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
        tone === "danger" ? "bg-[#FDECEC] text-[#B91C1C]" : "bg-brand-50 text-brand-700"
      }`}
    >
      <Icon size={20} aria-hidden="true" />
    </span>
  );
}

/** /settings: profile summary, language, about and log out. */
export default function Settings() {
  const navigate = useNavigate();
  const { user, refreshUser, setToken } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";

  // Language: show the choice at once, save it, then reload the user.
  const [pendingLang, setPendingLang] = useState(null);
  const [langStatus, setLangStatus] = useState("idle"); // idle | saving | saved | error
  const currentLang = pendingLang ?? user?.language_preference ?? "Eng";

  const [logout, setLogout] = useState(null); // null | { busy, error }

  const chooseLanguage = (value) => {
    if (value === currentLang || langStatus === "saving") return;
    setPendingLang(value);
    setLangStatus("saving");
    api
      .put("/user/language", { language_preference: value })
      .then(() => {
        setLangStatus("saved");
        refreshUser();
      })
      .catch(() => {
        setPendingLang(null);
        setLangStatus("error");
      });
  };

  const confirmLogout = () => {
    setLogout({ busy: true, error: false });
    api
      .post("/logout")
      .then(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("pendingReportId");
        window.dispatchEvent(new Event("pendingReportChanged"));
        // Also clear the signed-in user in memory (the old page left it set).
        setToken(null);
        navigate("/login", { replace: true });
      })
      .catch(() => setLogout({ busy: false, error: true }));
  };

  const gender = stText.gender[user?.gender];

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[760px] font-display">
      <header>
        <h1
          className={`font-extrabold text-ink ${
            isMm ? "text-[1.65rem] leading-[1.55]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"
          }`}
        >
          {tr(stText.title, lang)}
        </h1>
        <p className="mt-2 text-lg leading-relaxed text-body">{tr(stText.subtitle, lang)}</p>
      </header>

      <div className="mt-8 space-y-5">
        {/* Profile */}
        <section aria-labelledby="profile-title" className={card}>
          <h2 id="profile-title" className="sr-only">
            {tr(stText.profileTitle, lang)}
          </h2>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <UserAvatar user={user} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-xl font-bold text-ink">{user?.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-body">
                  <Mail size={16} className="shrink-0 text-muted" aria-hidden="true" />
                  <span className="truncate">{user?.email}</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {user?.google_connected && <GoogleBadge label={tr(stText.googleConnected, lang)} />}
                  {gender && (
                    <span className="inline-flex rounded-full bg-[#F4F8F6] px-2.5 py-0.5 text-sm font-semibold text-body">
                      {tr(gender, lang)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Link to="/EditProfile" className={`${btnSecondary} w-full shrink-0 sm:w-auto`}>
              <PencilLine size={19} aria-hidden="true" />
              {tr(stText.editProfile, lang)}
            </Link>
          </div>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-muted">{tr(stText.genderNote, lang)}</p>
        </section>

        {/* Language */}
        <section aria-labelledby="language-title" className={card}>
          <div className="flex items-start gap-4">
            <RowIcon icon={Languages} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 id="language-title" className="text-lg font-bold text-ink">
                  {tr(stText.languageTitle, lang)}
                </h2>
                <p role="status" className="text-sm font-semibold">
                  {langStatus === "saving" && (
                    <span className="inline-flex items-center gap-1.5 text-body">
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      {tr(stText.saving, lang)}
                    </span>
                  )}
                  {langStatus === "saved" && (
                    <span className="inline-flex items-center gap-1.5 text-brand-700">
                      <Check size={16} aria-hidden="true" />
                      {tr(stText.saved, lang)}
                    </span>
                  )}
                </p>
              </div>
              <p className="mt-1 leading-relaxed text-body">{tr(stText.languageHint, lang)}</p>
            </div>
          </div>

          <div role="radiogroup" aria-labelledby="language-title" className="mt-5 grid gap-3 sm:grid-cols-2">
            {LANGUAGES.map((option) => {
              const selected = currentLang === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => chooseLanguage(option.value)}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                    selected ? "border-brand-600 bg-brand-50" : "border-line bg-white hover:border-brand-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                      selected ? "border-brand-700 bg-brand-700 text-white" : "border-[#B9C8C0]"
                    }`}
                  >
                    {selected && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-lg font-bold text-ink ${option.value === "Bur" ? "leading-[1.7]" : "leading-snug"}`}>{option.label}</span>
                    <span className="block text-sm text-muted">{tr(option.sub, lang)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {langStatus === "error" && (
            <p role="alert" className="mt-3 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
              {tr(stText.saveFailed, lang)}
            </p>
          )}
        </section>

        {/* About */}
        <section aria-labelledby="about-title" className={`${card} px-3 sm:px-4`}>
          <h2 id="about-title" className="px-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
            {tr(stText.aboutTitle, lang)}
          </h2>
          <ul className="mt-2">
            <li>
              <Link to="/Terms" className={rowLink}>
                <RowIcon icon={FileText} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{tr(stText.terms, lang)}</span>
                  <span className="block text-sm text-body">{tr(stText.termsHint, lang)}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          </ul>
          <p className="mx-3 mt-3 flex items-start gap-2 rounded-2xl bg-[#F4F8F6] p-4 text-sm leading-relaxed text-body">
            <Info size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
            {tr(stText.disclaimer, lang)}
          </p>
        </section>

        {/* Account */}
        <section aria-labelledby="account-title" className={`${card} px-3 sm:px-4`}>
          <h2 id="account-title" className="px-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
            {tr(stText.accountTitle, lang)}
          </h2>
          <button
            type="button"
            onClick={() => setLogout({ busy: false, error: false })}
            className="mt-2 flex min-h-16 w-full items-center gap-4 rounded-2xl px-3 py-2 text-left transition-colors hover:bg-[#FFF5F5]"
          >
            <RowIcon icon={LogOut} tone="danger" />
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-[#B91C1C]">{tr(stText.logout, lang)}</span>
              <span className="block text-sm text-body">{tr(stText.logoutHint, lang)}</span>
            </span>
          </button>
        </section>
      </div>

      {logout && (
        <Dialog labelledBy="logout-title" describedBy="logout-text" onClose={logout.busy ? undefined : () => setLogout(null)}>
          <h2 id="logout-title" className="text-xl font-extrabold text-ink">
            {tr(stText.logoutTitle, lang)}
          </h2>
          <p id="logout-text" className="mt-3 text-lg leading-relaxed text-body">
            {tr(stText.logoutText, lang)}
          </p>
          {logout.error && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
              {tr(stText.logoutFailed, lang)}
            </p>
          )}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setLogout(null)}
              disabled={logout.busy}
              className={`${btnSecondary} sm:flex-1`}
              data-autofocus
            >
              {tr(stText.cancel, lang)}
            </button>
            <button
              type="button"
              onClick={confirmLogout}
              disabled={logout.busy}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C62828] px-6 text-[1.0625rem] font-semibold text-white transition-colors duration-200 hover:bg-[#A61F1F] disabled:opacity-70 sm:flex-1"
            >
              {logout.busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <LogOut size={20} aria-hidden="true" />}
              {tr(stText.logout, lang)}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
