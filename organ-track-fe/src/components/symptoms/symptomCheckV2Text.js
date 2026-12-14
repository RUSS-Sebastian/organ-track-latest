// Bilingual EN / MM UI copy for Symptom Check v2 (/track, /track/new, /track/check/:checkId).
import { formatNumber } from "../landing/content.js";
import { formatShortDate } from "../home/homeText.js";

const fill = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, k) => values?.[k] ?? "");

export function v2Tr(entry, lang, values) {
  const text = entry?.[lang] ?? entry?.en ?? "";
  return values ? fill(text, values) : text;
}

export const v2Text = {
  // Hub (/track)
  hubTitle: { en: "Symptom Check", mm: "နေမကောင်းဖြစ်လျှင် စစ်ဆေးရန်" },
  hubSubtitle: {
    en: "Not feeling well today? Answer a few quick tap questions to see how urgent it is and what to do next.",
    mm: "ယနေ့ နေမကောင်းသလို ခံစားရပါသလား။ လွယ်ကူမြန်ဆန်သော မေးခွန်းအနည်းငယ်ကို နှိပ်ဖြေပြီး မည်မျှအရေးကြီးကြောင်းနှင့် နောက်ထပ်ဘာလုပ်သင့်ကြောင်း ကြည့်ပါ။",
  },
  startCardTitle: { en: "Not feeling well right now?", mm: "ယခု နေမကောင်းသလို ခံစားရပါသလား။" },
  startCta: { en: "Start a symptom check", mm: "လက္ခဏာ စစ်ဆေးမှု စတင်မည်" },
  startCtaHint: {
    en: "Takes about 1 minute · No typing needed",
    mm: "၁ မိနစ်ခန့်သာ ကြာသည် · စာရိုက်ရန် မလိုပါ",
  },
  clinicShortcut: { en: "Show at Clinic", mm: "ဆေးခန်းတွင် ပြသရန်" },

  // Emergency quick banner
  emergencyBannerTitle: {
    en: "Emergency? Get help right away",
    mm: "အရေးပေါ် လက္ခဏာလား။ ချက်ချင်း အကူအညီ ယူပါ",
  },
  emergencyBannerBody: {
    en: "Call 192 or your local ပရဟိတ charity ambulance, or go to the nearest emergency hospital now. Do not drive yourself, and ask someone near you to help.",
    mm: "၁၉၂ သို့မဟုတ် နီးစပ်ရာ ပရဟိတ လူနာတင်ယာဉ် ခေါ်ပါ၊ ဒါမှမဟုတ် အနီးဆုံး ဆေးရုံ အရေးပေါ်ဌာနသို့ ချက်ချင်း သွားပါ။ ကိုယ်တိုင် ကား/ဆိုင်ကယ် မမောင်းပါနှင့် — အနီးနားမှ မိသားစုဝင်တစ်ဦးဦးကို အကူအညီ တောင်းပါ။",
  },
  emergencySignsShort: {
    en: "Chest pain, hard breathing, fainting, one-sided weakness, heavy bleeding, or high fever with confusion.",
    mm: "ရင်ဘတ်အောင့်၊ အသက်ရှူမဝ၊ သတိလစ်၊ ကိုယ်တစ်ခြမ်း အားနည်း၊ သွေးအလွန်ဆင်း သို့မဟုတ် အဖျားကြီး၍ စိတ်ရှုပ်ထွေးခြင်း။",
  },

  // Hub How it works
  howTitle: { en: "How this works", mm: "မည်သို့ အလုပ်လုပ်သနည်း" },
  howSteps: [
    {
      title: { en: "1. Pick where it feels off", mm: "၁။ ခံစားရသည့် နေရာကို ရွေးပါ" },
      text: {
        en: "Tap 1 or 2 body areas and the main symptom you noticed.",
        mm: "ခန္ဓာကိုယ် အစိတ်အပိုင်း ၁–၂ ခုနှင့် အဓိက ခံစားရသည့် လက္ခဏာကို နှိပ်ရွေးပါ။",
      },
    },
    {
      title: { en: "2. Quick safety checks", mm: "၂။ အရေးကြီး လက္ခဏာ စစ်ဆေးပါ" },
      text: {
        en: "Tap any warning signs you notice. Serious signs skip straight to help.",
        mm: "သတိပေး လက္ခဏာများ ရှိ/မရှိ နှိပ်ဖြေပါ။ အရေးကြီးလျှင် ချက်ချင်း အကြံပြုပေးပါမည်။",
      },
    },
    {
      title: { en: "3. Instant clear step + tips", mm: "၃။ ချက်ချင်း လုပ်ဆောင်ရန် ရလဒ်" },
      text: {
        en: "See right away when to visit a clinic, plus tailored doctor notes.",
        mm: "ဆေးခန်းပြသင့်သည့် အချိန်နှင့် ဆရာဝန်ကို ပြောပြရန် အချက်များကို ချက်ချင်း ပြပေးပါမည်။",
      },
    },
  ],

  // Hub History
  historyTitle: { en: "Your symptom checks", mm: "သင့် လက္ခဏာ စစ်ဆေးမှု မှတ်တမ်း" },
  historySubtitle: {
    en: "Newest first. Tap any check to read it again or mark that you saw a doctor.",
    mm: "အသစ်ဆုံးကို အပေါ်ဆုံးတွင် ပြထားသည်။ ပြန်ကြည့်ရန် သို့မဟုတ် ဆရာဝန်နှင့် ပြပြီးကြောင်း မှတ်သားရန် နှိပ်ပါ။",
  },
  historyEmptyTitle: { en: "No symptom checks yet", mm: "စစ်ဆေးမှု မှတ်တမ်း မရှိသေးပါ" },
  historyEmptyBody: {
    en: "When you feel unwell and complete a check, your result and follow-up reminders appear here.",
    mm: "နေမကောင်း၍ စစ်ဆေးမှု ပြုလုပ်ပြီးတိုင်း ရလဒ်နှင့် နောက်ဆက်တွဲ သတိပေးချက်များကို ဤနေရာတွင် သိမ်းပေးပါမည်။",
  },
  historyLoadError: {
    en: "Could not load your symptom checks right now.",
    mm: "လက္ခဏာ စစ်ဆေးမှု မှတ်တမ်းကို ဖွင့်၍ မရပါ။",
  },
  openCheck: { en: "Open", mm: "ဖွင့်ကြည့်ရန်" },
  checkAgain: { en: "Check again", mm: "ထပ်စစ်ဆေးရန်" },
  sawDoctorBtn: { en: "I saw a doctor", mm: "ဆရာဝန်နှင့် ပြပြီးပြီ" },
  sawDoctorSaving: { en: "Saving…", mm: "သိမ်းဆည်းနေသည်…" },
  sawDoctorError: {
    en: "Could not save right now. Please check your connection and try again.",
    mm: "ယခုအချိန်တွင် သိမ်းဆည်း၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံကြိုးစားပါ။",
  },
  statusActive: { en: "Following", mm: "စောင့်ကြည့်နေဆဲ" },
  statusResolved: { en: "Saw a doctor", mm: "ဆရာဝန်နှင့် ပြပြီး" },
  privateCheckLabel: {
    en: "Private check — tap to show",
    mm: "ကိုယ်ရေးကိုယ်တာ စစ်ဆေးမှု — ကြည့်ရန် နှိပ်ပါ",
  },
  privateAnswerLabel: {
    en: "Private detail hidden — tap to show",
    mm: "ကိုယ်ရေးကိုယ်တာ အချက် ဖုံးထားသည် — ကြည့်ရန် နှိပ်ပါ",
  },

  // Older v1 archive
  archiveTitle: {
    en: "Older past reports (previous version)",
    mm: "ယခင် ဗားရှင်းဟောင်း မှတ်တမ်းများ",
  },
  archiveHint: {
    en: "Saved from the earlier organ-by-organ symptom checker (read-only archive).",
    mm: "ယခင် ကိုယ်အင်္ဂါအလိုက် စစ်ဆေးခဲ့သော မှတ်တမ်းဟောင်းများ (ဖတ်ရှုရန်သာ)။",
  },
  archiveEmpty: {
    en: "No older version reports saved.",
    mm: "ဗားရှင်းဟောင်း မှတ်တမ်း မရှိပါ။",
  },

  // Urgency tiers (ordered by severity)
  tiers: {
    emergency_now: {
      badge: { en: "Emergency now", mm: "ချက်ချင်း အရေးပေါ်" },
      headline: {
        en: "Get emergency medical care right now",
        mm: "အရေးပေါ် ဆေးကုသမှု ချက်ချင်း ခံယူပါ",
      },
      body: {
        en: "Call 192 or your local ပရဟိတ charity ambulance, or go to the nearest hospital emergency room now. Do not drive yourself — ask someone near you to help.",
        mm: "၁၉၂ သို့မဟုတ် နီးစပ်ရာ ပရဟိတ လူနာတင်ယာဉ် ခေါ်ပါ၊ ဒါမှမဟုတ် အနီးဆုံး ဆေးရုံ အရေးပေါ်ဌာနသို့ ချက်ချင်း သွားပါ။ ကိုယ်တိုင် ကား/ဆိုင်ကယ် မမောင်းပါနှင့် — အနီးနားမှ တစ်ဦးဦးကို ချက်ချင်း အကူအညီ တောင်းပါ။",
      },
    },
    urgent_today: {
      badge: { en: "See a doctor today", mm: "ယနေ့ ဆရာဝန်နှင့် ပြပါ" },
      headline: {
        en: "See a doctor, clinic, or hospital today",
        mm: "ဒီနေ့ပဲ ဆရာဝန်၊ ဆေးခန်း သို့မဟုတ် ဆေးရုံသို့ သွားပြပါ",
      },
      body: {
        en: "Do not wait several days for this to pass. Visit a clinic today, or go to emergency sooner if anything gets worse.",
        mm: "ရက်အတန်ကြာ စောင့်မနေပါနှင့်။ ယနေ့ပင် ဆေးခန်းပြပါ — ပိုဆိုးလာပါက အရေးပေါ်ဌာနသို့ ချက်ချင်း သွားပါ။",
      },
    },
    within_2_days: {
      badge: { en: "Within 2 days", mm: "၂ ရက်အတွင်း ပြပါ" },
      headline: {
        en: "See a doctor within 2 days",
        mm: "၂ ရက်အတွင်း ဆရာဝန်နှင့် ပြသပါ",
      },
      body: {
        en: "Arrange a clinic visit within 2 days so a doctor can examine you and run any needed tests.",
        mm: "လိုအပ်သော စစ်ဆေးမှုများ ပြုလုပ်နိုင်ရန် ၂ ရက်အတွင်း ဆရာဝန်နှင့် တွေ့ဆုံပြသပါ။",
      },
    },
    within_2_weeks: {
      badge: { en: "Within 2 weeks", mm: "၂ ပတ်အတွင်း ပြပါ" },
      headline: {
        en: "Arrange a clinic check within 2 weeks",
        mm: "၂ ပတ်အတွင်း ဆေးခန်းပြ၍ စစ်ဆေးပါ",
      },
      body: {
        en: "Because this has lasted a while or needs routine tests, book a clinic visit within the next 2 weeks.",
        mm: "ရက်ကြာနေပြီဖြစ်၍ သို့မဟုတ် စစ်ဆေးရန် လိုအပ်၍ လာမည့် ၂ ပတ်အတွင်း ဆေးခန်းပြသပါ။",
      },
    },
    see_soon: {
      badge: { en: "Book a visit soon", mm: "မကြာမီ ရက်ချိန်းယူပါ" },
      headline: {
        en: "See a doctor or health worker soon",
        mm: "မကြာမီ ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းနှင့် ပြပါ",
      },
      body: {
        en: "Book a convenient visit soon if symptoms continue, or sooner if new warning signs appear.",
        mm: "လက္ခဏာများ ဆက်ရှိနေပါက မကြာမီ ဆရာဝန်နှင့် ပြသပါ။ သတိပေး လက္ခဏာအသစ် ပေါ်လာလျှင် စောစောသွားပြပါ။",
      },
    },
    watch: {
      badge: { en: "Monitor closely", mm: "သတိထား စောင့်ကြည့်ရန်" },
      headline: {
        en: "Keep watching closely at home",
        mm: "အိမ်တွင် ဂရုတစိုက် ဆက်လက် စောင့်ကြည့်ပါ",
      },
      body: {
        en: "No emergency or urgent warning signs were tapped right now. Rest and watch closely — get medical care right away if anything changes or worsens.",
        mm: "လောလောဆယ် အရေးပေါ် သတိပေး လက္ခဏာများ မတွေ့ရသေးပါ။ နားနားနေနေ စောင့်ကြည့်ပါ — ပြောင်းလဲမှုရှိလာလျှင် သို့မဟုတ် ပိုဆိုးလာလျှင် ဆေးခန်း/ဆေးရုံသို့ သွားပါ။",
      },
    },
  },

  // Wizard (/track/new)
  wizardBack: { en: "Back", mm: "နောက်သို့" },
  wizardStep1Title: { en: "Where does it feel off?", mm: "ဘယ်နေရာက နေမကောင်း ဖြစ်နေသလဲ။" },
  wizardStep1Hint: {
    en: "Choose up to {max} body areas ({count} of {max} selected).",
    mm: "အများဆုံး {max} နေရာအထိ ရွေးချယ်နိုင်ပါသည် ({max} ခုအနက် {count} ခု ရွေးပြီး)။",
  },
  wizardMaxReached: {
    en: "2 areas picked — tap one again to unselect before choosing another.",
    mm: "၂ နေရာ ရွေးပြီးပါပြီ — အခြားတစ်ခု ပြောင်းရွေးလိုပါက ရွေးထားသည်ကို ပြန်နှိပ်ဖြုတ်ပါ။",
  },
  wizardTopicTitle: {
    en: "What are you feeling?",
    mm: "ဘယ်လို လက္ခဏာ ခံစားရသလဲ။",
  },
  wizardTopicHint: {
    en: "Tap up to {max} symptoms that fit best ({count} of {max} selected).",
    mm: "သင့်ခံစားချက်နှင့် အနီးစပ်ဆုံး လက္ခဏာ {max} ခုအထိ နှိပ်ရွေးပါ ({max} ခုအနက် {count} ခု ရွေးပြီး)။",
  },
  wizardTopicMaxReached: {
    en: "2 symptoms picked — tap one again to unselect before choosing another.",
    mm: "လက္ခဏာ ၂ ခု ရွေးပြီးပါပြီ — အခြားတစ်ခု ပြောင်းရွေးလိုပါက ရွေးထားသည်ကို ပြန်နှိပ်ဖြုတ်ပါ။",
  },
  quickEmergencyBtn: {
    en: "Feeling a severe emergency right now? Tap here",
    mm: "လက်ရှိ အလွန်ပြင်းထန်သော အရေးပေါ် ခံစားနေရပါသလား။ ဤနေရာကို နှိပ်ပါ",
  },
  quickEmergencyTitle: {
    en: "Quick emergency safety check",
    mm: "အရေးပေါ် လက္ခဏာ အမြန် စစ်ဆေးမှု",
  },
  quickEmergencyHint: {
    en: "Tap any sign happening right now to jump straight to emergency instructions.",
    mm: "လက်ရှိ ဖြစ်ပေါ်နေသော လက္ခဏာကို နှိပ်လိုက်ပါက အရေးပေါ် လမ်းညွှန်သို့ ချက်ချင်း ရောက်ပါမည်။",
  },
  continueToChecks: { en: "Continue", mm: "ရှေ့ဆက်မည်" },
  wizardStep2Title: { en: "Quick safety check", mm: "အရေးကြီး လက္ခဏာများ စစ်ဆေးခြင်း" },
  card1Title: {
    en: "1. Emergency signs — any of these happening right now?",
    mm: "၁။ အရေးပေါ် လက္ခဏာများ — ယခုပင် ဖြစ်နေပါသလား။",
  },
  card1Hint: {
    en: "Tap all that apply, or choose \"None of these\" or \"Not sure\".",
    mm: "ဖြစ်နေသမျှကို ရွေးပါ၊ မရှိပါက \"မရှိပါ\" သို့မဟုတ် \"မသေချာ\" ကို နှိပ်ပါ။",
  },
  immediateAlertTitle: {
    en: "Emergency sign noticed — get help right away",
    mm: "အရေးပေါ် လက္ခဏာ တွေ့ရှိရပါသည် — ချက်ချင်း အကူအညီ ယူပါ",
  },
  immediateAlertBody: {
    en: "You do not need to finish extra questions. Tap below right now to open your emergency action steps.",
    mm: "နောက်ထပ် မေးခွန်းများ ဆက်ဖြေရန် မလိုတော့ပါ။ အရေးပေါ် လုပ်ဆောင်ရန် အဆင့်များကို ဖွင့်ရန် အောက်ပါခလုတ်ကို ချက်ချင်း နှိပ်ပါ။",
  },
  immediateAlertBtn: {
    en: "Get emergency action now",
    mm: "အရေးပေါ် လမ်းညွှန် ချက်ချင်းကြည့်မည်",
  },
  card2Title: {
    en: "2. Clinic signs — any of these apply?",
    mm: "၂။ ဆေးခန်းပြသင့်သည့် လက္ခဏာများ — ရှိပါသလား။",
  },
  card3Title: {
    en: "3. Three quick taps about how it feels",
    mm: "၃။ လက္ခဏာ အခြေအနေ မေးခွန်း ၃ ခု",
  },
  noneOfThese: { en: "None of these", mm: "မရှိပါ" },
  notSure: { en: "Not sure", mm: "မသေချာပါ" },
  durationLabel: { en: "How long has this been happening?", mm: "ဖြစ်နေသည်မှာ ဘယ်လောက် ကြာပြီလဲ။" },
  severityLabel: { en: "How strong does it feel?", mm: "ဘယ်လောက် ပြင်းထန်သလဲ။" },
  trendLabel: { en: "How is it changing?", mm: "ဘယ်လို ပြောင်းလဲနေသလဲ။" },
  submitCheck: { en: "See what to do", mm: "ဘာလုပ်သင့်လဲ ကြည့်မည်" },
  submitting: { en: "Checking safety rules…", mm: "စစ်ဆေးနေသည်…" },
  wizardLoadError: {
    en: "Could not load symptom choices. Please try again.",
    mm: "လက္ခဏာ ရွေးချယ်စရာများကို ဖွင့်၍ မရပါ။ ထပ်မံ ကြိုးစားပါ။",
  },
  wizardSubmitError: {
    en: "Could not save your symptom check. Please check your connection and tap again.",
    mm: "စစ်ဆေးမှုကို မသိမ်းနိုင်ပါ။ အင်တာနက် စစ်ဆေးပြီး ထပ်နှိပ်ပါ။",
  },
  pickAtLeastOneTopic: {
    en: "Please pick at least one symptom first.",
    mm: "ဦးစွာ လက္ခဏာ အနည်းဆုံး တစ်ခု ရွေးပါ။",
  },

  // Result (/track/check/:checkId)
  resultEyebrow: { en: "Your symptom check", mm: "သင့် လက္ခဏာ စစ်ဆေးမှု ရလဒ်" },
  backToTrack: { en: "Back to Symptom Check", mm: "လက္ခဏာ စစ်ဆေးခြင်းသို့ ပြန်သွားရန်" },
  triggeredWarningsTitle: { en: "Warning signs you tapped", mm: "သင်ရွေးချယ်ခဲ့သော သတိပေး လက္ခဏာများ" },
  whyAdjustedTitle: { en: "Why this level was chosen", mm: "ဤအဆင့် သတ်မှတ်ရခြင်း အကြောင်းရင်း" },
  safetyNoticeTitle: { en: "Important safety notes", mm: "အရေးကြီး ဘေးကင်းရေး သတိပြုချက်များ" },
  watchForTitle: { en: "Get medical help sooner if you notice", mm: "အောက်ပါတို့ ဖြစ်လာပါက ဆရာဝန်နှင့် အမြန်ဆုံး ပြသပါ" },
  aiGuidanceTitle: { en: "Helpful guidance for your visit", mm: "ဆေးခန်းပြသရန် အထောက်အကူပြု လမ်းညွှန်" },
  aiLoadingText: {
    en: "Writing personalized plain-language notes… Your safety step above is already complete.",
    mm: "နားလည်လွယ်သော အကြံပြုချက် ရေးသားနေသည်… အပေါ်ပါ အရေးပေါ်/ဆေးခန်းပြ အဆင့်သည် အတည်ဖြစ်ပြီးသား ဖြစ်ပါသည်။",
  },
  aiFailedText: {
    en: "We could not load extra AI wording right now, but your safety action step and warning signs above are ready.",
    mm: "ယခုအချိန်တွင် AI အကြံပြုစာကို မဖွင့်နိုင်သေးပါ။ သို့သော် အပေါ်တွင် ဖော်ပြထားသော လုပ်ဆောင်ရန် အဆင့်နှင့် သတိပေးချက်များမှာ အပြည့်အစုံ မှန်ကန်ပြီးသား ဖြစ်ပါသည်။",
  },
  tellDoctorTitle: { en: "What to tell your doctor or health worker", mm: "ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းကို ပြောပြရန်" },
  comfortTipsTitle: { en: "Gentle ways to stay comfortable", mm: "သက်သောင့်သက်သာ နေထိုင်နည်းများ" },
  answersToggle: { en: "What I answered", mm: "ကျွန်ုပ် ဖြေဆိုခဲ့သည်များ" },
  answersAreas: { en: "Body areas", mm: "ခန္ဓာကိုယ် နေရာ" },
  answersTopics: { en: "Symptoms", mm: "လက္ခဏာများ" },
  answersEmergency: { en: "Emergency checks", mm: "အရေးပေါ် စစ်ဆေးချက်" },
  answersUrgent: { en: "Clinic checks", mm: "ဆေးခန်း စစ်ဆေးချက်" },
  answersContext: { en: "Details", mm: "အသေးစိတ်" },
  noneLabel: { en: "None tapped", mm: "မရွေးထားပါ" },
  notDiagnosis: {
    en: "Guidance is for health awareness only — it is not a medical diagnosis.",
    mm: "ဤလမ်းညွှန်ချက်သည် ကျန်းမာရေး အသိပညာအတွက်သာ ဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။",
  },
  notFoundTitle: { en: "Symptom check not found", mm: "စစ်ဆေးမှု မှတ်တမ်း မတွေ့ပါ" },
  notFoundBody: {
    en: "It may have been deleted or belong to a different account.",
    mm: "ဖျက်လိုက်ပြီးဖြစ်နိုင်သည် သို့မဟုတ် အခြားအကောင့်မှ ဖြစ်နိုင်ပါသည်။",
  },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  deleteConfirmTitle: { en: "Delete this symptom check?", mm: "ဤစစ်ဆေးမှု မှတ်တမ်းကို ဖျက်မလား။" },
  deleteConfirmBody: {
    en: "This will remove it from your symptom check history.",
    mm: "ဤမှတ်တမ်းကို သင့်လက္ခဏာ စစ်ဆေးမှု စာရင်းမှ ဖယ်ရှားပါမည်။",
  },
  delete: { en: "Delete", mm: "ဖျက်ရန်" },
  cancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },
  loading: { en: "Loading…", mm: "ဖွင့်နေသည်…" },
  previous: { en: "Previous", mm: "ယခင်" },
  next: { en: "Next", mm: "နောက်" },
  pageOf: { en: "Page {page} of {total}", mm: "စာမျက်နှာ {page} / {total}" },
};

export function formatCheckDateTime(value, lang) {
  if (!value) return "";
  const [day, rest = ""] = String(value).split(/[ T]/);
  let label = formatShortDate(day, lang);
  if (day.slice(0, 4) !== String(new Date().getFullYear())) {
    label += ` ${formatNumber(day.slice(0, 4), lang)}`;
  }
  const hhmm = rest.slice(0, 5);
  return hhmm ? `${label}, ${formatNumber(hhmm, lang)}` : label;
}
