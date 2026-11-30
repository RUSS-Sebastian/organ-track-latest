import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, CircleAlert, Clock, Loader2, Mail, MailCheck, RefreshCw } from "lucide-react";
import api from "../api/axios";
import AuthLayout from "../components/auth/AuthLayout";
import { FormAlert, TextField } from "../components/auth/FormControls";
import { common, EMAIL_PATTERN, formatAuthDigits, initialAuthLang, verifyText as t } from "../components/auth/authText";
import { btnPrimary, btnSecondary } from "../components/landing/styles";

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";

export default function VerifyEmail() {
  const location = useLocation();
  const status = new URLSearchParams(location.search).get("status");
  const isVerified = status === "verified";
  const isErrorStatus = status === "expired" || status === "invalid" || status === "failed";
  const initialEmail = location.state?.email ?? "";
  const emailSendFailed = Boolean(location.state?.emailSendFailed);

  const [lang, setLang] = useState(() => initialAuthLang(location));
  const [email, setEmail] = useState(initialEmail);
  const [editingEmail, setEditingEmail] = useState(() => !initialEmail || isErrorStatus);
  const [emailError, setEmailError] = useState("");
  const [apiError, setApiError] = useState("");
  const [resendSuccess, setResendSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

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

  const handleResend = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    setApiError("");
    setResendSuccess(false);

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
      await api.post("/email/verification-notification", { email: trimmed });
      setEmail(trimmed);
      setResendSuccess(true);
      setCooldown(60);
    } catch (err) {
      const httpStatus = err.response?.status;
      if (!err.response) setApiError("network");
      else if (httpStatus === 429) setApiError("tooMany");
      else if (httpStatus === 422) setEmailError("emailInvalid");
      else setApiError("somethingWrong");
    } finally {
      setIsSending(false);
    }
  };

  const message = (key) => (key ? (t[key] ?? common[key])[lang] : "");
  const isMy = lang === "my";
  const headingClass = `font-extrabold text-ink ${
    isMy ? "text-[1.9rem]" : "text-[2.25rem] leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem]"
  }`;

  const statusErrorMessage =
    status === "expired"
      ? t.expiredMessage[lang]
      : status === "invalid"
        ? t.invalidMessage[lang]
        : status === "failed"
          ? t.failedMessage[lang]
          : "";

  const headingText = isVerified
    ? t.verifiedTitle[lang]
    : status === "expired"
      ? t.expiredTitle[lang]
      : status === "invalid"
        ? t.invalidTitle[lang]
        : status === "failed"
          ? t.failedTitle[lang]
          : t.title[lang];

  const showErrorHeader = isErrorStatus && !resendSuccess;
  const HeaderIcon = isVerified ? MailCheck : showErrorHeader ? CircleAlert : Mail;

  return (
    <AuthLayout
      lang={lang}
      setLang={setLang}
      asideTitle={t.asideTitle[lang]}
      asidePoints={t.asidePoints.map((p) => p[lang])}
    >
      <div
        className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl ${
          showErrorHeader ? "bg-[#FDF0F0] text-[#B91C1C]" : "bg-brand-50 text-brand-700"
        }`}
      >
        <HeaderIcon size={28} aria-hidden="true" />
      </div>

      <h1 className={headingClass}>{headingText}</h1>

      {isVerified ? (
        <div className="mt-6 space-y-6">
          <FormAlert tone="success">{t.verifiedMessage[lang]}</FormAlert>
          <Link to="/login" state={{ lang, email: email.trim() || undefined }} className={`${btnPrimary} w-full`}>
            {t.goToLogin[lang]}
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          {!isErrorStatus && (!emailSendFailed || resendSuccess) && (
            <p className="mt-3 text-lg leading-relaxed text-body">
              {!editingEmail && email ? t.subtitleWithEmail[lang] : t.subtitleNoEmail[lang]}
            </p>
          )}

          <div className="mt-6 space-y-3">
            {!resendSuccess && statusErrorMessage && <FormAlert>{statusErrorMessage}</FormAlert>}
            {emailSendFailed && !isErrorStatus && !resendSuccess && !apiError && <FormAlert>{t.sendFailed[lang]}</FormAlert>}
            {resendSuccess && !apiError && <FormAlert tone="success">{t.resendSent[lang]}</FormAlert>}
            {apiError && <FormAlert>{message(apiError)}</FormAlert>}
          </div>

          {!editingEmail && email && !isErrorStatus && (
            <div className="mt-5 rounded-2xl border border-line bg-brand-50/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Mail size={20} className="shrink-0 text-brand-700" aria-hidden="true" />
                  <span className="break-all font-semibold text-ink">{email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingEmail(true);
                    setResendSuccess(false);
                    setApiError("");
                  }}
                  className="inline-flex min-h-12 items-center px-1 text-[0.95rem] font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800"
                >
                  {t.differentEmail[lang]}
                </button>
              </div>
            </div>
          )}

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line bg-white p-4 text-[0.95rem] leading-relaxed text-body">
            <Clock size={20} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
            <p>{t.spamHint[lang]}</p>
          </div>

          <form onSubmit={handleResend} noValidate className="mt-6 space-y-5">
            {(editingEmail || isErrorStatus || !email) && (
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
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                  if (apiError) setApiError("");
                }}
                error={message(emailError)}
              />
            )}

            <button
              type="submit"
              disabled={isSending || cooldown > 0}
              className={`${btnPrimary} w-full disabled:cursor-not-allowed disabled:opacity-70`}
            >
              {isSending ? (
                <>
                  <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                  {t.sending[lang]}
                </>
              ) : (
                <>
                  <RefreshCw size={20} aria-hidden="true" />
                  {isErrorStatus ? t.sendNewLink[lang] : t.resend[lang]}
                </>
              )}
            </button>

            {cooldown > 0 && (
              <p role="status" className="text-center text-sm font-medium text-muted">
                {t.resendCooldown[lang]} {formatAuthDigits(cooldown, lang)}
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
        </>
      )}
    </AuthLayout>
  );
}
