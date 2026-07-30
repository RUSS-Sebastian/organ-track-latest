import { useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { useState, useEffect } from "react";

export default function Terms() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(1);

  const formData = location.state?.formData ?? {};
  const fromRegister = location.state?.from === "register";

  const lang =
    location.state?.lang || (user?.language_preference === "Bur" ? "my" : "en");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-section");
            if (id) setActiveSection(Number(id));
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    document
      .querySelectorAll("[data-section]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const t = {
    agreement: { en: "AGREEMENT", my: "သဘောတူညီချက်" },
    title: { en: "Terms of Service", my: "ဝန်ဆောင်မှုစည်းမျဉ်းများ" },
    subtitle: {
      en: "Please read carefully before proceeding.",
      my: "ဆက်လက်မပြုမီ သေချာဖတ်ပါ။",
    },

    sec1Title: { en: "Terms", my: "စည်းကမ်းချက်များ" },
    sec1Text: {
      en: "By registering, logging in, or using Organ Track, you acknowledge that you have read, understood, and agreed to these Terms and Conditions. If you do not agree with any part of these terms, you must not use the system.",
      my: "Organ Track တွင် မှတ်ပုံတင်ခြင်း၊ အကောင့်ဝင်ခြင်း သို့မဟုတ် အသုံးပြုခြင်းဖြင့် ဤစည်းကမ်းချက်များကို ဖတ်ရှုပြီး နားလည်ကာ သဘောတူကြောင်း အသိအမှတ်ပြုသည်။",
    },

    sec2Title: { en: "Purpose of the System", my: "စနစ်၏ ရည်ရွယ်ချက်" },
    sec2Text: {
      en: "Organ Track is a health habit and symptom tracking system designed to help users:",
      my: "Organ Track သည် အသုံးပြုသူများအား ကူညီရန် ဒီဇိုင်းထုတ်ထားသော ကျန်းမာရေးအလေ့အထနှင့် ရောဂါလက္ခဏာခြေရာခံစနစ်ဖြစ်သည်-",
    },
    sec2Item1: {
      en: "Track daily habits and lifestyle choices",
      my: "နေ့စဉ်အလေ့အထများနှင့် ဘဝနေထိုင်မှုပုံစံရွေးချယ်မှုများကို ခြေရာခံပါ",
    },
    sec2Item2: {
      en: "Monitor symptoms related to specific organs",
      my: "သက်ဆိုင်ရာ အင်္ဂါအစိတ်အပိုင်းများနှင့် ဆက်စပ်သော ရောဂါလက္ခဏာများကို စောင့်ကြည့်ပါ",
    },
    sec2Item3: {
      en: "View health insights, trends, and summaries",
      my: "ကျန်းမာရေးဆိုင်ရာ ထိုးထွင်းသိမြင်မှုများ၊ လမ်းကြောင်းများနှင့် အကျဉ်းချုပ်များကို ကြည့်ရှုပါ",
    },
    sec2Warning: {
      en: "Organ Track is not a medical diagnosis tool and does not replace professional medical advice.",
      my: "Organ Track သည် ဆေးဘက်ဆိုင်ရာ ရောဂါရှာဖွေရေးကိရိယာမဟုတ်ဘဲ ပရော်ဖက်ရှင်နယ်ဆေးဘက်ဆိုင်ရာအကြံဉာဏ်ကို အစားထိုးခြင်းမပြုပါ။",
    },

    sec3Title: {
      en: "User Eligibility",
      my: "အသုံးပြုသူ အရည်အချင်းပြည့်မီမှု",
    },
    sec3Text: {
      en: "To use Organ Track, you must:",
      my: "Organ Track ကို အသုံးပြုရန် အောက်ပါတို့ လိုအပ်သည်-",
    },
    sec3Item1: {
      en: "Be able to provide accurate personal information",
      my: "တိကျသော ကိုယ်ရေးကိုယ်တာအချက်အလက်များ ပေးအပ်နိုင်ရမည်",
    },
    sec3Item2: {
      en: "Use the system for personal, non-commercial purposes",
      my: "ကိုယ်ပိုင်အသုံးပြုရန်အတွက်သာ၊ စီးပွားဖြစ်မဟုတ်သော ရည်ရွယ်ချက်ဖြင့် အသုံးပြုရမည်",
    },
    sec3Item3: {
      en: "Be responsible for maintaining the confidentiality of your login credentials",
      my: "သင့်အကောင့်ဝင်ရောက်မှုအချက်အလက်များ၏ လျှို့ဝှက်ချက်ကို ထိန်းရှိမ်းရန် တာဝန်ရှိသည်",
    },

    sec4Title: { en: "User Responsibilities", my: "အသုံးပြုသူ၏ တာဝန်များ" },
    sec4Text: {
      en: "As a user, you agree to:",
      my: "အသုံးပြုသူအနေဖြင့် သင်သဘောတူသည်မှာ-",
    },
    sec4Item1: {
      en: "Provide accurate and truthful information",
      my: "တိကျမှန်ကန်သော အချက်အလက်များ ပေးအပ်ပါ",
    },
    sec4Item2: {
      en: "Use the system only for lawful and intended purposes",
      my: "တရားဝင်နှင့် ရည်ရွယ်ထားသော ရည်ရွယ်ချက်များအတွက်သာ အသုံးပြုပါ",
    },
    sec4Item3: {
      en: "Not misuse, hack, or attempt to disrupt system functionality",
      my: "စနစ်၏ လုပ်ဆောင်ချက်ကို အလွဲသုံးစားလုပ်ခြင်း၊ ဟက်ကင်းလုပ်ခြင်း သို့မဟုတ် အနှောင့်အယှက်ပေးရန် ကြိုးပမ်းခြင်းမပြုရ",
    },
    sec4Item4: {
      en: "Keep your account credentials secure",
      my: "သင့်အကောင့်အချက်အလက်များကို လုံခြုံအောင်ထားပါ",
    },
    sec4Item5: {
      en: "You are fully responsible for all activities that occur under your account.",
      my: "သင့်အကောင့်အောက်တွင် ဖြစ်ပေါ်လာသော လုပ်ဆောင်ချက်အားလုံးအတွက် သင်သည် အပြည့်အဝတာဝန်ရှိသည်။",
    },

    sec5Title: {
      en: "Health Disclaimer",
      my: "ကျန်းမာရေးဆိုင်ရာ ငြင်းဆိုချက်",
    },
    sec5Item1: {
      en: "The health results, scores, suggestions, and warnings provided by Organ Track are informational only.",
      my: "Organ Track မှပေးသော ကျန်းမာရေးရလဒ်များ၊ အမှတ်များ၊ အကြံပြုချက်များနှင့် သတိပေးချက်များသည် သတင်းအချက်အလက်အတွက်သာဖြစ်သည်။",
    },
    sec5Item2: {
      en: "They are based on predefined rules and user inputs.",
      my: "၎င်းတို့သည် ကြိုတင်သတ်မှတ်ထားသော စည်းမျဉ်းများနှင့် အသုံးပြုသူထည့်သွင်းမှုများအပေါ် အခြေခံသည်။",
    },
    sec5Item3: {
      en: "The system does not guarantee medical accuracy.",
      my: "စနစ်သည် ဆေးဘက်ဆိုင်ရာ တိကျမှုကို အာမခံချက်မပေးပါ။",
    },
    sec5Item4: {
      en: "Always consult a qualified healthcare professional for medical concerns.",
      my: "ဆေးဘက်ဆိုင်ရာ စိုးရိမ်မှုများအတွက် အရည်အချင်းပြည့်မီသော ကျန်းမာရေးစောင့်ရှောက်မှုပညာရှင်နှင့် အမြဲတိုင်ပင်ပါ။",
    },
    sec5Item5: {
      en: "Organ Track is intended to support awareness and prevention, not diagnosis or treatment.",
      my: "Organ Track သည် ရောဂါရှာဖွေခြင်း သို့မဟုတ် ကုသခြင်းအတွက်မဟုတ်ဘဲ သတိပြုမိစေရန်နှင့် ကာကွယ်ရန်အတွက် ရည်ရွယ်ပါသည်။",
    },

    sec6Title: {
      en: "Data Collection & Usage",
      my: "ဒေတာစုဆောင်းခြင်းနှင့် အသုံးပြုခြင်း",
    },
    sec6Item1: {
      en: "Organ Track may collect and store: Personal account information (name, email)",
      my: "Organ Track သည် ကိုယ်ရေးကိုယ်တာအကောင့်အချက်အလက်များ (အမည်၊ အီးမေးလ်) ကို စုဆောင်းသိမ်းဆည်းနိုင်သည်",
    },
    sec6Item2: {
      en: "Daily habit responses",
      my: "နေ့စဉ်အလေ့အထတုံ့ပြန်ချက်များ",
    },
    sec6Item3: { en: "Symptom tracking data", my: "ရောဂါလက္ခဏာခြေရာခံဒေတာ" },
    sec6Item4: {
      en: "Generated results and reports",
      my: "ထုတ်လုပ်ထားသော ရလဒ်များနှင့် အစီရင်ခံစာများ",
    },
    sec6Item5: {
      en: "This data is used only to:",
      my: "ဤဒေတာကို အောက်ပါအတွက်သာ အသုံးပြုသည်-",
    },
    sec6SubItem1: {
      en: "Generate health insights",
      my: "ကျန်းမာရေးဆိုင်ရာ ထိုးထွင်းသိမြင်မှုများ ထုတ်လုပ်ရန်",
    },
    sec6SubItem2: {
      en: "Display results and reports",
      my: "ရလဒ်များနှင့် အစီရင်ခံစာများ ပြသရန်",
    },
    sec6SubItem3: {
      en: "Improve system functionality",
      my: "စနစ်၏ လုပ်ဆောင်နိုင်စွမ်းကို မြှင့်တင်ရန်",
    },
    sec6Item6: {
      en: "User data will not be shared with third parties without consent.",
      my: "အသုံးပြုသူဒေတာကို ခွင့်ပြုချက်မရှိဘဲ တတိယအဖွဲ့အစည်းများနှင့် မျှဝေမည်မဟုတ်ပါ။",
    },

    sec7Title: { en: "Data Security", my: "ဒေတာလုံခြုံရေး" },
    sec7Text: {
      en: "We take reasonable measures to protect user data. However:",
      my: "ကျွန်ုပ်တို့သည် အသုံးပြုသူဒေတာကို ကာကွယ်ရန် သင့်လျော်သောအစီအမံများ ဆောင်ရွက်ပါသည်။ သို့သော်-",
    },
    sec7Item1: {
      en: "No system is completely secure",
      my: "မည်သည့်စနစ်မျှ လုံးဝလုံခြုံမှုမရှိပါ",
    },
    sec7Item2: {
      en: "Organ Track cannot guarantee absolute data protection",
      my: "Organ Track သည် အကြွင်းမဲ့ဒေတာကာကွယ်မှုကို အာမမခံနိုင်ပါ",
    },
    sec7Item3: {
      en: "Users are responsible for safeguarding their login details",
      my: "အသုံးပြုသူများသည် ၎င်းတို့၏ အကောင့်ဝင်ရောက်မှုအသေးစိတ်များကို ကာကွယ်ရန် တာဝန်ရှိသည်",
    },

    sec8Title: {
      en: "Account Modification & Termination",
      my: "အကောင့်ပြုပြင်ခြင်းနှင့် ရပ်ဆိုင်းခြင်း",
    },
    sec8Item1: {
      en: "Users may edit their profile information at any time",
      my: "အသုံးပြုသူများသည် ၎င်းတို့၏ ပရိုဖိုင်အချက်အလက်များကို အချိန်မရွေး ပြင်ဆင်နိုင်သည်",
    },
    sec8Item2: {
      en: "Organ Track reserves the right to suspend or terminate accounts if misuse or violations occur",
      my: "အလွဲသုံးစားမှု သို့မဟုတ် ချိုးဖောက်မှုများရှိပါက Organ Track သည် အကောင့်များကို ဆိုင်းငံ့ခြင်း သို့မဟုတ် ရပ်ဆိုင်းခြင်း ပြုလုပ်ပိုင်ခွင့်ရှိသည်",
    },
    sec8Item3: {
      en: "Users may log out at any time to protect their data",
      my: "အသုံးပြုသူများသည် ၎င်းတို့၏ဒေတာကို ကာကွယ်ရန် အချိန်မရွေး အကောင့်ထွက်နိုင်သည်",
    },

    sec9Title: { en: "System Availability", my: "စနစ်ရရှိနိုင်မှု" },
    sec9Text: {
      en: 'Organ Track is provided on an "as-is" basis. Temporary downtime may occur due to maintenance or technical issues. The system does not guarantee uninterrupted availability.',
      my: 'Organ Track ကို "ရှိသည့်အတိုင်း" အခြေခံဖြင့် ပံ့ပိုးထားသည်။ ပြုပြင်ထိန်းသိမ်းမှု သို့မဟုတ် နည်းပညာဆိုင်ရာ ပြဿနာများကြောင့် ယာယီရပ်နားမှုများ ဖြစ်ပေါ်နိုင်သည်။',
    },

    sec10Title: { en: "Limitation of Liability", my: "တာဝန်ယူမှုကန့်သတ်ချက်" },
    sec10Item1: {
      en: "Organ Track and its developers shall not be held liable for: Health decisions made based on system outputs",
      my: "Organ Track နှင့် ၎င်း၏ developer များသည် စနစ်ထုတ်လုပ်မှုများအပေါ် အခြေခံ၍ ပြုလုပ်သော ကျန်းမာရေးဆိုင်ရာ ဆုံးဖြတ်ချက်များအတွက် တာဝန်မယူပါ",
    },
    sec10Item2: {
      en: "Data loss due to technical issues",
      my: "နည်းပညာဆိုင်ရာ ပြဿနာများကြောင့် ဒေတာဆုံးရှုံးမှု",
    },
    sec10Item3: {
      en: "Any indirect or consequential damages",
      my: "သွယ်ဝိုက်သော သို့မဟုတ် နောက်ဆက်တွဲ ပျက်စီးဆုံးရှုံးမှုများ",
    },
    sec10Item4: {
      en: "Use of the system is at your own risk.",
      my: "စနစ်အသုံးပြုမှုသည် သင့်ကိုယ်ပိုင်အန္တရာယ်ဖြစ်သည်။",
    },

    sec11Title: {
      en: "Changes to Terms",
      my: "စည်းကမ်းချက်များ ပြောင်းလဲခြင်း",
    },
    sec11Text: {
      en: "Organ Track reserves the right to update or modify these Terms and Conditions at any time. Continued use of the system after changes indicates acceptance of the updated terms.",
      my: "Organ Track သည် ဤစည်းကမ်းချက်များကို အချိန်မရွေး ပြင်ဆင်ခြင်း သို့မဟုတ် ပြောင်းလဲပိုင်ခွင့်ရှိသည်။",
    },

    sec12Title: { en: "Contact Information", my: "ဆက်သွယ်ရန်အချက်အလက်" },
    sec12Text: {
      en: "If you have questions or concerns regarding these Terms and Conditions, please contact the Organ Track development team.",
      my: "ဤစည်းကမ်းချက်များနှင့်ပတ်သက်၍ မေးခွန်းများ သို့မဟုတ် စိုးရိမ်မှုများရှိပါက Organ Track ဖွံ့ဖြိုးရေးအဖွဲ့ထံ ဆက်သွယ်ပါ။",
    },

    decline: { en: "Decline", my: "ငြင်းပယ်ရန်" },
    accept: { en: "Accept", my: "လက်ခံရန်" },
  };

  const handleAccept = () => {
    navigate("/register", {
      state: { ...formData, termsAccepted: true, lang },
    });
  };
  const handleDecline = () => {
    navigate("/register", {
      state: { ...formData, termsAccepted: false, lang },
    });
  };

  const sections = [
    { num: 1, title: t.sec1Title[lang] },
    { num: 2, title: t.sec2Title[lang] },
    { num: 3, title: t.sec3Title[lang] },
    { num: 4, title: t.sec4Title[lang] },
    { num: 5, title: t.sec5Title[lang] },
    { num: 6, title: t.sec6Title[lang] },
    { num: 7, title: t.sec7Title[lang] },
    { num: 8, title: t.sec8Title[lang] },
    { num: 9, title: t.sec9Title[lang] },
    { num: 10, title: t.sec10Title[lang] },
    { num: 11, title: t.sec11Title[lang] },
    { num: 12, title: t.sec12Title[lang] },
  ];

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "#f7f6f2",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
    >
      {/* Sticky header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backgroundColor: scrolled ? "rgba(247,246,242,0.95)" : "#0f1117",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: scrolled ? "1px solid #e2e0da" : "none",
          transition: "all 0.3s ease",
        }}
      >
        <div
          style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.25rem" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: "56px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button
                onClick={() =>
                  navigate(fromRegister ? "/register" : "/", {
                    state: { formData, lang },
                  })
                }
                aria-label="Go back"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  border: scrolled
                    ? "1px solid #e2e0da"
                    : "1px solid rgba(255,255,255,0.15)",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  color: scrolled ? "#0f1117" : "#ffffff",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = scrolled
                    ? "#f0ede6"
                    : "rgba(255,255,255,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M10 12L6 8l4-4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "11px",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: scrolled ? "#4a5568" : "rgba(255,255,255,0.55)",
                  fontWeight: 400,
                }}
              >
                {t.agreement[lang]}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#14AE5C",
                }}
              />
              <span
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontWeight: 600,
                  fontSize: "15px",
                  color: scrolled ? "#0f1117" : "#ffffff",
                  letterSpacing: "-0.01em",
                }}
              >
                Organ Track
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero band */}
      <div
        style={{
          backgroundColor: "#0f1117",
          paddingTop: "48px",
          paddingBottom: "48px",
        }}
      >
        <div
          style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.25rem" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "11px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#14AE5C",
                  marginBottom: "12px",
                  fontWeight: 400,
                }}
              >
                Legal · {t.agreement[lang]}
              </div>
              <h1
                style={{
                  fontFamily: "'Fraunces', Georgia, serif",
                  fontSize: "clamp(2rem, 5vw, 3.5rem)",
                  fontWeight: 300,
                  color: "#ffffff",
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                  margin: 0,
                }}
              >
                {t.title[lang]}
              </h1>
              <p
                style={{
                  color: "rgba(255,255,255,0.45)",
                  fontSize: "14px",
                  marginTop: "10px",
                  fontWeight: 300,
                }}
              >
                {t.subtitle[lang]}
              </p>
            </div>
            <div
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: "11px",
                color: "rgba(255,255,255,0.3)",
                letterSpacing: "0.06em",
                textAlign: "right",
              }}
            >
              <div>Effective 2025</div>
              <div style={{ color: "#14AE5C", marginTop: "4px" }}>v1.0</div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div
        style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 1.25rem" }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: "0",
          }}
        >
          {/* Desktop: two-column layout with sticky TOC */}
          <div style={{ display: "flex", gap: "0", alignItems: "flex-start" }}>
            {/* TOC sidebar — hidden below 900px via inline media simulation */}
            <nav
              className="toc-sidebar"
              style={{
                width: "220px",
                flexShrink: 0,
                position: "sticky",
                top: "72px",
                alignSelf: "flex-start",
                padding: "32px 0 32px 0",
                display: "none",
              }}
            >
              <div
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "10px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#9ca3af",
                  marginBottom: "16px",
                  paddingLeft: "0",
                }}
              >
                Contents
              </div>
              {sections.map((s) => (
                <a
                  key={s.num}
                  href={`#section-${s.num}`}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "10px",
                    padding: "6px 0",
                    textDecoration: "none",
                    color: activeSection === s.num ? "#14AE5C" : "#9ca3af",
                    fontSize: "12px",
                    fontFamily: "'Inter', system-ui, sans-serif",
                    fontWeight: activeSection === s.num ? 500 : 400,
                    transition: "color 0.2s",
                    borderLeft:
                      activeSection === s.num
                        ? "2px solid #14AE5C"
                        : "2px solid transparent",
                    paddingLeft: "12px",
                    lineHeight: 1.4,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'DM Mono', monospace",
                      fontSize: "10px",
                      opacity: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    {String(s.num).padStart(2, "0")}
                  </span>
                  <span>{s.title}</span>
                </a>
              ))}
            </nav>

            {/* Main content */}
            <main style={{ flex: 1, minWidth: 0, padding: "40px 0 40px 0" }}>
              <div
                style={{
                  borderLeft: "1px solid #e2e0da",
                  paddingLeft: "clamp(16px, 4vw, 48px)",
                  marginLeft: "0",
                }}
                className="terms-content"
              >
                {/* Section component inline */}
                {[
                  {
                    num: 1,
                    title: t.sec1Title[lang],
                    content: <p style={bodyStyle}>{t.sec1Text[lang]}</p>,
                  },
                  {
                    num: 2,
                    title: t.sec2Title[lang],
                    content: (
                      <>
                        <p style={bodyStyle}>{t.sec2Text[lang]}</p>
                        <ul style={listStyle} className="terms-list">
                          <li style={listItemStyle}>{t.sec2Item1[lang]}</li>
                          <li style={listItemStyle}>{t.sec2Item2[lang]}</li>
                          <li style={listItemStyle}>{t.sec2Item3[lang]}</li>
                        </ul>
                        <div style={warningStyle}>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            style={{ flexShrink: 0, marginTop: "1px" }}
                          >
                            <path
                              d="M8 1.5L14.5 13H1.5L8 1.5Z"
                              stroke="#d97706"
                              strokeWidth="1.3"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M8 6v3.5M8 11v.5"
                              stroke="#d97706"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span>{t.sec2Warning[lang]}</span>
                        </div>
                      </>
                    ),
                  },
                  {
                    num: 3,
                    title: t.sec3Title[lang],
                    content: (
                      <>
                        <p style={bodyStyle}>{t.sec3Text[lang]}</p>
                        <ul style={listStyle} className="terms-list">
                          <li style={listItemStyle}>{t.sec3Item1[lang]}</li>
                          <li style={listItemStyle}>{t.sec3Item2[lang]}</li>
                          <li style={listItemStyle}>{t.sec3Item3[lang]}</li>
                        </ul>
                      </>
                    ),
                  },
                  {
                    num: 4,
                    title: t.sec4Title[lang],
                    content: (
                      <>
                        <p style={bodyStyle}>{t.sec4Text[lang]}</p>
                        <ul style={listStyle} className="terms-list">
                          <li style={listItemStyle}>{t.sec4Item1[lang]}</li>
                          <li style={listItemStyle}>{t.sec4Item2[lang]}</li>
                          <li style={listItemStyle}>{t.sec4Item3[lang]}</li>
                          <li style={listItemStyle}>{t.sec4Item4[lang]}</li>
                          <li style={listItemStyle}>{t.sec4Item5[lang]}</li>
                        </ul>
                      </>
                    ),
                  },
                  {
                    num: 5,
                    title: t.sec5Title[lang],
                    content: (
                      <ul style={listStyle} className="terms-list">
                        <li style={listItemStyle}>{t.sec5Item1[lang]}</li>
                        <li style={listItemStyle}>{t.sec5Item2[lang]}</li>
                        <li style={listItemStyle}>{t.sec5Item3[lang]}</li>
                        <li style={listItemStyle}>{t.sec5Item4[lang]}</li>
                        <li style={listItemStyle}>{t.sec5Item5[lang]}</li>
                      </ul>
                    ),
                  },
                  {
                    num: 6,
                    title: t.sec6Title[lang],
                    content: (
                      <ul style={listStyle} className="terms-list">
                        <li style={listItemStyle}>{t.sec6Item1[lang]}</li>
                        <li style={listItemStyle}>{t.sec6Item2[lang]}</li>
                        <li style={listItemStyle}>{t.sec6Item3[lang]}</li>
                        <li style={listItemStyle}>{t.sec6Item4[lang]}</li>
                        <li style={listItemStyle}>
                          {t.sec6Item5[lang]}
                          <ul
                            style={{
                              ...listStyle,
                              marginTop: "8px",
                              marginBottom: 0,
                            }}
                          >
                            <li style={listItemStyle}>
                              {t.sec6SubItem1[lang]}
                            </li>
                            <li style={listItemStyle}>
                              {t.sec6SubItem2[lang]}
                            </li>
                            <li style={listItemStyle}>
                              {t.sec6SubItem3[lang]}
                            </li>
                          </ul>
                        </li>
                        <li style={listItemStyle}>{t.sec6Item6[lang]}</li>
                      </ul>
                    ),
                  },
                  {
                    num: 7,
                    title: t.sec7Title[lang],
                    content: (
                      <>
                        <p style={bodyStyle}>{t.sec7Text[lang]}</p>
                        <ul style={listStyle} className="terms-list">
                          <li style={listItemStyle}>{t.sec7Item1[lang]}</li>
                          <li style={listItemStyle}>{t.sec7Item2[lang]}</li>
                          <li style={listItemStyle}>{t.sec7Item3[lang]}</li>
                        </ul>
                      </>
                    ),
                  },
                  {
                    num: 8,
                    title: t.sec8Title[lang],
                    content: (
                      <ul style={listStyle} className="terms-list">
                        <li style={listItemStyle}>{t.sec8Item1[lang]}</li>
                        <li style={listItemStyle}>{t.sec8Item2[lang]}</li>
                        <li style={listItemStyle}>{t.sec8Item3[lang]}</li>
                      </ul>
                    ),
                  },
                  {
                    num: 9,
                    title: t.sec9Title[lang],
                    content: <p style={bodyStyle}>{t.sec9Text[lang]}</p>,
                  },
                  {
                    num: 10,
                    title: t.sec10Title[lang],
                    content: (
                      <ul style={listStyle} className="terms-list">
                        <li style={listItemStyle}>{t.sec10Item1[lang]}</li>
                        <li style={listItemStyle}>{t.sec10Item2[lang]}</li>
                        <li style={listItemStyle}>{t.sec10Item3[lang]}</li>
                        <li style={listItemStyle}>{t.sec10Item4[lang]}</li>
                      </ul>
                    ),
                  },
                  {
                    num: 11,
                    title: t.sec11Title[lang],
                    content: <p style={bodyStyle}>{t.sec11Text[lang]}</p>,
                  },
                  {
                    num: 12,
                    title: t.sec12Title[lang],
                    content: <p style={bodyStyle}>{t.sec12Text[lang]}</p>,
                  },
                ].map((section) => (
                  <section
                    key={section.num}
                    id={`section-${section.num}`}
                    data-section={section.num}
                    style={{
                      marginBottom: "0",
                      paddingTop: "36px",
                      paddingBottom: "36px",
                      borderBottom: "1px solid #e2e0da",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: "16px",
                        marginBottom: "16px",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "'DM Mono', monospace",
                          fontSize: "11px",
                          color: "#14AE5C",
                          fontWeight: 400,
                          letterSpacing: "0.06em",
                          flexShrink: 0,
                        }}
                      >
                        {String(section.num).padStart(2, "0")}
                      </span>
                      <h2
                        style={{
                          fontFamily: "'Fraunces', Georgia, serif",
                          fontSize: "clamp(1.1rem, 2.5vw, 1.35rem)",
                          fontWeight: 400,
                          color: "#0f1117",
                          margin: 0,
                          letterSpacing: "-0.01em",
                          lineHeight: 1.25,
                        }}
                      >
                        {section.title}
                      </h2>
                    </div>
                    {section.content}
                  </section>
                ))}

                {/* Accept / Decline */}
                {fromRegister && (
                  <div
                    style={{
                      paddingTop: "40px",
                      paddingBottom: "48px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        padding: "16px 20px",
                        backgroundColor: "rgba(20,174,92,0.06)",
                        border: "1px solid rgba(20,174,92,0.2)",
                        borderRadius: "8px",
                        fontSize: "13px",
                        color: "#4a5568",
                        lineHeight: 1.6,
                        marginBottom: "8px",
                      }}
                    >
                      {lang === "en"
                        ? 'By clicking "Accept" you confirm that you have read and agree to all terms above.'
                        : '"လက်ခံရန်" ကိုနှိပ်ခြင်းဖြင့် အထက်ပါ စည်းကမ်းချက်အားလုံးကို ဖတ်ရှုပြီး သဘောတူကြောင်း အတည်ပြုသည်။'}
                    </div>
                    <div
                      style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
                    >
                      <button
                        type="button"
                        onClick={handleDecline}
                        style={{
                          flex: "1 1 140px",
                          minWidth: "140px",
                          padding: "14px 24px",
                          border: "1.5px solid #d1cec6",
                          borderRadius: "6px",
                          backgroundColor: "transparent",
                          color: "#4a5568",
                          fontFamily: "'Inter', system-ui, sans-serif",
                          fontWeight: 500,
                          fontSize: "14px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                          letterSpacing: "0.01em",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#0f1117";
                          e.currentTarget.style.color = "#0f1117";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#d1cec6";
                          e.currentTarget.style.color = "#4a5568";
                        }}
                      >
                        {t.decline[lang]}
                      </button>

                      <button
                        type="button"
                        onClick={handleAccept}
                        style={{
                          flex: "1 1 140px",
                          minWidth: "140px",
                          padding: "14px 24px",
                          border: "1.5px solid #14AE5C",
                          borderRadius: "6px",
                          backgroundColor: "#14AE5C",
                          color: "#ffffff",
                          fontFamily: "'Inter', system-ui, sans-serif",
                          fontWeight: 600,
                          fontSize: "14px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                          letterSpacing: "0.01em",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#0f9e50";
                          e.currentTarget.style.borderColor = "#0f9e50";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#14AE5C";
                          e.currentTarget.style.borderColor = "#14AE5C";
                        }}
                      >
                        {t.accept[lang]}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Responsive TOC style */}
      <style>{`
        @media (min-width: 900px) {
          .toc-sidebar {
            display: block !important;
          }
          .terms-content {
            margin-left: 40px;
          }
        }
        @media (max-width: 899px) {
          .toc-sidebar {
            display: none !important;
          }
        }
        .terms-list li::before {
          content: '';
          position: absolute;
          left: 0;
          top: 9px;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #14AE5C;
        }
      `}</style>
    </div>
  );
}

const bodyStyle = {
  fontSize: "clamp(13.5px, 1.5vw, 15px)",
  color: "#374151",
  lineHeight: 1.75,
  margin: 0,
  fontWeight: 400,
};

const listStyle = {
  paddingLeft: "0",
  margin: "0",
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
};

const listItemStyle = {
  fontSize: "clamp(13.5px, 1.5vw, 15px)",
  color: "#374151",
  lineHeight: 1.7,
  paddingLeft: "18px",
  position: "relative",
  fontWeight: 400,
};

const warningStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: "10px",
  padding: "14px 16px",
  backgroundColor: "#fffbeb",
  border: "1px solid #fde68a",
  borderRadius: "6px",
  marginTop: "16px",
  fontSize: "clamp(13px, 1.4vw, 14px)",
  color: "#92400e",
  lineHeight: 1.65,
  fontWeight: 400,
};
