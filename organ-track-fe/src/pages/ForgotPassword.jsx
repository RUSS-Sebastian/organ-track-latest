import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Loader2, Mail, Send } from "lucide-react";
import api from "../api/axios";
import AuthLayout from "../components/auth/AuthLayout";
import { FormAlert, TextField } from "../components/auth/FormControls";
import { common, EMAIL_PATTERN, forgotText as t, formatAuthDigits, initialAuthLang } from "../components/auth/authText";
import { isCooldownActive } from "../components/auth/resetPassword";
import { btnPrimary, btnSecondary } from "../components/landing/styles";

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";

export default function ForgotPassword() {
  const location = useLocation();

  const [lang, setLang] = useState(() => initialAuthLang(location));
  const [email, setEmail] = useState(location.state?.email ?? "");
  const [emailError, setEmailError] = useState("");
  const [apiError, setApiError] = useState("");
  const [sent, setSent] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const cooldownActive = isCooldownActive({ cooldown, email, sentEmail });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle[lang];
  }, [lang]);

  useEffect(
    () => () => {
      document.documentElement.lang = "en";
      document.title = DEFAULT_TITLE;
    },
    [],
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    setApiError("");
    setSent(false);

    if (!trimmed) {
      setEmailError("emailRequired");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError("emailInvalid");
      return;
    }
    setEmailError("");

    setIsSending(true);
    try {
      await api.post("/forgot-password", { email: trimmed });
      setEmail(trimmed);
      setSentEmail(trimmed);
      setSent(true);
      setCooldown(60);
    } catch (err) {
      const httpStatus = err.response?.status;
      if (!err.response) setApiError("network");
      else if (httpStatus === 429) setApiError("tooMany");
      else setApiError("somethingWrong");
    } finally {
      setIsSending(false);
    }
  };

  const message = (key) => (key ? (t[key] ?? common[key])[lang] : "");
  const isMy = lang === "my";

  return (
    <AuthLayout
      lang={lang}
      setLang={setLang}
      asideTitle={t.asideTitle[lang]}
      asidePoints={t.asidePoints.map((p) => p[lang])}
    >
      <h1
        className={`font-extrabold text-ink ${
          isMy ? "text-[1.9rem]" : "text-[2.25rem] leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem]"
        }`}
      >
        {t.title[lang]}
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-body">{t.subtitle[lang]}</p>

      <div className="mt-6 space-y-3">
        {sent && !apiError && <FormAlert tone="success">{t.sent[lang]}</FormAlert>}
        {apiError && <FormAlert>{message(apiError)}</FormAlert>}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <TextField
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          label={common.email[lang]}
          placeholder={common.emailPlaceholder[lang]}
          icon={Mail}
          value={email}
          onChange={(e) => {
            const nextEmail = e.target.value;
            setEmail(nextEmail);
            if (sent && nextEmail.trim().toLowerCase() !== sentEmail.toLowerCase()) setSent(false);
            if (emailError) setEmailError("");
            if (apiError) setApiError("");
          }}
          error={message(emailError)}
        />

        <button
          type="submit"
          disabled={isSending || cooldownActive}
          className={`${btnPrimary} w-full disabled:cursor-not-allowed disabled:opacity-70`}
        >
          {isSending ? (
            <>
              <Loader2 size={20} className="animate-spin" aria-hidden="true" />
              {t.sending[lang]}
            </>
          ) : (
            <>
              <Send size={20} aria-hidden="true" />
              {t.submit[lang]}
            </>
          )}
        </button>

        {cooldownActive && (
          <p role="status" className="text-center text-sm font-medium text-muted">
            {t.cooldown[lang]} {formatAuthDigits(cooldown, lang)}
            {t.secondsShort[lang]}
          </p>
        )}
      </form>

      <div className="mt-4">
        <Link to="/login" state={{ lang, email: email.trim() || undefined }} className={`${btnSecondary} w-full`}>
          <ArrowLeft size={20} aria-hidden="true" />
          {t.backToLogin[lang]}
        </Link>
      </div>
    </AuthLayout>
  );
}
