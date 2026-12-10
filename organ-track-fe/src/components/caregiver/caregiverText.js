// Bilingual strings for Caregiver / Family Helper Mode (Settings card + /caregiver/:token).
// Language codes: en / mm.

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

export function cgTr(entry, lang, values) {
  const text = entry?.[lang] ?? entry?.en ?? "";
  return values ? fill(text, values) : text;
}

export const CAREGIVER_LABEL_PRESETS = [
  { key: "Daughter", en: "Daughter", mm: "သမီး" },
  { key: "Son", en: "Son", mm: "သား" },
  { key: "Spouse", en: "Spouse", mm: "ခင်ပွန်း/ဇနီး" },
  { key: "Sibling", en: "Sibling", mm: "မောင်နှမ" },
];

export const CAREGIVER_EXPIRY_DAYS = [7, 30, 90];

export const cgText = {
  // Settings card
  cardTitle: {
    en: "Share with family / caregiver",
    mm: "မိသားစု / စောင့်ရှောက်သူထံ မျှဝေရန်",
  },
  cardSubtitle: {
    en: "Let a trusted family member view a calm 7-day summary, or copy a short weekly update for Viber or Messenger.",
    mm: "ယုံကြည်ရသော မိသားစုဝင်တစ်ဦးအား ၇ ရက်တာ အကျဉ်းချုပ်ကို ကြည့်ရှုခွင့်ပြုနိုင်သည် သို့မဟုတ် Viber / Messenger အတွက် အပတ်စဉ် စာတို ကူးယူပေးပို့နိုင်ပါသည်။",
  },
  copyWeeklyBtn: {
    en: "Copy weekly summary (Viber / Messenger)",
    mm: "အပတ်စဉ် အကျဉ်းချုပ် ကူးယူရန် (Viber / Messenger)",
  },
  copiedToast: { en: "Copied!", mm: "ကူးယူပြီးပါပြီ!" },
  copyFailed: {
    en: "Could not copy automatically. Please select and copy the text manually.",
    mm: "အလိုအလျောက် ကူးယူ၍ မရပါ။ စာသားကို ကိုယ်တိုင် ရွေးချယ်ကူးယူပါ။",
  },
  weeklyPreviewLabel: {
    en: "Weekly summary message",
    mm: "အပတ်စဉ် ပေးပို့မည့် စာသား",
  },

  // Privacy explainer
  privacyTitle: {
    en: "What family sees & what stays private",
    mm: "မိသားစု မြင်ရမည့်အရာနှင့် လျှို့ဝှက်ထားမည့်အရာ",
  },
  privacyShow: {
    en: "Show privacy details",
    mm: "ကိုယ်ရေးလုံခြုံမှု အသေးစိတ် ကြည့်ရန်",
  },
  privacyHide: {
    en: "Hide privacy details",
    mm: "ကိုယ်ရေးလုံခြုံမှု အသေးစိတ် ပိတ်ရန်",
  },
  canSeeTitle: {
    en: "What family can see",
    mm: "မိသားစု မြင်နိုင်သော အချက်များ",
  },
  canSeeItems: [
    {
      en: "How many days you checked in this week (out of 7)",
      mm: "ဤအပတ် (၇ ရက်အတွင်း) စစ်ဆေးမှု ဖြေဆိုခဲ့သည့် ရက်အရေအတွက်",
    },
    {
      en: "Count of organs to watch and organs with helping habits",
      mm: "သတိထားရန်နှင့် အကျိုးပြု အလေ့အထရှိသော ကိုယ်အင်္ဂါ အရေအတွက်",
    },
    {
      en: "Your current active small step and 7-day streak",
      mm: "လက်ရှိ လုပ်ဆောင်နေသော ခြေလှမ်းငယ်နှင့် ၇ ရက် ဆက်တိုက်မှတ်တမ်း",
    },
    {
      en: "A gentle reminder if a clinic or doctor visit may be helpful",
      mm: "ဆေးခန်း သို့မဟုတ် ဆရာဝန်နှင့် ပြသရန် လိုအပ်နိုင်ပါက ညင်သာသော အသိပေးချက်",
    },
  ],
  hiddenTitle: {
    en: "Always hidden (private)",
    mm: "အမြဲ လျှို့ဝှက်ထားမည့် အချက်များ",
  },
  hiddenItems: [
    {
      en: "Health conditions, medicines, allergies, and operations",
      mm: "ရောဂါအခြေအနေများ၊ သောက်ဆေးများ၊ ဓာတ်မတည့်မှုများနှင့် ခွဲစိတ်မှုများ",
    },
    {
      en: "Personal daily check-in answers and symptom reports",
      mm: "နေ့စဉ် စစ်ဆေးမှု အဖြေများနှင့် လက္ခဏာ အစီရင်ခံစာများ",
    },
    {
      en: "Private habits, sensitive signs, and exact readings",
      mm: "ကိုယ်ရေးကိုယ်တာ အလေ့အထများ၊ အရေးကြီး လက္ခဏာ အသေးစိတ်နှင့် တိုင်းတာချက် ဂဏန်းများ",
    },
  ],

  // Create link form
  createTitle: {
    en: "Create a read-only link",
    mm: "ကြည့်ရှုရန်သာ လင့်ခ်အသစ် ဖန်တီးရန်",
  },
  createHint: {
    en: "Up to {max} active links at a time. You can turn any link off anytime.",
    mm: "တစ်ကြိမ်လျှင် အများဆုံး လင့်ခ် {max} ခုအထိ ဖွင့်ထားနိုင်ပါသည်။ မည်သည့်အချိန်မဆို ပိတ်သိမ်းနိုင်ပါသည်။",
  },
  labelField: {
    en: "Who is this link for?",
    mm: "ဤလင့်ခ်ကို မည်သူ့အတွက် ဖန်တီးမည်နည်း",
  },
  labelPlaceholder: {
    en: "e.g. Daughter, Son, Spouse",
    mm: "ဥပမာ - သမီး၊ သား၊ ခင်ပွန်း/ဇနီး",
  },
  expiryField: {
    en: "Link expires in",
    mm: "လင့်ခ် သက်တမ်း",
  },
  expiryDays: {
    en: "{days} days",
    mm: "{days} ရက်",
  },
  createBtn: {
    en: "Create read-only link",
    mm: "ကြည့်ရှုရန် လင့်ခ် ဖန်တီးရန်",
  },
  creatingBtn: {
    en: "Creating link…",
    mm: "လင့်ခ် ဖန်တီးနေသည်…",
  },
  labelRequired: {
    en: "Please enter or tap who this link is for.",
    mm: "ဤလင့်ခ်ကို မည်သူ့အတွက် ဖန်တီးမည်ကို ရေးထည့်ပါ သို့မဟုတ် ရွေးချယ်ပါ။",
  },
  limitReached: {
    en: "You already have {max} active links. Revoke an older link below before creating a new one.",
    mm: "လက်ရှိတွင် လင့်ခ် {max} ခု ပြည့်နေပါပြီ။ အသစ်ဖန်တီးရန် အောက်မှ လင့်ခ်ဟောင်းတစ်ခုကို အရင်ပိတ်သိမ်းပါ။",
  },

  // One-time created link banner
  newLinkTitle: {
    en: "Save or send this link now — it won't be shown again",
    mm: "ဤလင့်ခ်ကို ယခုပင် သိမ်းဆည်းပါ သို့မဟုတ် ပေးပို့ပါ — နောက်တစ်ကြိမ် ထပ်မံပြသတော့မည် မဟုတ်ပါ",
  },
  newLinkHint: {
    en: "For your privacy, the full link is only shown once right after you create it.",
    mm: "သင့်ကိုယ်ရေးလုံခြုံမှုအတွက် လင့်ခ်အပြည့်အစုံကို ဖန်တီးပြီးချိန်တွင် တစ်ကြိမ်သာ ပြသပေးပါသည်။",
  },
  copyLinkBtn: { en: "Copy link", mm: "လင့်ခ် ကူးယူရန်" },
  openPreviewBtn: { en: "Open preview", mm: "အစမ်းကြည့်ရန်" },

  // Active links list
  activeLinksTitle: {
    en: "Active links ({count} / {max})",
    mm: "ဖွင့်ထားသော လင့်ခ်များ ({count} / {max})",
  },
  noActiveLinks: {
    en: "No active family links yet.",
    mm: "ဖွင့်ထားသော မိသားစု လင့်ခ် မရှိသေးပါ။",
  },
  expiresOn: { en: "Expires {date}", mm: "သက်တမ်းကုန်ရက် - {date}" },
  lastViewed: { en: "Last viewed {date}", mm: "နောက်ဆုံး ကြည့်ခဲ့သည် - {date}" },
  notViewedYet: { en: "Not viewed yet", mm: "မကြည့်ရသေးပါ" },
  revokeBtn: { en: "Revoke", mm: "ပိတ်သိမ်းရန်" },
  revokingBtn: { en: "Revoking…", mm: "ပိတ်နေသည်…" },
  revokedToast: { en: "Link turned off.", mm: "လင့်ခ်ကို ပိတ်သိမ်းပြီးပါပြီ။" },

  // Errors
  loadError: {
    en: "Could not load family sharing right now. Please try again.",
    mm: "မိသားစု မျှဝေမှုကို ယခု ဖွင့်၍ မရပါ။ ထပ်မံ ကြိုးစားပါ။",
  },
  createError: {
    en: "Could not create this link. Please check your connection and try again.",
    mm: "လင့်ခ် ဖန်တီး၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  revokeError: {
    en: "Could not revoke this link. Please try again.",
    mm: "ဤလင့်ခ်ကို ပိတ်သိမ်း၍ မရပါ။ ထပ်မံ ကြိုးစားပါ။",
  },
  retryBtn: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },

  // Public CaregiverView page (/caregiver/:token)
  pageEyebrow: {
    en: "Family check-in summary",
    mm: "မိသားစု ကျန်းမာရေး အကျဉ်းချုပ်",
  },
  greetingTitle: {
    en: "{name}'s 7-day summary",
    mm: "{name} ၏ ၇ ရက်တာ အကျဉ်းချုပ်",
  },
  greetingFallback: {
    en: "7-day family summary",
    mm: "၇ ရက်တာ မိသားစု အကျဉ်းချုပ်",
  },
  sharedFor: { en: "Shared for {label}", mm: "{label} အတွက် မျှဝေထားသည်" },
  updatedOn: { en: "Updated {date}", mm: "{date} တွင် အပ်ဒိတ်လုပ်ထားသည်" },
  langLabel: { en: "Language", mm: "ဘာသာစကား" },

  urgentTitle: {
    en: "Gentle attention may help",
    mm: "ညင်သာစွာ ဂရုစိုက်ပေးရန် လိုအပ်နိုင်ပါသည်",
  },
  urgentBody: {
    en: "Please check in gently and help arrange a clinic/doctor visit.",
    mm: "ကျေးဇူးပြု၍ ညင်သာစွာ မေးမြန်းပြီး ဆေးခန်း/ဆရာဝန်နှင့် ပြသနိုင်ရန် ကူညီစီစဉ်ပေးပါ။",
  },
  openSignsNote: {
    en: "{count} active warning sign(s) noted for a doctor's review.",
    mm: "ဆရာဝန်နှင့် ပြသစစ်ဆေးရန် လိုအပ်နိုင်သည့် သတိပေး လက္ခဏာ {count} ခု ရှိနေပါသည်။",
  },

  checkInTitle: {
    en: "7-day check-in progress",
    mm: "၇ ရက်တာ စစ်ဆေးမှု မှတ်တမ်း",
  },
  checkInProgress: {
    en: "{done} / {total} days",
    mm: "{total} ရက်တွင် {done} ရက်",
  },
  checkInHint: {
    en: "Days with a completed daily check-in in the last {total} days.",
    mm: "ပြီးခဲ့သော {total} ရက်အတွင်း နေ့စဉ် စစ်ဆေးမှု ဖြေဆိုခဲ့သည့် ရက်များ ဖြစ်ပါသည်။",
  },

  organsWatchLabel: {
    en: "Organs to watch",
    mm: "သတိထားရန် ကိုယ်အင်္ဂါ",
  },
  organsWatchHint: {
    en: "Organs with habits to ease back on",
    mm: "လျှော့ချသင့်သော အလေ့အထရှိသည့် ကိုယ်အင်္ဂါများ",
  },
  organsHelpingLabel: {
    en: "Organs helping",
    mm: "အကျိုးပြု ကိုယ်အင်္ဂါ",
  },
  organsHelpingHint: {
    en: "Organs supported by helpful habits",
    mm: "ကောင်းမွန်သော အလေ့အထများက ကူညီနေသည့် ကိုယ်အင်္ဂါများ",
  },

  smallStepTitle: {
    en: "Current small step",
    mm: "လက်ရှိ လုပ်ဆောင်နေသော ခြေလှမ်းငယ်",
  },
  smallStepEmpty: {
    en: "No active small step chosen right now.",
    mm: "လက်ရှိ ရွေးချယ်ထားသော ခြေလှမ်းငယ် မရှိသေးပါ။",
  },
  smallStepStreak: {
    en: "{n} / 7 days this week",
    mm: "ဤအပတ် {n} / ၇ ရက်",
  },

  privacyFooter: {
    en: "To protect privacy, health conditions, medicines, allergies, and detailed daily answers are never shown here.",
    mm: "ကိုယ်ရေးလုံခြုံမှုကို ကာကွယ်ရန် ရောဂါအခြေအနေများ၊ ဆေးဝါးများ၊ ဓာတ်မတည့်မှုများနှင့် နေ့စဉ်အဖြေ အသေးစိတ်များကို ဤနေရာတွင် ဖော်ပြမထားပါ။",
  },
  defaultDisclaimer: {
    en: "This summary is for general family support only and is not a medical diagnosis.",
    mm: "ဤအကျဉ်းချုပ်သည် မိသားစုမှ ဂရုစိုက်ကူညီနိုင်ရန်သာ ဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။",
  },

  loadingView: {
    en: "Loading family summary…",
    mm: "မိသားစု အကျဉ်းချုပ်ကို ဖွင့်နေသည်…",
  },
  notFoundTitle: {
    en: "This family summary link is expired or was turned off",
    mm: "ဤမိသားစု အကျဉ်းချုပ် လင့်ခ်သည် သက်တမ်းကုန်သွားပါပြီ သို့မဟုတ် ပိတ်သိမ်းထားပါသည်",
  },
  notFoundBody: {
    en: "If your family member still wants to share their weekly summary, ask them to create a new link from their OrganTrack Settings.",
    mm: "သင့်မိသားစုဝင်အနေဖြင့် အပတ်စဉ် အကျဉ်းချုပ်ကို ဆက်လက် မျှဝေလိုပါက OrganTrack ဆက်တင်စာမျက်နှာမှ လင့်ခ်အသစ် ဖန်တီးပေးပို့ရန် ပြောပါ။",
  },
  viewErrorTitle: {
    en: "We couldn't load this summary",
    mm: "ဤအကျဉ်းချုပ်ကို ဖွင့်၍ မရပါ",
  },
  viewErrorBody: {
    en: "Please check your internet connection and try again.",
    mm: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  goHomeBtn: {
    en: "Go to OrganTrack",
    mm: "OrganTrack သို့ သွားရန်",
  },
};
