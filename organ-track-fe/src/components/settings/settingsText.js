// Text for the settings page (/settings). Codes: en / mm.

export const stText = {
  title: { en: "Settings", mm: "ဆက်တင်များ" },
  subtitle: { en: "Your profile, language and account.", mm: "သင့်ကိုယ်ရေးအချက်အလက်၊ ဘာသာစကားနှင့် အကောင့်။" },

  profileTitle: { en: "Profile", mm: "ကိုယ်ရေးအချက်အလက်" },
  editProfile: { en: "Edit profile", mm: "ပြင်ဆင်ရန်" },
  googleConnected: { en: "Connected with Google", mm: "Google နှင့် ချိတ်ဆက်ထားသည်" },
  gender: {
    male: { en: "Male", mm: "ကျား" },
    female: { en: "Female", mm: "မ" },
  },
  genderNote: {
    en: "Your gender decides whether you see the prostate or the uterus.",
    mm: "သင့်လိင်ပေါ်မူတည်၍ ဆီးကျိတ် သို့မဟုတ် သားအိမ်ကို ပြသပါသည်။",
  },

  languageTitle: { en: "Language", mm: "ဘာသာစကား" },
  languageHint: {
    en: "Used for menus, questions and messages. AI advice is written in English; on each result you can switch it to Burmese.",
    mm: "မီနူး၊ မေးခွန်းများနှင့် စာသားများအတွက် အသုံးပြုပါသည်။ AI အကြံပြုချက်များကို အင်္ဂလိပ်ဘာသာဖြင့် ရေးသားထားပြီး ရလဒ်တစ်ခုချင်းစီတွင် မြန်မာဘာသာသို့ ပြောင်း၍ ဖတ်နိုင်ပါသည်။",
  },
  saving: { en: "Saving…", mm: "သိမ်းနေသည်…" },
  saved: { en: "Saved", mm: "သိမ်းပြီးပါပြီ" },
  saveFailed: {
    en: "The language could not be saved. Please try again.",
    mm: "ဘာသာစကားကို သိမ်း၍ မရပါ။ ထပ်မံ ကြိုးစားပါ။",
  },

  aboutTitle: { en: "About", mm: "အကြောင်း" },
  terms: { en: "Terms of Service", mm: "ဝန်ဆောင်မှု စည်းမျဉ်းများ" },
  termsHint: { en: "How OrganTrack may be used", mm: "OrganTrack ကို အသုံးပြုပုံ စည်းမျဉ်းများ" },
  disclaimer: {
    en: "OrganTrack is a wellness guide. It does not diagnose illness or replace a doctor. If you feel very unwell, contact a doctor or emergency services.",
    mm: "OrganTrack သည် ကျန်းမာရေး လမ်းညွှန်တစ်ခုသာ ဖြစ်ပါသည်။ ရောဂါကို အတည်မပြုနိုင်သလို ဆရာဝန်၏ နေရာကိုလည်း အစားမထိုးနိုင်ပါ။ အလွန်နေမကောင်းပါက ဆရာဝန် သို့မဟုတ် အရေးပေါ်ဌာနကို ဆက်သွယ်ပါ။",
  },

  accountTitle: { en: "Account", mm: "အကောင့်" },
  logout: { en: "Log out", mm: "အကောင့်မှ ထွက်ရန်" },
  logoutHint: { en: "Sign out on this device", mm: "ဤစက်ပေါ်တွင် အကောင့်မှ ထွက်ရန်" },
  logoutTitle: { en: "Log out of OrganTrack?", mm: "OrganTrack မှ ထွက်မလား။" },
  logoutText: {
    en: "You will need your email and password to log in again. Unfinished questionnaires stay saved on this device.",
    mm: "ပြန်ဝင်ရန် သင့်အီးမေးလ်နှင့် စကားဝှက် လိုအပ်ပါမည်။ မပြီးသေးသော မေးခွန်းလွှာများကို ဤစက်ပေါ်တွင် ဆက်လက် သိမ်းထားပါမည်။",
  },
  logoutFailed: {
    en: "Logging out did not work. Please check your connection and try again.",
    mm: "အကောင့်မှ ထွက်၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  cancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },
};

// Each language is always shown in its own script, so anyone can find theirs.
export const LANGUAGES = [
  { value: "Eng", label: "English", sub: { en: "English", mm: "အင်္ဂလိပ်" } },
  { value: "Bur", label: "မြန်မာ", sub: { en: "Burmese", mm: "မြန်မာ" } },
];
