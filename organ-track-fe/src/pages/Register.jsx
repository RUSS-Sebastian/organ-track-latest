import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import systemLogo from "../assets/images/systemLogo.png";
import gsap from "gsap";

// ─── Icons (unchanged) ─────────────────────────────────────────────
function EyeIcon({ open }) {
  return open ? (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
      />
    </svg>
  ) : (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

function InputField({ icon, error, right, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <div style={{ position: "relative" }}>
        <span
          style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            color: focused ? "#16a34a" : "#9ca3af",
            transition: "color 0.2s",
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
          }}
        >
          {icon}
        </span>
        <input
          {...props}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={{
            width: "100%",
            boxSizing: "border-box",
            background: focused ? "#fff" : "#f8faf9",
            border: `1.5px solid ${error ? "#f87171" : focused ? "#16a34a" : "#e2e8e4"}`,
            borderRadius: "12px",
            padding: `clamp(10px,2.5vw,13px) ${right ? "44px" : "14px"} clamp(10px,2.5vw,13px) 44px`,
            color: "#1a2e1f",
            fontSize: "clamp(13px,3vw,14px)",
            outline: "none",
            boxShadow: focused
              ? "0 0 0 3px rgba(22,163,74,0.12)"
              : error
                ? "0 0 0 3px rgba(248,113,113,0.1)"
                : "none",
            transition: "all 0.2s",
          }}
        />
        {right && (
          <span
            style={{
              position: "absolute",
              right: "12px",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            {right}
          </span>
        )}
      </div>
      {error && (
        <span
          style={{
            fontSize: "clamp(10px,2.5vw,12px)",
            color: "#ef4444",
            paddingLeft: "4px",
          }}
        >
          {error}
        </span>
      )}
    </div>
  );
}

// ─── Main Register Component ────────────────────────────────────
export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "",
    agree: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [lang, setLang] = useState(location.state?.lang || "en");

  // Refs for GSAP
  const logoRef = useRef(null);
  const cardRef = useRef(null);
  const formRefs = useRef([]);

  // ─── GSAP Entrance Animations ──────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        logoRef.current,
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" },
      );
      gsap.fromTo(
        cardRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.2 },
      );
      gsap.fromTo(
        formRefs.current,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out",
          delay: 0.5,
        },
      );
    }, cardRef);
    return () => ctx.revert();
  }, []);

  // ─── Translations & Business Logic (unchanged) ─────────────────
  const t = {
    hello: { en: "Create Account", my: "မင်္ဂလာပါ!" },
    subtitle: {
      en: "Join us — it only takes a minute",
      my: "အကောင့်တစ်ခုဖွင့်ပါ",
    },
    usernamePlaceholder: { en: "Username", my: "အသုံးပြုသူအမည်" },
    emailPlaceholder: { en: "Email address", my: "အီးမေးလ်" },
    passwordPlaceholder: { en: "Password", my: "စကားဝှက်ထည့်ပါ" },
    confirmPasswordPlaceholder: {
      en: "Confirm password",
      my: "စကားဝှက်ပြန်ထည့်ပါ",
    },
    genderPlaceholder: { en: "Select gender", my: "ကျား/မ" },
    male: { en: "Male", my: "ကျား" },
    female: { en: "Female", my: "မ" },
    agreeText: { en: "I agree to the", my: "ကျွန်ုပ်သဘောတူပါသည်" },
    termsLink: { en: "terms and conditions", my: "စည်းကမ်းချက်များ" },
    signUpBtn: { en: "Create Account", my: "အကောင့်ဖွင့်ရန်" },
    alreadyAccount: {
      en: "Already have an account?",
      my: "အကောင့်ရှိပြီးသားလား?",
    },
    signInLink: { en: "Sign in", my: "အကောင့်ဝင်ရန်" },
  };

  useEffect(() => {
    if (location.state) {
      const {
        termsAccepted,
        formData: nestedForm,
        lang: incomingLang,
        from, // ignore
        ...flatFields // all remaining keys are actual form fields
      } = location.state;

      // Update language
      if (incomingLang) setLang(incomingLang);

      // Restore form data from nested object (if present) or from flat fields
      const incomingForm =
        nestedForm || (Object.keys(flatFields).length > 0 ? flatFields : null);

      if (incomingForm) {
        setFormData((prev) => ({
          ...prev,
          ...incomingForm,
          // If termsAccepted is explicitly a boolean, use it; otherwise keep current agree value
          agree:
            typeof termsAccepted === "boolean" ? termsAccepted : prev.agree,
        }));
      }
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const validate = () => {
    const errs = {};
    if (!formData.username) errs.username = "Username is required";
    if (!formData.email) errs.email = "Email is required";
    if (!formData.password) errs.password = "Password is required";
    if (!formData.confirmPassword)
      errs.confirmPassword = "Confirm password is required";
    if (!formData.gender) errs.gender = "Gender is required";
    if (!formData.agree) errs.agree = "You must agree to terms";
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errs.email = "Invalid email format";
    if (
      formData.password &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(
        formData.password,
      )
    )
      errs.password =
        "8+ chars with uppercase, lowercase, number & special char";
    if (
      formData.password &&
      formData.confirmPassword &&
      formData.password !== formData.confirmPassword
    )
      errs.confirmPassword = "Passwords do not match";
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setApiError("");
    if (Object.keys(validationErrors).length === 0) {
      const payload = {
        name: formData.username,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.confirmPassword,
        gender: formData.gender,
      };
      setIsSubmitting(true);
      api
        .post("/register", payload)
        .then(() => {
          alert("Registration successful! Please login.");
          window.location.href = `/login?lang=${lang}`;
        })
        .catch((err) => {
          if (err.response?.data?.message)
            setApiError(err.response.data.message);
          else if (err.response?.data?.errors) {
            setErrors(err.response.data.errors);
            setApiError("Please check the highlighted fields.");
          } else setApiError("Something went wrong. Try again.");
          setFormData({
            username: "",
            email: "",
            password: "",
            confirmPassword: "",
            gender: "",
            agree: false,
          });
        })
        .finally(() => setIsSubmitting(false));
    }
  };

  const goToTerms = () =>
    navigate("/terms", { state: { from: "register", formData, lang } });

  const iconUser = (
    <svg
      width="15"
      height="15"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
  const iconMail = (
    <svg
      width="15"
      height="15"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
  const iconLock = (
    <svg
      width="15"
      height="15"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
  const iconGender = (
    <svg
      width="15"
      height="15"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="11" cy="8" r="4" />
      <path
        strokeLinecap="round"
        d="M11 12v8m-3-3h6M17 3l4 4m0 0l-4 4m4-4h-6"
      />
    </svg>
  );

  // ─── Render ────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#f7fef9",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* ── Decorative background layer (added from your reference code) ── */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        {/* Mesh radial pools */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 75% 55% at 15% 5%, rgba(187,247,208,0.75) 0%, transparent 55%),
                       radial-gradient(ellipse 55% 50% at 85% 85%, rgba(167,243,208,0.55) 0%, transparent 55%),
                       radial-gradient(ellipse 45% 45% at 60% 40%, rgba(220,252,231,0.5) 0%, transparent 50%),
                       radial-gradient(ellipse 50% 55% at 5% 90%, rgba(209,250,229,0.6) 0%, transparent 50%)`,
          }}
        />
        {/* Dot grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(circle, rgba(22,163,74,0.16) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        {/* SVG shapes */}
        <svg
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Rings top-right */}
          <circle
            cx="900"
            cy="70"
            r="150"
            stroke="rgba(22,163,74,0.1)"
            strokeWidth="1.5"
          />
          <circle
            cx="900"
            cy="70"
            r="105"
            stroke="rgba(22,163,74,0.07)"
            strokeWidth="1"
          />
          <circle
            cx="900"
            cy="70"
            r="60"
            stroke="rgba(22,163,74,0.06)"
            strokeWidth="1"
          />
          {/* Ring bottom-left */}
          <circle
            cx="80"
            cy="630"
            r="110"
            stroke="rgba(34,197,94,0.1)"
            strokeWidth="1.5"
          />
          <circle
            cx="80"
            cy="630"
            r="70"
            stroke="rgba(34,197,94,0.07)"
            strokeWidth="1"
          />
          {/* Filled blobs */}
          <ellipse
            cx="100"
            cy="580"
            rx="95"
            ry="65"
            fill="rgba(134,239,172,0.18)"
          />
          <ellipse
            cx="920"
            cy="520"
            rx="75"
            ry="95"
            fill="rgba(187,247,208,0.22)"
          />
          <ellipse
            cx="500"
            cy="20"
            rx="130"
            ry="38"
            fill="rgba(167,243,208,0.16)"
          />
          <ellipse
            cx="200"
            cy="120"
            rx="55"
            ry="35"
            fill="rgba(209,250,229,0.3)"
          />
          {/* Rotated squares */}
          <rect
            x="55"
            y="460"
            width="44"
            height="44"
            rx="10"
            fill="rgba(134,239,172,0.2)"
            transform="rotate(12 77 482)"
          />
          <rect
            x="875"
            y="420"
            width="34"
            height="34"
            rx="7"
            fill="rgba(167,243,208,0.25)"
            transform="rotate(-15 892 437)"
          />
          <rect
            x="440"
            y="640"
            width="28"
            height="28"
            rx="6"
            fill="rgba(187,247,208,0.22)"
            transform="rotate(30 454 654)"
          />
          {/* Triangles */}
          <polygon
            points="830,190 885,275 775,275"
            fill="rgba(22,163,74,0.06)"
          />
          <polygon
            points="140,340 182,415 98,415"
            fill="rgba(34,197,94,0.05)"
          />
          {/* Plus marks */}
          <line
            x1="248"
            y1="72"
            x2="270"
            y2="72"
            stroke="rgba(22,163,74,0.4)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="259"
            y1="61"
            x2="259"
            y2="83"
            stroke="rgba(22,163,74,0.4)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="730"
            y1="600"
            x2="752"
            y2="600"
            stroke="rgba(22,163,74,0.35)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="741"
            y1="589"
            x2="741"
            y2="611"
            stroke="rgba(22,163,74,0.35)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="620"
            y1="660"
            x2="636"
            y2="660"
            stroke="rgba(22,163,74,0.25)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="628"
            y1="652"
            x2="628"
            y2="668"
            stroke="rgba(22,163,74,0.25)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Scatter dots */}
          <circle cx="400" cy="620" r="5" fill="rgba(22,163,74,0.2)" />
          <circle cx="418" cy="608" r="3" fill="rgba(22,163,74,0.14)" />
          <circle cx="388" cy="604" r="3.5" fill="rgba(22,163,74,0.12)" />
          <circle cx="600" cy="88" r="4" fill="rgba(22,163,74,0.18)" />
          <circle cx="614" cy="76" r="2.5" fill="rgba(22,163,74,0.13)" />
          <circle cx="780" cy="580" r="3.5" fill="rgba(22,163,74,0.15)" />
          <circle cx="795" cy="570" r="2" fill="rgba(22,163,74,0.1)" />
          {/* Diagonal stripes */}
          <line
            x1="30"
            y1="240"
            x2="85"
            y2="295"
            stroke="rgba(22,163,74,0.09)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="42"
            y1="240"
            x2="97"
            y2="295"
            stroke="rgba(22,163,74,0.06)"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <line
            x1="950"
            y1="330"
            x2="1005"
            y2="385"
            stroke="rgba(22,163,74,0.09)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="962"
            y1="330"
            x2="1017"
            y2="385"
            stroke="rgba(22,163,74,0.06)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Content container (z-index above background) */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "clamp(20px,5vw,48px) clamp(12px,4vw,24px)",
        }}
      >
        <div style={{ width: "100%", maxWidth: "440px" }}>
          {/* Logo – rounded square, with GSAP animation */}
          <div
            ref={logoRef}
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "clamp(20px,5vw,32px)",
            }}
          >
            <div
              style={{
                width: "clamp(100px, 26vw, 140px)",
                height: "clamp(100px, 26vw, 140px)",
                borderRadius: "16px",
                boxShadow:
                  "0 8px 32px rgba(22,163,74,0.25), 0 2px 8px rgba(22,163,74,0.15)",
                overflow: "hidden",
              }}
            >
              <img
                src={systemLogo}
                alt="Logo"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          </div>

          {/* Glass card – with GSAP animation */}
          <div
            ref={cardRef}
            style={{
              background: "rgba(255,255,255,0.82)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1.5px solid rgba(134,239,172,0.45)",
              borderRadius: "clamp(18px,4vw,26px)",
              padding: "clamp(24px,6vw,40px) clamp(18px,5vw,36px)",
              boxShadow:
                "0 8px 48px rgba(22,163,74,0.1), 0 2px 16px rgba(0,0,0,0.06)",
            }}
          >
            <div
              style={{
                textAlign: "center",
                marginBottom: "clamp(20px,5vw,28px)",
              }}
            >
              <h1
                style={{
                  fontSize: "clamp(22px,6vw,28px)",
                  fontWeight: 700,
                  color: "#14532d",
                  margin: 0,
                  letterSpacing: "-0.02em",
                }}
              >
                {t.hello[lang]}
              </h1>
              <p
                style={{
                  fontSize: "clamp(12px,3vw,13px)",
                  color: "#6b7280",
                  marginTop: "6px",
                }}
              >
                {t.subtitle[lang]}
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "clamp(10px,3vw,13px)",
              }}
            >
              <div ref={(el) => (formRefs.current[0] = el)}>
                <InputField
                  type="text"
                  name="username"
                  placeholder={t.usernamePlaceholder[lang]}
                  value={formData.username}
                  onChange={handleChange}
                  icon={iconUser}
                  error={errors.username}
                />
              </div>
              <div ref={(el) => (formRefs.current[1] = el)}>
                <InputField
                  type="text"
                  name="email"
                  placeholder={t.emailPlaceholder[lang]}
                  value={formData.email}
                  onChange={handleChange}
                  icon={iconMail}
                  error={errors.email}
                />
              </div>
              <div ref={(el) => (formRefs.current[2] = el)}>
                <InputField
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder={t.passwordPlaceholder[lang]}
                  value={formData.password}
                  onChange={handleChange}
                  icon={iconLock}
                  error={errors.password}
                  right={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#9ca3af",
                        padding: "2px",
                        display: "flex",
                        alignItems: "center",
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = "#16a34a")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "#9ca3af")
                      }
                    >
                      <EyeIcon open={showPassword} />
                    </button>
                  }
                />
              </div>
              <div ref={(el) => (formRefs.current[3] = el)}>
                <InputField
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder={t.confirmPasswordPlaceholder[lang]}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  icon={iconLock}
                  error={errors.confirmPassword}
                  right={
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#9ca3af",
                        padding: "2px",
                        display: "flex",
                        alignItems: "center",
                        transition: "color 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.color = "#16a34a")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = "#9ca3af")
                      }
                    >
                      <EyeIcon open={showConfirmPassword} />
                    </button>
                  }
                />
              </div>

              {/* Gender */}
              <div
                ref={(el) => (formRefs.current[4] = el)}
                style={{ display: "flex", flexDirection: "column", gap: "4px" }}
              >
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#9ca3af",
                      pointerEvents: "none",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {iconGender}
                  </span>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      background: "#f8faf9",
                      border: `1.5px solid ${errors.gender ? "#f87171" : "#e2e8e4"}`,
                      borderRadius: "12px",
                      padding:
                        "clamp(10px,2.5vw,13px) 36px clamp(10px,2.5vw,13px) 44px",
                      color: formData.gender ? "#1a2e1f" : "#9ca3af",
                      fontSize: "clamp(13px,3vw,14px)",
                      outline: "none",
                      appearance: "none",
                      cursor: "pointer",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#16a34a";
                      e.target.style.boxShadow =
                        "0 0 0 3px rgba(22,163,74,0.12)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = errors.gender
                        ? "#f87171"
                        : "#e2e8e4";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    <option value="">{t.genderPlaceholder[lang]}</option>
                    <option value="male">{t.male[lang]}</option>
                    <option value="female">{t.female[lang]}</option>
                  </select>
                  <span
                    style={{
                      position: "absolute",
                      right: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      pointerEvents: "none",
                      color: "#9ca3af",
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </span>
                </div>
                {errors.gender && (
                  <span
                    style={{
                      fontSize: "clamp(10px,2.5vw,12px)",
                      color: "#ef4444",
                      paddingLeft: "4px",
                    }}
                  >
                    {errors.gender}
                  </span>
                )}
              </div>

              {/* Terms */}
              <div ref={(el) => (formRefs.current[5] = el)}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    cursor: "pointer",
                    padding: "2px 0",
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      flexShrink: 0,
                      marginTop: "1px",
                    }}
                  >
                    <input
                      type="checkbox"
                      name="agree"
                      checked={formData.agree}
                      onChange={handleChange}
                      style={{
                        position: "absolute",
                        opacity: 0,
                        width: 0,
                        height: 0,
                      }}
                    />
                    <div
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "5px",
                        border: `1.5px solid ${formData.agree ? "#16a34a" : errors.agree ? "#f87171" : "#d1d5db"}`,
                        background: formData.agree ? "#16a34a" : "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.2s",
                        boxShadow: formData.agree
                          ? "0 2px 8px rgba(22,163,74,0.3)"
                          : "none",
                      }}
                    >
                      {formData.agree && (
                        <svg
                          width="10"
                          height="8"
                          viewBox="0 0 10 8"
                          fill="none"
                        >
                          <path
                            d="M1 4l3 3 5-6"
                            stroke="#fff"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: "clamp(12px,3vw,13px)",
                      color: "#4b5563",
                      lineHeight: 1.5,
                    }}
                  >
                    {t.agreeText[lang]}{" "}
                    <button
                      type="button"
                      onClick={goToTerms}
                      style={{
                        color: "#16a34a",
                        fontWeight: 600,
                        textDecoration: "underline",
                        textDecorationColor: "rgba(22,163,74,0.4)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "inherit",
                        padding: 0,
                      }}
                    >
                      {t.termsLink[lang]}
                    </button>
                  </span>
                </label>
                {errors.agree && (
                  <span
                    style={{
                      fontSize: "clamp(10px,2.5vw,12px)",
                      color: "#ef4444",
                      paddingLeft: "4px",
                    }}
                  >
                    {errors.agree}
                  </span>
                )}
              </div>

              {apiError && (
                <div
                  ref={(el) => (formRefs.current[6] = el)}
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    borderRadius: "10px",
                    padding: "10px 14px",
                    color: "#dc2626",
                    fontSize: "clamp(11px,2.8vw,13px)",
                    textAlign: "center",
                  }}
                >
                  {apiError}
                </div>
              )}

              {/* Submit Button */}
              <div ref={(el) => (formRefs.current[7] = el)}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    width: "100%",
                    padding: "clamp(12px,3vw,14px)",
                    borderRadius: "12px",
                    fontWeight: 600,
                    fontSize: "clamp(13px,3.5vw,15px)",
                    color: "#fff",
                    border: "none",
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    opacity: isSubmitting ? 0.7 : 1,
                    background:
                      "linear-gradient(135deg, #15803d 0%, #22c55e 100%)",
                    boxShadow: isSubmitting
                      ? "none"
                      : "0 4px 18px rgba(22,163,74,0.4)",
                    transition: "all 0.2s",
                    marginTop: "4px",
                    letterSpacing: "0.01em",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.boxShadow =
                        "0 6px 24px rgba(22,163,74,0.55)";
                      e.currentTarget.style.transform = "translateY(-1px)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.boxShadow =
                        "0 4px 18px rgba(22,163,74,0.4)";
                      e.currentTarget.style.transform = "translateY(0)";
                    }
                  }}
                >
                  {isSubmitting ? (
                    <svg
                      style={{
                        display: "block",
                        margin: "0 auto",
                        animation: "spin 0.8s linear infinite",
                      }}
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="3"
                      />
                      <path
                        d="M4 12a8 8 0 018-8"
                        stroke="#fff"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    t.signUpBtn[lang]
                  )}
                </button>
              </div>
            </form>

            <p
              style={{
                textAlign: "center",
                marginTop: "clamp(16px,4vw,20px)",
                fontSize: "clamp(12px,3vw,13px)",
                color: "#6b7280",
              }}
            >
              {t.alreadyAccount[lang]}{" "}
              <span
                onClick={() => navigate("/login", { state: { lang } })}
                style={{ color: "#15803d", fontWeight: 600, cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#16a34a")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#15803d")}
              >
                {t.signInLink[lang]}
              </span>
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "clamp(14px,3vw,18px)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  background: "#f0faf4",
                  border: "1.5px solid #bbf7d0",
                  borderRadius: "999px",
                  padding: "4px",
                  gap: "2px",
                }}
              >
                {["en", "my"].map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    style={{
                      padding: "6px clamp(12px,3vw,18px)",
                      borderRadius: "999px",
                      fontSize: "clamp(11px,2.8vw,12px)",
                      fontWeight: 500,
                      border: "none",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      background:
                        lang === l
                          ? "linear-gradient(135deg, #15803d, #22c55e)"
                          : "transparent",
                      color: lang === l ? "#fff" : "#4b7a5b",
                      boxShadow:
                        lang === l ? "0 2px 8px rgba(22,163,74,0.3)" : "none",
                    }}
                  >
                    {l === "en" ? "Eng" : "မြန်မာ"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
