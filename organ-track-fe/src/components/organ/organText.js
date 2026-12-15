// Text for the organ page and the habit results. Codes: en / mm.
// Burmese added for the habit build-up is drafted and needs a native check.

export const oText = {
  back: { en: "Back", mm: "နောက်သို့" },
  eyebrow: { en: "Organ details", mm: "ကိုယ်အင်္ဂါ အသေးစိတ်" },
  window: { en: "From your check-ins in the last 30 days.", mm: "ပြီးခဲ့သော ရက် ၃၀ အတွင်း သင်ဖြေထားသည်များမှ။" },
  watchTitle: { en: "Habits to watch", mm: "သတိထားရန် အလေ့အထများ" },
  noneWatch: { en: "No habits to watch right now.", mm: "ယခု သတိထားရန် အလေ့အထ မရှိပါ။" },
  helpTitle: { en: "Helping", mm: "အကျိုးပြုနေသည်များ" },
  weakTitle: { en: "Weak evidence", mm: "အထောက်အထား အားနည်းသည်များ" },
  weakHint: { en: "Research on these links is limited.", mm: "ဤဆက်စပ်မှုများအတွက် သုတေသန အကန့်အသတ် ရှိပါသည်။" },
  notEnoughTitle: { en: "Not enough answers yet", mm: "အဖြေ မလုံလောက်သေးပါ" },
  notEnoughText: {
    en: "Keep doing your daily check-in. The picture builds up after a few days.",
    mm: "နေ့စဉ် စစ်ဆေးမှုကို ဆက်လုပ်ပါ။ ရက်အနည်းငယ်အကြာတွင် ပုံရိပ် ပေါ်လာပါမည်။",
  },
  notAskedYet: { en: "Not enough answers for", mm: "အဖြေ မလုံလောက်သေးသည်များ" },
  strength: {
    strong: { en: "Strong evidence", mm: "အထောက်အထား ခိုင်မာ" },
    moderate: { en: "Moderate evidence", mm: "အထောက်အထား အသင့်အတင့်" },
    weak: { en: "Weak evidence", mm: "အထောက်အထား အားနည်း" },
  },
  tapToSee: { en: "Tap to see", mm: "ကြည့်ရန် နှိပ်ပါ" },
  privateOrgan: { en: "Private organ", mm: "ကိုယ်ရေးကိုယ်တာ ကိုယ်အင်္ဂါ" },
  improvingBadge: {
    en: "0 of last 7 days — improving",
    mm: "ပြီးခဲ့သည့် ၇ ရက်တွင် ၀ ရက် — တိုးတက်လာပါသည်",
  },
  footer: {
    en: "This shows your habits, not a medical test of your organ. See a doctor if you are unwell.",
    mm: "ဤသည်မှာ သင့်အလေ့အထများကို ပြခြင်းဖြစ်ပြီး ကိုယ်အင်္ဂါ ဆေးစစ်ချက် မဟုတ်ပါ။ နေမကောင်းပါက ဆရာဝန်နှင့် ပြသပါ။",
  },
  startCheckin: { en: "Start check-in", mm: "စစ်ဆေးမှု စတင်ရန်" },
  noteTitle: { en: "Today's note", mm: "ယနေ့ မှတ်ချက်" },
  noteWriting: { en: "Writing today's note…", mm: "ယနေ့ မှတ်ချက်ကို ရေးနေပါသည်…" },
  noteSource: { en: "Written by AI. Not a medical diagnosis.", mm: "AI ရေးသားထားပါသည်။ ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။" },
  touchedTitle: { en: "Today your answers touched", mm: "ယနေ့ သင့်အဖြေများနှင့် သက်ဆိုင်သည်များ" },
  canHarm: { en: "Can harm", mm: "ထိခိုက်နိုင်" },
  canHelp: { en: "Can help", mm: "အကျိုးပြုနိုင်" },
  seeOrgans: { en: "See your organs", mm: "သင့်ကိုယ်အင်္ဂါများ ကြည့်ရန်" },
  // Used by the symptom history page's lists.
  nothingNoted: { en: "Nothing noted for this day.", mm: "ဤနေ့အတွက် မှတ်ချက် မရှိပါ။" },
  errorTitle: { en: "We couldn't load this organ.", mm: "ဤကိုယ်အင်္ဂါကို ဖွင့်၍ မရပါ။" },
  errorText: {
    en: "Please check your internet connection and try again.",
    mm: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  loading: { en: "Loading organ details…", mm: "ကိုယ်အင်္ဂါ အသေးစိတ်ကို ဖွင့်နေသည်…" },

  // An organ the user says was taken out (health profile, operations step).
  removedTitle: { en: "Removed (operation)", mm: "ခွဲထုတ်ထားသည် (ခွဲစိတ်မှု)" },
  removedText: {
    en: "Your health profile says this organ was removed in an operation, so no habits are counted for it. If this is wrong, change it in your health profile.",
    mm: "ဤကိုယ်အင်္ဂါကို ခွဲစိတ်၍ ခွဲထုတ်ထားကြောင်း သင့်ကျန်းမာရေး မှတ်တမ်းတွင် ဖော်ပြထားသဖြင့် အလေ့အထ မရေတွက်ပါ။ မှားနေပါက ကျန်းမာရေး မှတ်တမ်းတွင် ပြင်ပါ။",
  },
  removedEdit: { en: "Open health profile", mm: "ကျန်းမာရေး မှတ်တမ်း ဖွင့်မည်" },
};

/** Local YYYY-MM-DD. */
export function ymd(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
