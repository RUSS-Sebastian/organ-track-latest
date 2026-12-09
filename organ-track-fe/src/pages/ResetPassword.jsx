import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CircleAlert, KeyRound, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordChecklist from "../components/auth/PasswordChecklist";
import { FormAlert, PasswordField } from "../components/auth/FormControls";
import { common, initialAuthLang, resetText as t } from "../components/auth/authText";
import { mapResetApiError, readResetLink, validateResetForm } from "../components/auth/resetPassword";
import { btnPrimary } from "../components/landing/styles";

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken } = useUser();
  const { token, email } = readResetLink(location.search);

  const [lang, setLang] = useState(() => initialAuthLang(location));
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [linkRejected, setLinkRejected] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorFocusTick, setErrorFocusTick] = useState(0);
  const errorBannerRef = useRef(null);

  const invalid = !token || !email || linkRejected;

  useEffect(() => {
    if (errorFocusTick > 0) {
      errorBannerRef.current?.focus();
    }
  }, [errorFocusTick]);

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
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateResetForm(form);
    setErrors(validationErrors);
    setApiError("");
    if (Object.keys(validationErrors).length > 0) {
      setApiError("checkFields");
      setErrorFocusTick((n) => n + 1);
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/reset-password", {
        email,
        token,
        password: form.password,
        password_confirmation: form.confirm,
      });
      // The server revoked every token; drop a stale one so a later 401 cannot hide the success alert.
      localStorage.removeItem("token");
      localStorage.removeItem("pendingReportId");
      window.dispatchEvent(new Event("pendingReportChanged"));
      setToken(null);
      // replace keeps the token out of the back button
      navigate("/login", { state: { lang, email, passwordReset: true }, replace: true });
    } catch (err) {
      const { fields, bannerKey } = mapResetApiError(err);
      if (bannerKey === "invalidLink") {
        setLinkRejected(true);
      } else {
        setErrors(fields);
        setApiError(bannerKey);
      }
      setErrorFocusTick((n) => n + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const message = (key) => (key ? (t[key] ?? common[key])[lang] : "");
  const isMy = lang === "my";
  const headingClass = `font-extrabold text-ink ${
    isMy ? "text-[1.9rem]" : "text-[2.25rem] leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem]"
  }`;

  return (
    <AuthLayout
      lang={lang}
      setLang={setLang}
      asideTitle={t.asideTitle[lang]}
      asidePoints={t.asidePoints.map((p) => p[lang])}
    >
      {invalid ? (
        <>
          <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF0F0] text-[#B91C1C]">
            <CircleAlert size={28} aria-hidden="true" />
          </div>
          <h1 className={headingClass}>{t.invalidTitle[lang]}</h1>
          <div className="mt-6 space-y-6">
            <FormAlert ref={errorBannerRef} tabIndex={-1}>
              {t.invalidMessage[lang]}
            </FormAlert>
            <Link to="/forgot-password" state={{ lang, email: email || undefined }} className={`${btnPrimary} w-full`}>
              <KeyRound size={20} aria-hidden="true" />
              {t.requestNewLink[lang]}
            </Link>
          </div>
        </>
      ) : (
        <>
          <h1 className={headingClass}>{t.title[lang]}</h1>
          <p className="mt-3 text-lg leading-relaxed text-body">{t.subtitle[lang]}</p>

          {apiError && (
            <div className="mt-6">
              <FormAlert ref={errorBannerRef} tabIndex={-1}>
                {message(apiError)}
              </FormAlert>
            </div>
          )}

          <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-line bg-brand-50/60 p-4">
            <Mail size={20} className="shrink-0 text-brand-700" aria-hidden="true" />
            <span className="break-all font-semibold text-ink">{email}</span>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <PasswordField
                id="password"
                name="password"
                autoComplete="new-password"
                label={t.newPassword[lang]}
                icon={LockKeyhole}
                showLabel={common.showPassword[lang]}
                hideLabel={common.hidePassword[lang]}
                describedBy="password-rules"
                value={form.password}
                onChange={handleChange}
                error={message(errors.password)}
              />
              <PasswordChecklist password={form.password} lang={lang} id="password-rules" />
            </div>

            <PasswordField
              id="confirm"
              name="confirm"
              autoComplete="new-password"
              label={t.confirmPassword[lang]}
              icon={ShieldCheck}
              showLabel={common.showPassword[lang]}
              hideLabel={common.hidePassword[lang]}
              value={form.confirm}
              onChange={handleChange}
              error={message(errors.confirm)}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className={`${btnPrimary} w-full disabled:cursor-not-allowed disabled:opacity-70`}
            >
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
          </form>
        </>
      )}
    </AuthLayout>
  );
}
