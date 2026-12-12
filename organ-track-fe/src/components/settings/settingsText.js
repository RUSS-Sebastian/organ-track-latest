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

  // Drafted Burmese below needs native check
  dayResetTitle: { en: "Day reset time (night shift)", mm: "နေ့သစ်ပြောင်းချိန် (ညဆိုင်း)" },
  dayResetHint: {
    en: "Choose when your new check-in day starts. Helpful if you work night shifts and check in after midnight.",
    mm: "သင့်နေ့စဉ် စစ်ဆေးမှု နေ့သစ် စတင်မည့်အချိန်ကို ရွေးပါ။ ညဆိုင်းအလုပ်လုပ်၍ သန်းခေါင်ကျော်မှ ဖြေသူများအတွက် အသုံးဝင်ပါသည်။",
  },
  dayResetSaved: {
    en: "Check-in day now resets at {time} on this device.",
    mm: "ဤစက်ပေါ်တွင် နေ့စဉ် စစ်ဆေးမှု နေ့သစ်ကို {time} တွင် ပြောင်းလဲပါမည်။",
  },

  // Text size & daily reminder (drafted Burmese needs native check)
  textSizeTitle: { en: "Text size", mm: "စာလုံးအရွယ်အစား" },
  textSizeHint: {
    en: "Make text larger across the app for easier reading.",
    mm: "ပိုမိုဖတ်ရှုရလွယ်ကူစေရန် အက်ပ်တစ်ခုလုံးတွင် စာလုံးအရွယ်အစားကို ကြီးနိုင်ပါသည်။",
  },
  textSizeNormal: { en: "Normal", mm: "ပုံမှန်" },
  textSizeLarge: { en: "Large text", mm: "စာလုံးကြီး" },
  textSizeSaved: {
    en: "Text size set to {size} on this device.",
    mm: "ဤစက်ပေါ်တွင် စာလုံးအရွယ်အစားကို {size} အဖြစ် သတ်မှတ်ပြီးပါပြီ။",
  },

  reminderTitle: { en: "Daily check-in reminder", mm: "နေ့စဉ် စစ်ဆေးမှု သတိပေးချက်" },
  reminderHint: {
    en: "Get a gentle reminder on Home when your check-in is still due after your chosen time.",
    mm: "သင်ရွေးချယ်ထားသော အချိန်နောက်ပိုင်း နေ့စဉ် စစ်ဆေးမှု မဖြေရသေးပါက ပင်မစာမျက်နှာတွင် ညင်သာသော သတိပေးချက် ပြသပေးပါမည်။",
  },
  reminderToggleOn: { en: "Reminder on", mm: "သတိပေးချက် ဖွင့်ထားသည်" },
  reminderToggleOff: { en: "Reminder off", mm: "သတိပေးချက် ပိတ်ထားသည်" },
  reminderTimeLabel: { en: "Remind me after", mm: "သတိပေးမည့် အချိန်" },
  reminderHomeNote: {
    en: "Even if browser notifications are off or blocked, an in-app reminder banner appears on Home whenever your check-in is due.",
    mm: "ဘရောက်ဇာ အသိပေးချက် ပိတ်ထားလျှင်ပင် နေ့စဉ် စစ်ဆေးမှု ဖြေရန် ကျန်ရှိနေပါက ပင်မစာမျက်နှာတွင် သတိပေးစာတန်း အမြဲပြသပေးပါမည်။",
  },
  reminderNotifEnable: { en: "Allow & test browser notification", mm: "ဘရောက်ဇာ အသိပေးချက် ခွင့်ပြု၍ စမ်းသပ်ရန်" },
  reminderNotifTest: { en: "Send test browser notification", mm: "စမ်းသပ် အသိပေးချက် ပို့ရန်" },
  reminderNotifSent: {
    en: "Test notification sent. Browser notifications are allowed.",
    mm: "စမ်းသပ် အသိပေးချက် ပို့ပြီးပါပြီ။ ဘရောက်ဇာ အသိပေးချက်ကို ခွင့်ပြုထားပါသည်။",
  },
  reminderNotifDenied: {
    en: "Browser notifications are blocked in your browser settings. The in-app reminder banner on Home will still show.",
    mm: "သင့်ဘရောက်ဇာ ဆက်တင်တွင် အသိပေးချက်ကို ပိတ်ထားပါသည်။ ပင်မစာမျက်နှာရှိ သတိပေးစာတန်းကို ဆက်လက် ပြသပေးပါမည်။",
  },
  reminderNotifUnsupported: {
    en: "Browser notifications are unavailable here, so only the in-app reminder banner on Home will show.",
    mm: "ဤနေရာတွင် ဘရောက်ဇာ အသိပေးချက် မရနိုင်သောကြောင့် ပင်မစာမျက်နှာရှိ သတိပေးစာတန်းကိုသာ ပြသပေးပါမည်။",
  },
  reminderTestTitle: { en: "OrganTrack reminder", mm: "OrganTrack သတိပေးချက်" },
  reminderTestBody: {
    en: "Your daily check-in reminder is ready.",
    mm: "သင့်နေ့စဉ် စစ်ဆေးမှု သတိပေးချက် အသင့်ဖြစ်ပါပြီ။",
  },

  healthTitle: { en: "Health profile", mm: "ကျန်းမာရေး မှတ်တမ်း" },
  healthHint: {
    en: "Illnesses, medicines, operations and readings. Only you can see it.",
    mm: "ရောဂါများ၊ ဆေးများ၊ ခွဲစိတ်မှုများနှင့် တိုင်းတာချက်များ။ သင်တစ်ဦးတည်းသာ မြင်ရပါသည်။",
  },
  healthSteps: { en: "{n} of {total} steps filled in", mm: "အဆင့် {total} ဆင့်တွင် {n} ဆင့် ဖြည့်ပြီး" },
  healthEdit: { en: "Edit", mm: "ပြင်ရန်" },
  healthStart: { en: "Fill in", mm: "ဖြည့်ရန်" },
  healthClear: { en: "Clear all health information", mm: "ကျန်းမာရေး အချက်အလက် အားလုံး ဖျက်ရန်" },
  healthClearHint: {
    en: "Deletes your health profile. Your daily reports stay.",
    mm: "ကျန်းမာရေး မှတ်တမ်းကို ဖျက်ပါမည်။ နေ့စဉ် အစီရင်ခံစာများ ကျန်ရှိပါမည်။",
  },
  healthClearTitle: { en: "Clear all health information?", mm: "ကျန်းမာရေး အချက်အလက် အားလုံးကို ဖျက်မလား။" },
  healthClearText: {
    en: "All your health profile answers will be deleted, and the copies kept with your past reports are removed too. Your past check-in answers and reports stay. This cannot be undone.",
    mm: "သင့်ကျန်းမာရေး မှတ်တမ်းရှိ အဖြေအားလုံးကို ဖျက်ပါမည်။ ယခင် အစီရင်ခံစာများနှင့်အတူ သိမ်းထားသော မိတ္တူများကိုလည်း ဖယ်ရှားပါမည်။ သင့်ယခင် စစ်ဆေးမှု အဖြေများနှင့် အစီရင်ခံစာများ ကျန်ရှိပါမည်။ ပြန်ယူ၍ မရပါ။",
  },
  healthClearYes: { en: "Yes, clear all", mm: "ဟုတ်ကဲ့၊ အားလုံး ဖျက်မည်" },
  healthCleared: { en: "Your health information was cleared.", mm: "သင့်ကျန်းမာရေး အချက်အလက်များကို ဖျက်ပြီးပါပြီ။" },
  healthClearFailed: {
    en: "Clearing did not work. Please check your connection and try again.",
    mm: "ဖျက်၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },

  aboutTitle: { en: "About", mm: "အကြောင်း" },
  // Drafted Burmese below needs native check
  clinicTitle: { en: "Doctor visit", mm: "ဆေးခန်းပြသရန်" },
  clinicSummary: { en: "Show at clinic", mm: "ဆေးခန်းတွင် ပြသရန်" },
  clinicSummaryHint: {
    en: "30-day summary for your doctor",
    mm: "ဆရာဝန်အား ပြသရန် ရက် ၃၀ အကျဉ်းချုပ်",
  },
  terms: { en: "Terms of Service", mm: "ဝန်ဆောင်မှု စည်းမျဉ်းများ" },
  termsHint: { en: "How OrganTrack may be used", mm: "OrganTrack ကို အသုံးပြုပုံ စည်းမျဉ်းများ" },
  disclaimer: {
    en: "OrganTrack is a wellness guide. It does not diagnose illness or replace a doctor. If you feel very unwell, contact a doctor or emergency services.",
    mm: "OrganTrack သည် ကျန်းမာရေး လမ်းညွှန်တစ်ခုသာ ဖြစ်ပါသည်။ ရောဂါကို အတည်မပြုနိုင်သလို ဆရာဝန်၏ နေရာကိုလည်း အစားမထိုးနိုင်ပါ။ အလွန်နေမကောင်းပါက ဆရာဝန် သို့မဟုတ် အရေးပေါ်ဌာနကို ဆက်သွယ်ပါ။",
  },

  accountTitle: { en: "Account", mm: "အကောင့်" },
  privacyMaskTitle: { en: "Privacy shield by default", mm: "ကိုယ်ရေးကိုယ်တာ ဖုံးကွယ်မှု (မူလ)" },
  privacyMaskHint: {
    en: "Automatically hide sensitive details (smoking, betel, alcohol, mood, and private signs) from nearby eyes when you open the app. Syncs across your devices.",
    mm: "အက်ပ်ဖွင့်ချိန်တိုင်း အရေးကြီးသော အချက်အလက်များ (ဆေးလိပ်၊ ကွမ်း၊ အရက်၊ စိတ်ခံစားချက်နှင့် ကိုယ်ရေးကိုယ်တာ လက္ခဏာများ) ကို ဘေးလူ မမြင်စေရန် အလိုအလျောက် ဖုံးထားပါမည်။ သင့်စက်အားလုံးတွင် တူညီစွာ သိမ်းဆည်းပေးပါမည်။",
  },
  privacyMaskOn: { en: "Privacy shield on by default", mm: "မူလအားဖြင့် ဖွင့်ထားမည်" },
  privacyMaskOff: { en: "Privacy shield off by default", mm: "မူလအားဖြင့် ပိတ်ထားမည်" },
  privacyMaskNote: {
    en: "You can still turn Privacy shield on or off anytime on Home. This hides details from nearby eyes; it is not a password lock.",
    mm: "ပင်မစာမျက်နှာတွင် အချိန်မရွေး အဖွင့်/အပိတ် ပြောင်းနိုင်ပါသည်။ ဤသည်မှာ ဘေးလူ မမြင်စေရန်သာ ဖြစ်ပြီး စကားဝှက်လော့ခ် မဟုတ်ပါ။",
  },
  privacyMaskSaveFailed: {
    en: "Could not save your privacy shield preference. Please try again.",
    mm: "ကိုယ်ရေးကိုယ်တာ ဖုံးကွယ်မှု ဆက်တင်ကို သိမ်း၍ မရပါ။ ထပ်မံ ကြိုးစားပါ။",
  },

  exportBtn: { en: "Download my data (JSON)", mm: "ကျွန်ုပ်၏ အချက်အလက်များ ဒေါင်းလုဒ်လုပ်ရန် (JSON)" },
  exportHint: {
    en: "Save a copy of your profile, check-ins, reports, and preferences",
    mm: "သင့်ကိုယ်ရေးအချက်အလက်၊ စစ်ဆေးမှုများ၊ အစီရင်ခံစာများနှင့် ဆက်တင်များကို မိတ္တူသိမ်းရန်",
  },
  exporting: { en: "Preparing download…", mm: "ဒေါင်းလုဒ် ပြင်ဆင်နေသည်…" },
  exported: { en: "Exported!", mm: "ဒေါင်းလုဒ်လုပ်ပြီးပါပြီ!" },
  exportFailed: {
    en: "Could not download your data. Please try again.",
    mm: "သင့်အချက်အလက်များကို ဒေါင်းလုဒ်လုပ်၍ မရပါ။ ထပ်မံ ကြိုးစားပါ။",
  },

  logout: { en: "Log out", mm: "အကောင့်မှ ထွက်ရန်" },
  logoutHint: { en: "Sign out on this device", mm: "ဤစက်ပေါ်တွင် အကောင့်မှ ထွက်ရန်" },
  logoutTitle: { en: "Log out of OrganTrack?", mm: "OrganTrack မှ ထွက်မလား။" },
  logoutText: {
    en: "You will need to sign in again. Any unfinished questionnaires and temporary data on this device will be cleared for privacy.",
    mm: "ပြန်ဝင်ရန် ထပ်မံ လက်မှတ်ထိုးဝင်ရပါမည်။ ကိုယ်ရေးကိုယ်တာ လုံခြုံမှုအတွက် ဤစက်ပေါ်ရှိ မပြီးသေးသော မေးခွန်းလွှာများနှင့် ယာယီအချက်အလက်များကို ရှင်းလင်းပါမည်။",
  },
  logoutFailed: {
    en: "Logging out did not work. Please check your connection and try again.",
    mm: "အကောင့်မှ ထွက်၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },

  deleteAccountBtn: { en: "Delete my account", mm: "ကျွန်ုပ်၏ အကောင့်ကို ဖျက်ရန်" },
  deleteAccountHint: {
    en: "Permanently remove your account and all health data",
    mm: "သင့်အကောင့်နှင့် ကျန်းမာရေး အချက်အလက်အားလုံးကို အပြီးတိုင် ဖျက်ရန်",
  },
  deleteAccountTitle: { en: "Delete your account permanently?", mm: "သင့်အကောင့်ကို အပြီးတိုင် ဖျက်မလား။" },
  deleteAccountText: {
    en: "This permanently deletes your account, Health Profile, daily check-ins, symptom reports, small steps, and caregiver links. This cannot be undone.",
    mm: "သင့်အကောင့်၊ ကျန်းမာရေး မှတ်တမ်း၊ နေ့စဉ် စစ်ဆေးမှုများ၊ ရောဂါလက္ခဏာ အစီရင်ခံစာများ၊ ခြေလှမ်းငယ်များနှင့် မိသားစု မျှဝေမှု လင့်ခ်များအားလုံးကို အပြီးတိုင် ဖျက်ပစ်ပါမည်။ ပြန်ယူ၍ မရပါ။",
  },
  deletePasswordLabel: { en: "Enter your current password to confirm", mm: "အတည်ပြုရန် လက်ရှိ စကားဝှက်ကို ထည့်ပါ" },
  deletePasswordRequired: { en: "Please enter your current password.", mm: "ကျေးဇူးပြု၍ လက်ရှိ စကားဝှက်ကို ထည့်ပါ။" },
  deleteConfirmLabel: { en: "Type DELETE to confirm", mm: "အတည်ပြုရန် DELETE ဟု ရိုက်ထည့်ပါ" },
  deleteConfirmPlaceholder: { en: "DELETE", mm: "DELETE" },
  deleteConfirmRequired: {
    en: "Please type DELETE to confirm.",
    mm: "အတည်ပြုရန် DELETE ဟု ရိုက်ထည့်ပါ။",
  },
  deleteConfirmBtn: { en: "Permanently delete account", mm: "အကောင့်ကို အပြီးတိုင် ဖျက်မည်" },
  deleteDeleting: { en: "Deleting account…", mm: "အကောင့်ကို ဖျက်နေသည်…" },
  deleteFailed: {
    en: "Could not delete your account. Please check your input and try again.",
    mm: "အကောင့်ကို ဖျက်၍ မရပါ။ ထည့်သွင်းထားသည်များကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  showPassword: { en: "Show password", mm: "စကားဝှက် ပြရန်" },
  hidePassword: { en: "Hide password", mm: "စကားဝှက် ဖျောက်ရန်" },
  cancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },
};

// Each language is always shown in its own script, so anyone can find theirs.
export const LANGUAGES = [
  { value: "Eng", label: "English", sub: { en: "English", mm: "အင်္ဂလိပ်" } },
  { value: "Bur", label: "မြန်မာ", sub: { en: "Burmese", mm: "မြန်မာ" } },
];
