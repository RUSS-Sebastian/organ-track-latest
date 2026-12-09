import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, LockKeyhole, Mail, RefreshCw } from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { completeLogin } from "../utils/completeLogin";
import AuthLayout from "../components/auth/AuthLayout";
import GoogleButton from "../components/auth/GoogleButton";
import { FormAlert, PasswordField, TextField } from "../components/auth/FormControls";
import { common, EMAIL_PATTERN, formatAuthDigits, googleText, initialAuthLang, loginText as t, verifyText } from "../components/auth/authText";
import { btnPrimary, btnSecondary } from "../components/landing/styles";

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";
// The only google_error values the server sends; anything else is shown as "failed".
const GOOGLE_ERRORS = ["cancelled", "expired", "unverified", "failed"];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken } = useUser();

  const [lang, setLang] = useState(() => initialAuthLang(location));
  // After sign-up, Register sends the new email so the user only types the password.
  const [formData, setFormData] = useState(() => ({ email: location.state?.email ?? "", password: "" }));
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendState, setResendState] = useState({ sending: false, sent: false, error: "" });
  const [resendCooldown, setResendCooldown] = useState(0);
  const justRegistered = Boolean(location.state?.registered);
  const justReset = Boolean(location.state?.passwordReset);
  const authRequired = Boolean(location.state?.authRequired);
  const justVerified = new URLSearchParams(location.search).get("verified") === "1";
  // The server sends failed Google sign-ins back here as ?google_error=...
  const googleError = new URLSearchParams(location.search).get("google_error");
  const googleMessage = googleError ? googleText[GOOGLE_ERRORS.includes(googleError) ? googleError : "failed"][lang] : "";

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(id);
  }, [resendCooldown]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (name === "email" && needsVerification) {
      setNeedsVerification(false);
      setResendState({ sending: false, sent: false, error: "" });
    }
  };

  // Error keys are stored, not text, so switching language re-translates them.
  const validate = () => {
    const errs = {};
    if (!formData.email) errs.email = "emailRequired";
    else if (!EMAIL_PATTERN.test(formData.email)) errs.email = "emailInvalid";
    if (!formData.password) errs.password = "passwordRequired";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    setApiError("");
    setNeedsVerification(false);
    setResendState({ sending: false, sent: false, error: "" });
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await api.post("/login", { email: formData.email, password: formData.password });
      await completeLogin(res.data.token, setToken);
      // A new account starts on the optional health profile ("Finish later" goes Home).
      const shouldStartHealthProfile = justRegistered || (justVerified && res.data.has_health_profile === false);
      navigate(shouldStartHealthProfile ? "/health-profile" : "/");
    } catch (err) {
      const status = err.response?.status;
      const code = err.response?.data?.code;
      if (!err.response) setApiError("network");
      else if (status === 403 && code === "email_not_verified") {
        setApiError("emailNotVerified");
        setNeedsVerification(true);
      } else if (status === 401 || status === 422) setApiError("invalidCredentials");
      else if (status === 429) setApiError("tooMany");
      else setApiError("somethingWrong");
      // Keep the email so the user only retypes the password.
      setFormData((prev) => ({ ...prev, password: "" }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    const targetEmail = formData.email.trim();
    if (!targetEmail || !EMAIL_PATTERN.test(targetEmail)) {
      setErrors((prev) => ({ ...prev, email: targetEmail ? "emailInvalid" : "emailRequired" }));
      return;
    }

    setResendState({ sending: true, sent: false, error: "" });
    try {
      await api.post("/email/verification-notification", { email: targetEmail });
      setResendState({ sending: false, sent: true, error: "" });
      setResendCooldown(60);
    } catch (err) {
      const status = err.response?.status;
      if (status === 422) {
        setErrors((prev) => ({ ...prev, email: "emailInvalid" }));
        setResendState({ sending: false, sent: false, error: "" });
        return;
      }
      const errorKey = !err.response ? "network" : status === 429 ? "tooMany" : "somethingWrong";
      setResendState({ sending: false, sent: false, error: errorKey });
    }
  };

  const message = (key) => (key ? (t[key] ?? common[key])[lang] : "");

  return (
    <AuthLayout
      lang={lang}
      setLang={setLang}
      asideTitle={t.asideTitle[lang]}
      asidePoints={t.asidePoints.map((p) => p[lang])}
    >
      <h1
        className={`font-extrabold text-ink ${
          lang === "my" ? "text-[1.9rem]" : "text-[2.25rem] leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem]"
        }`}
      >
        {t.title[lang]}
      </h1>
      <p className="mt-3 text-lg leading-relaxed text-body">{t.subtitle[lang]}</p>

      <div className="mt-6 space-y-3">
        {justVerified && !apiError && <FormAlert tone="success">{t.verified[lang]}</FormAlert>}
        {justRegistered && !justVerified && !apiError && <FormAlert tone="success">{t.registered[lang]}</FormAlert>}
        {justReset && !apiError && <FormAlert tone="success">{t.passwordReset[lang]}</FormAlert>}
        {authRequired && !apiError && !googleMessage && <FormAlert>{t.authRequired[lang]}</FormAlert>}
        <FormAlert>{message(apiError) || googleMessage}</FormAlert>
        {needsVerification && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendState.sending || resendCooldown > 0}
              className={`${btnSecondary} w-full disabled:cursor-not-allowed disabled:opacity-70`}
            >
              {resendState.sending ? (
                <>
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  {t.resendingVerification[lang]}
                </>
              ) : (
                <>
                  <RefreshCw size={18} aria-hidden="true" />
                  {t.resendVerification[lang]}
                </>
              )}
            </button>
            {resendCooldown > 0 && (
              <p role="status" className="text-center text-sm font-medium text-muted">
                {verifyText.resendCooldown[lang]} {formatAuthDigits(resendCooldown, lang)}
                {verifyText.secondsShort[lang]}
              </p>
            )}
            {resendState.sent && <FormAlert tone="success">{t.resendSuccess[lang]}</FormAlert>}
            {resendState.error && <FormAlert>{message(resendState.error)}</FormAlert>}
          </div>
        )}
      </div>

      <div className="mt-6">
        <GoogleButton lang={lang} />
        <div className="my-6 flex items-center gap-4 text-sm font-semibold text-muted" role="separator">
          <span className="h-px flex-1 bg-line" />
          {googleText.or[lang]}
          <span className="h-px flex-1 bg-line" />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <TextField
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          label={common.email[lang]}
          placeholder={common.emailPlaceholder[lang]}
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          error={message(errors.email)}
        />
        <PasswordField
          id="password"
          name="password"
          autoComplete="current-password"
          label={common.password[lang]}
          icon={LockKeyhole}
          showLabel={common.showPassword[lang]}
          hideLabel={common.hidePassword[lang]}
          value={formData.password}
          onChange={handleChange}
          error={message(errors.password)}
        />
        <div className="-mt-2 flex justify-end">
          <Link
            to="/forgot-password"
            state={{ lang, email: formData.email.trim() || undefined }}
            className="inline-flex min-h-12 items-center text-[0.95rem] font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800"
          >
            {t.forgotLink[lang]}
          </Link>
        </div>

        <button type="submit" disabled={isSubmitting} className={`${btnPrimary} w-full disabled:cursor-not-allowed disabled:opacity-70`}>
          {isSubmitting ? (
            <>
              <Loader2 size={20} className="animate-spin" aria-hidden="true" />
              {t.submitting[lang]}
            </>
          ) : (
            <>
              {t.submit[lang]}
              <ArrowRight size={20} aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-center text-sm text-muted">{googleText.googleHint[lang]}</p>
      </form>

      <p className="mt-8 border-t border-line pt-6 text-center text-body">
        {t.noAccount[lang]}{" "}
        <Link
          to="/register"
          state={{ lang }}
          className="inline-flex min-h-11 items-center font-bold text-brand-700 underline-offset-4 hover:underline"
        >
          {t.signUp[lang]}
        </Link>
      </p>
    </AuthLayout>
  );
}
