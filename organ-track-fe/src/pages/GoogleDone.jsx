import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2, Mail, UserRound } from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { completeLogin } from "../utils/completeLogin";
import AuthLayout from "../components/auth/AuthLayout";
import GenderChoice from "../components/auth/GenderChoice";
import { FieldError, FormAlert, TextField } from "../components/auth/FormControls";
import { common, googleText as g, initialAuthLang, registerText as r } from "../components/auth/authText";
import { btnPrimary } from "../components/landing/styles";

const DEFAULT_TITLE = "OrganTrack — Daily organ health check-in";

/**
 * Map a failed request to an error key: 410 means the one-time code or token ran out.
 * Anything else, such as 409 (email already linked to another Google account), is "failed".
 */
function errorKey(err) {
  if (!err.response) return "network";
  if (err.response.status === 410) return "expired";
  if (err.response.status === 429) return "tooMany";
  return "failed";
}

/**
 * Where the server sends the browser after Google sign-in (?code=...).
 * It swaps the one-time code for a login, or asks a new user to finish signing up.
 */
export default function GoogleDone() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken } = useUser();

  const [lang, setLang] = useState(() => initialAuthLang(location));
  // "loading" | "signup" | "error"
  const [phase, setPhase] = useState("loading");
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null); // { signupToken, name, email }
  const [gender, setGender] = useState("");
  const [agree, setAgree] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The code works once. StrictMode runs effects twice in dev, so a ref makes
  // sure only the first run posts it; a second post would get 410.
  const started = useRef(false);

  // newAccount: the sign-up form was just completed, so the optional health
  // profile opens first ("Finish later" goes Home). Existing accounts go Home.
  const finish = async (data, { newAccount = false } = {}) => {
    await completeLogin(data.token, setToken);
    if (data.password_removed) navigate("/", { state: { googleLinked: true } });
    else navigate(newAccount ? "/health-profile" : "/");
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const code = new URLSearchParams(location.search).get("code");
    // Take the code out of the address bar and history. The language stays in router state.
    navigate("/auth/google/done", { replace: true, state: { lang } });

    // The nonce GoogleButton kept in this tab. Without it this is not the browser
    // that started sign-in (or the tab was closed), so the code must not be used here.
    let nonce = null;
    try {
      nonce = sessionStorage.getItem("googleNonce");
      sessionStorage.removeItem("googleNonce");
    } catch {
      nonce = null;
    }

    if (!code || !nonce) {
      setError("expired");
      setPhase("error");
      return;
    }

    api
      .post("/auth/google/exchange", { code, nonce })
      .then(async (res) => {
        if (res.data.status === "needs_signup") {
          setProfile({ signupToken: res.data.signup_token, name: res.data.name, email: res.data.email });
          setPhase("signup");
        } else {
          await finish(res.data);
        }
      })
      .catch((err) => {
        setError(errorKey(err));
        setPhase("error");
      });
    // Runs once on purpose (see `started`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${g.finishTitle[lang]} — OrganTrack`;
  }, [lang]);

  useEffect(
    () => () => {
      document.documentElement.lang = "en";
      document.title = DEFAULT_TITLE;
    },
    [],
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!gender) errs.gender = "genderRequired";
    if (!agree) errs.agree = "agreeRequired";
    setFieldErrors(errs);
    setFormError("");
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await api.post("/auth/google/complete", {
        signup_token: profile.signupToken,
        gender,
        agree: true,
        language: lang === "my" ? "Bur" : "Eng",
      });
      await finish(res.data, { newAccount: true });
    } catch (err) {
      setIsSubmitting(false);
      const key = errorKey(err);
      if (key === "expired") {
        setError("expired");
        setPhase("error");
      } else if (err.response?.status === 422) {
        const serverErrors = err.response.data?.errors ?? {};
        const next = {};
        if (serverErrors.gender) next.gender = "genderRequired";
        if (serverErrors.agree) next.agree = "agreeRequired";
        setFieldErrors(next);
        if (Object.keys(next).length === 0) setFormError("failed");
      } else {
        setFormError(key);
      }
    }
  };

  // Error keys live in registerText (field errors), googleText or common.
  const message = (key) => (key ? (r[key] ?? g[key] ?? common[key])[lang] : "");
  const isMy = lang === "my";
  const heading = `font-extrabold text-ink ${
    isMy ? "text-[1.9rem]" : "text-[2.25rem] leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem]"
  }`;

  return (
    <AuthLayout
      lang={lang}
      setLang={setLang}
      asideTitle={r.asideTitle[lang]}
      asidePoints={r.asidePoints.map((p) => p[lang])}
    >
      {phase === "loading" && (
        <div role="status" className="flex items-center gap-3 py-10 text-lg font-semibold text-ink">
          <Loader2 size={28} className="animate-spin text-brand-700" aria-hidden="true" />
          {g.signingIn[lang]}
        </div>
      )}

      {phase === "error" && (
        <div>
          <FormAlert>{message(error)}</FormAlert>
          <button type="button" onClick={() => navigate(`/login?lang=${lang}`)} className={`${btnPrimary} mt-6 w-full`}>
            <ArrowLeft size={20} aria-hidden="true" />
            {g.backToLogin[lang]}
          </button>
        </div>
      )}

      {phase === "signup" && (
        <>
          <h1 className={heading}>{g.finishTitle[lang]}</h1>
          <p className="mt-3 text-lg leading-relaxed text-body">{g.finishIntro[lang]}</p>

          {formError && (
            <div className="mt-6">
              <FormAlert>{message(formError)}</FormAlert>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <TextField id="name" label={g.nameLabel[lang]} icon={UserRound} value={profile.name ?? ""} readOnly />
            <TextField id="email" label={g.emailLabel[lang]} icon={Mail} value={profile.email ?? ""} readOnly />

            <GenderChoice
              lang={lang}
              value={gender}
              onChange={(e) => {
                setGender(e.target.value);
                setFieldErrors((prev) => ({ ...prev, gender: "" }));
              }}
              error={message(fieldErrors.gender)}
            />

            <div>
              <div className="flex items-start gap-3">
                <input
                  id="agree"
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => {
                    setAgree(e.target.checked);
                    setFieldErrors((prev) => ({ ...prev, agree: "" }));
                  }}
                  aria-invalid={fieldErrors.agree ? "true" : undefined}
                  aria-describedby={fieldErrors.agree ? "agree-error" : undefined}
                  className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-brand-700"
                />
                <p className="leading-relaxed text-ink">
                  <label htmlFor="agree" className="cursor-pointer">
                    {r.agreeBefore[lang]}
                  </label>
                  {/* New tab, so this form keeps what was entered. */}
                  <a
                    href="/terms"
                    target="_blank"
                    rel="noopener"
                    className="font-bold text-brand-700 underline underline-offset-4 hover:text-brand-800"
                  >
                    {r.termsLink[lang]}
                  </a>
                  <label htmlFor="agree" className="cursor-pointer">
                    {r.agreeAfter[lang]}
                  </label>
                </p>
              </div>
              <FieldError id="agree-error">{message(fieldErrors.agree)}</FieldError>
            </div>

            <button type="submit" disabled={isSubmitting} className={`${btnPrimary} w-full disabled:cursor-not-allowed disabled:opacity-70`}>
              {isSubmitting ? (
                <>
                  <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                  {g.creating[lang]}
                </>
              ) : (
                <>
                  {g.createAccount[lang]}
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
