import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Circle, CircleCheck, Loader2, LockKeyhole, Mail, Mars, ShieldCheck, UserRound, Venus } from "lucide-react";
import api from "../api/axios";
import AuthLayout from "../components/auth/AuthLayout";
import GoogleButton from "../components/auth/GoogleButton";
import { FieldError, FormAlert, PasswordField, TextField } from "../components/auth/FormControls";
import {
  common,
  EMAIL_PATTERN,
  googleText,
  initialAuthLang,
  PASSWORD_RULES,
  registerText as t,
} from "../components/auth/authText";
import { btnPrimary } from "../components/landing/styles";
import { clearPasswordDraft, peekPasswordDraft, savePasswordDraft } from "../utils/registerDraft";

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";
const EMPTY_FORM = { username: "", email: "", password: "", confirmPassword: "", gender: "", agree: false };

/**
 * Rebuild the form when coming back from the Terms page. Terms sends the
 * fields either flat (Accept/Decline) or as `formData` (Back), plus
 * `termsAccepted`. Passwords come from memory, never from router state.
 */
function initialForm(state) {
  if (!state) return EMPTY_FORM;
  // eslint-disable-next-line no-unused-vars -- lang/from are not form fields
  const { termsAccepted, formData: nested, lang, from, ...flat } = state;
  const incoming = nested || (Object.keys(flat).length > 0 ? flat : null);
  if (!incoming && typeof termsAccepted !== "boolean") return EMPTY_FORM;

  const restored = { ...EMPTY_FORM, ...(incoming ?? {}), ...(peekPasswordDraft() ?? {}) };
  if (typeof termsAccepted === "boolean") restored.agree = termsAccepted;
  return restored;
}

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  const [lang, setLang] = useState(() => initialAuthLang(location));
  const [formData, setFormData] = useState(() => initialForm(location.state));
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const ruleResults = PASSWORD_RULES.map(([key, test]) => [key, test(formData.password)]);
  const passwordStrong = ruleResults.every(([, ok]) => ok);

  // Same rules as before; error keys (not text) so a language switch re-translates them.
  const validate = () => {
    const errs = {};
    if (!formData.username.trim()) errs.username = "nameRequired";
    if (!formData.email) errs.email = "emailRequired";
    else if (!EMAIL_PATTERN.test(formData.email)) errs.email = "emailInvalid";
    if (!formData.password) errs.password = "passwordRequired";
    else if (!passwordStrong) errs.password = "passwordWeak";
    if (!formData.confirmPassword) errs.confirmPassword = "confirmRequired";
    else if (formData.password && formData.password !== formData.confirmPassword) errs.confirmPassword = "mismatch";
    if (!formData.gender) errs.gender = "genderRequired";
    if (!formData.agree) errs.agree = "agreeRequired";
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setApiError("");
    if (Object.keys(validationErrors).length > 0) {
      setApiError("checkFields");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/register", {
        name: formData.username,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.confirmPassword,
        gender: formData.gender,
      });
      clearPasswordDraft();
      navigate("/login", { state: { lang, registered: true, email: formData.email } });
    } catch (err) {
      const status = err.response?.status;
      const serverErrors = err.response?.data?.errors;
      if (!err.response) setApiError("network");
      else if (status === 429) setApiError("tooMany");
      else if (status === 422 && serverErrors) {
        // Map the API's field names onto the form, keeping what the user typed.
        const mapped = {};
        if (serverErrors.email) {
          mapped.email = /taken/i.test(serverErrors.email[0]) ? "emailTaken" : "emailInvalid";
        }
        if (serverErrors.name) mapped.username = "nameRequired";
        if (serverErrors.password) mapped.password = "passwordWeak";
        if (serverErrors.gender) mapped.gender = "genderRequired";
        setErrors(mapped);
        setApiError(mapped.email === "emailTaken" ? "emailTaken" : "checkFields");
      } else setApiError("somethingWrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Passwords stay in memory; everything else travels in router state as before.
  const goToTerms = () => {
    savePasswordDraft(formData.password, formData.confirmPassword);
    // eslint-disable-next-line no-unused-vars -- passwords are left out on purpose
    const { password, confirmPassword, ...safeFields } = formData;
    navigate("/terms", { state: { from: "register", formData: safeFields, lang } });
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

      {apiError && (
        <div className="mt-6">
          <FormAlert>{message(apiError)}</FormAlert>
        </div>
      )}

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
          id="username"
          name="username"
          autoComplete="name"
          label={t.name[lang]}
          placeholder={t.namePlaceholder[lang]}
          icon={UserRound}
          value={formData.username}
          onChange={handleChange}
          error={message(errors.username)}
        />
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

        <div>
          <PasswordField
            id="password"
            name="password"
            autoComplete="new-password"
            label={common.password[lang]}
            icon={LockKeyhole}
            showLabel={common.showPassword[lang]}
            hideLabel={common.hidePassword[lang]}
            describedBy="password-rules"
            value={formData.password}
            onChange={handleChange}
            error={message(errors.password)}
          />
          {/* Live checklist: each rule turns green as it is met */}
          <div id="password-rules" className="mt-3 rounded-2xl border border-line bg-brand-50/60 p-4">
            <p className="text-sm font-semibold text-ink">{t.rulesTitle[lang]}</p>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {ruleResults.map(([key, ok]) => (
                <li key={key} className={`flex items-center gap-2 text-sm ${ok ? "font-semibold text-brand-800" : "text-body"}`}>
                  {ok ? (
                    <CircleCheck size={18} className="shrink-0 text-brand-600" aria-hidden="true" />
                  ) : (
                    <Circle size={18} className="shrink-0 text-muted/60" aria-hidden="true" />
                  )}
                  <span>
                    {t.rules[key][lang]}
                    <span className="sr-only"> ({ok ? t.ruleMet[lang] : t.ruleNotMet[lang]})</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          label={t.confirmPassword[lang]}
          icon={ShieldCheck}
          showLabel={common.showPassword[lang]}
          hideLabel={common.hidePassword[lang]}
          value={formData.confirmPassword}
          onChange={handleChange}
          error={message(errors.confirmPassword)}
        />

        {/* Gender: two large choices instead of a dropdown */}
        <fieldset aria-describedby={`gender-hint${errors.gender ? " gender-error" : ""}`}>
          <legend className="text-[0.95rem] font-semibold text-ink">{t.gender[lang]}</legend>
          <p id="gender-hint" className="mt-1 text-sm text-muted">
            {t.genderHint[lang]}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[
              { value: "male", label: t.male[lang], icon: Mars, tint: "text-sky-brand" },
              { value: "female", label: t.female[lang], icon: Venus, tint: "text-[#b4235a]" },
            ].map((option) => {
              const Icon = option.icon;
              return (
                <label
                  key={option.value}
                  className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border bg-white px-4 text-[1.0625rem] font-semibold text-ink transition-colors hover:border-brand-300 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 ${
                    errors.gender ? "border-[#E5484D]" : "border-line"
                  }`}
                >
                  <input
                    type="radio"
                    name="gender"
                    value={option.value}
                    checked={formData.gender === option.value}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <Icon size={22} className={option.tint} aria-hidden="true" />
                  {option.label}
                </label>
              );
            })}
          </div>
          <FieldError id="gender-error">{message(errors.gender)}</FieldError>
        </fieldset>

        {/* Terms */}
        <div>
          <div className="flex items-start gap-3">
            <input
              id="agree"
              type="checkbox"
              name="agree"
              checked={formData.agree}
              onChange={handleChange}
              aria-invalid={errors.agree ? "true" : undefined}
              aria-describedby={errors.agree ? "agree-error" : undefined}
              className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-brand-700"
            />
            <p className="leading-relaxed text-ink">
              <label htmlFor="agree" className="cursor-pointer">
                {t.agreeBefore[lang]}
              </label>
              <button
                type="button"
                onClick={goToTerms}
                className="font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800"
              >
                {t.termsLink[lang]}
              </button>
              <label htmlFor="agree" className="cursor-pointer">
                {t.agreeAfter[lang]}
              </label>
            </p>
          </div>
          <FieldError id="agree-error">{message(errors.agree)}</FieldError>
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
      </form>

      <p className="mt-8 border-t border-line pt-6 text-center text-body">
        {t.haveAccount[lang]}{" "}
        <Link
          to="/login"
          state={{ lang }}
          className="inline-flex min-h-11 items-center font-bold text-brand-700 underline-offset-4 hover:underline"
        >
          {t.logIn[lang]}
        </Link>
      </p>
    </AuthLayout>
  );
}
