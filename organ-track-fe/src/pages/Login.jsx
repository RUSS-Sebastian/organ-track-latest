import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { validatePendingReport } from "../utils/reportUtils";
import systemLogo from "../assets/images/systemLogo.png";

const t = {
  welcome: { en: "Welcome", my: "ပြန်လည်" },
  back: { en: "Back", my: "ကြိုဆိုပါတယ်" },
  tagline: {
    en: "Sign in to continue your journey.",
    my: "ဆက်လက်ရောက်ရှိရန် အကောင့်ဝင်ပါ။",
  },
  niceToSee: { en: "Nice to see you again", my: "ပြန်တွေ့ရတာ ဝမ်းသာပါတယ်" },
  emailPlaceholder: { en: "Email", my: "အီးမေးလ်" },
  passwordPlaceholder: { en: "Password", my: "စကားဝှက်" },
  signIn: { en: "Sign In", my: "အကောင့်ဝင်ရန်" },
  noAccount: { en: "Don't have an account?", my: "အကောင့်မရှိသေးဘူးလား?" },
  signUp: { en: "Sign Up", my: "အကောင့်ဖွင့်ရန်" },
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken } = useUser();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [lang, setLang] = useState(location.state?.lang || "en");

  const panelRef = useRef(null);
  const brandRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Brand panel slides in from left
      gsap.fromTo(
        brandRef.current,
        { x: -40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
      );
      // Form container slides up
      gsap.fromTo(
        formRef.current,
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.75, ease: "power3.out", delay: 0.15 },
      );
      // Stagger form children
      gsap.fromTo(
        ".form-item",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: "power2.out",
          stagger: 0.08,
          delay: 0.3,
        },
      );
    }, panelRef);
    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email))
      newErrors.email = "Invalid email format";

    setErrors(newErrors);
    setApiError("");

    if (Object.keys(newErrors).length === 0) {
      setIsSubmitting(true);
      try {
        const res = await api.post("/login", {
          email: formData.email,
          password: formData.password,
        });
        console.log("Login success:", res.data);
        localStorage.setItem("token", res.data.token);
        setToken(res.data.token);
        const pendingId = localStorage.getItem("pendingReportId");
        if (pendingId) {
          const isValid = await validatePendingReport(pendingId);
          if (!isValid) localStorage.removeItem("pendingReportId");
        }
        navigate("/");
      } catch (err) {
        console.error("Login failed:", err.response?.data || err.message);
        setApiError(err.response?.data?.message || "Login unsuccessful");
        setFormData({ email: "", password: "" });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div
      ref={panelRef}
      className="min-h-screen w-full flex items-stretch bg-white"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* ── Left brand panel ─────────────────────────────────────── */}
      <div
        ref={brandRef}
        className="hidden lg:flex flex-col justify-between w-[46%] xl:w-[42%] relative overflow-hidden"
        style={{
          background:
            "linear-gradient(155deg, #064e3b 0%, #059669 60%, #34d399 100%)",
        }}
      >
        <div
          className="absolute -bottom-24 -left-24 rounded-full opacity-10"
          style={{ width: 420, height: 420, border: "72px solid #fff" }}
        />
        <div
          className="absolute -top-16 -right-20 rounded-full opacity-[0.07]"
          style={{ width: 320, height: 320, border: "56px solid #fff" }}
        />
        <div className="relative z-10 pt-10 pl-10">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "rgb(235, 225, 225)" }}
            >
              <img src={systemLogo} alt="Logo" className="w-5 h-5" />
            </div>
            <span
              className="text-white font-semibold text-lg tracking-tight"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              OrganTrack
            </span>
          </div>
        </div>
        <div className="relative z-10 px-10 pb-30">
          <p className="text-white/60 text-sm font-medium uppercase tracking-widest mb-4">
            Your platform
          </p>
          <h2
            className="text-white leading-tight mb-6"
            style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: "clamp(2rem, 3vw, 2.75rem)",
            }}
          >
            Everything you need,
            <br />
            <em>right here.</em>
          </h2>
          <p className="text-white/70 text-base leading-relaxed max-w-xs">
            Monitor organ function, get personalized insights, and maintain
            optimal health through daily check-ins
          </p>
        </div>
      </div>

      {/* ── Right form panel ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col justify-center items-center px-5 sm:px-10 py-12 bg-white relative">
        <div className="lg:hidden flex items-center gap-2 mb-10 self-start">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "rgb(235, 225, 225)" }}
          >
            <img src={systemLogo} alt="Logo" className="w-5 h-5" />
          </div>
          <span className="font-semibold text-gray-900 text-lg tracking-tight">
            OrganTrack
          </span>
        </div>

        <div ref={formRef} className="w-full max-w-[400px]">
          <div className="form-item mb-8">
            <h1
              className="text-gray-900 leading-none mb-2"
              style={{
                fontFamily: "'DM Serif Display', serif",
                fontSize: "clamp(1.75rem, 5vw, 2.4rem)",
              }}
            >
              {t.welcome[lang]}{" "}
              <span style={{ color: "#059669" }}>{t.back[lang]}.</span>
            </h1>
            <p className="text-gray-400 text-sm mt-3">{t.niceToSee[lang]}</p>
          </div>

          {apiError && (
            <div className="form-item mb-5 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-100">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="form-item">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5"
              >
                {t.emailPlaceholder[lang]}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </span>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder={
                    lang === "en" ? "you@example.com" : "example@email.com"
                  }
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-gray-900 placeholder-gray-300 outline-none transition-all duration-200"
                  style={{
                    background: "#f4f6f8",
                    border: errors.email
                      ? "1.5px solid #f87171"
                      : "1.5px solid transparent",
                    boxShadow: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.border = "1.5px solid #059669";
                    e.currentTarget.style.background = "#fff";
                    e.currentTarget.style.boxShadow =
                      "0 0 0 3px rgba(5,150,105,0.1)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.border = errors.email
                      ? "1.5px solid #f87171"
                      : "1.5px solid transparent";
                    e.currentTarget.style.background = "#f4f6f8";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-2h2zm0-4h-2V7h2z" />
                  </svg>
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="form-item">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5"
              >
                {t.passwordPlaceholder[lang]}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-11 py-3 rounded-xl text-sm text-gray-900 placeholder-gray-300 outline-none transition-all duration-200"
                  style={{
                    background: "#f4f6f8",
                    border: errors.password
                      ? "1.5px solid #f87171"
                      : "1.5px solid transparent",
                    boxShadow: "none",
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.border = "1.5px solid #059669";
                    e.currentTarget.style.background = "#fff";
                    e.currentTarget.style.boxShadow =
                      "0 0 0 3px rgba(5,150,105,0.1)";
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.border = errors.password
                      ? "1.5px solid #f87171"
                      : "1.5px solid transparent";
                    e.currentTarget.style.background = "#f4f6f8";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-2h2zm0-4h-2V7h2z" />
                  </svg>
                  {errors.password}
                </p>
              )}
            </div>

            {/* Submit */}
            <div className="form-item pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl font-semibold text-sm text-white transition-all duration-200 flex items-center justify-center gap-2 relative overflow-hidden"
                style={{
                  background: isSubmitting
                    ? "#6ee7b7"
                    : "linear-gradient(135deg, #059669 0%, #047857 100%)",
                  boxShadow: isSubmitting
                    ? "none"
                    : "0 4px 20px rgba(5,150,105,0.35)",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                }}
                onMouseEnter={(e) => {
                  if (!isSubmitting) {
                    e.currentTarget.style.boxShadow =
                      "0 6px 28px rgba(5,150,105,0.5)";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 4px 20px rgba(5,150,105,0.35)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <span>{t.signIn[lang]}</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sign up link */}
          <p className="form-item mt-6 text-center text-sm text-gray-400">
            {t.noAccount[lang]}{" "}
            <span
              onClick={() => navigate("/register", { state: { lang } })}
              className="font-semibold cursor-pointer transition-colors"
              style={{ color: "#059669" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#047857")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#059669")}
            >
              {t.signUp[lang]}
            </span>
          </p>

          {/* Language toggle */}
          <div className="form-item mt-8 flex justify-center">
            <div
              className="flex items-center rounded-full p-1 gap-0.5"
              style={{ background: "#f0fdf4" }}
            >
              {["en", "my"].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
                  style={
                    lang === l
                      ? {
                          background: "#059669",
                          color: "#fff",
                          boxShadow: "0 1px 6px rgba(5,150,105,0.3)",
                        }
                      : { color: "#6b7280", background: "transparent" }
                  }
                >
                  {l === "en" ? "English" : "မြန်မာ"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
