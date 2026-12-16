// Bilingual text for the "One Small Step Today" daily habit commitment card.
// Codes: en / mm. Burmese here is drafted and needs native check.

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

export function formatSmallStepDigits(val, lang) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  return lang === "mm" ? str.replace(/[0-9]/g, (d) => MY_DIGITS[d]) : str;
}

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

export function ssTr(entry, lang, values) {
  const text = entry?.[lang] ?? entry?.en ?? "";
  return values ? fill(text, values) : text;
}

export const smallStepText = {
  eyebrow: { en: "One small step today", mm: "ယနေ့အတွက် ခြေလှမ်းငယ်လေးတစ်ခု" },
  currentLabel: { en: "Your current focus", mm: "လက်ရှိ ဦးစားပေး အလေ့အထ" },
  emptyTitle: {
    en: "Pick one tiny thing to focus on today",
    mm: "ယနေ့အတွက် အာရုံစိုက်လုပ်ဆောင်ရန် သေးငယ်သော ခြေလှမ်းတစ်ခု ရွေးချယ်ပါ",
  },
  emptyHint: {
    en: "Small, realistic habits are easier to keep day by day.",
    mm: "သေးငယ်ပြီး လက်တွေ့ကျသော အလေ့အထများက တစ်နေ့ချင်း ထိန်းသိမ်းရန် ပိုမိုလွယ်ကူပါသည်။",
  },
  checkPrompt: {
    en: "Did you manage today's small step?",
    mm: "ဒီနေ့အတွက် ခြေလှမ်းငယ်လေးကို လုပ်ဖြစ်ခဲ့ပါသလား။",
  },
  yesDid: { en: "Done today", mm: "ဒီနေ့ လုပ်ဖြစ်ပါတယ်" },
  notToday: { en: "Not today", mm: "ဒီနေ့ မလုပ်ဖြစ်သေးပါ" },
  undoCheck: { en: "Undo", mm: "ပြန်ပြင်မည်" },
  changeStep: { en: "Change step", mm: "ခြေလှမ်းပြောင်းမည်" },
  pickStep: { en: "Pick a small step", mm: "ခြေလှမ်းငယ်တစ်ခု ရွေးမည်" },
  donePraise: {
    en: "Nice work today — keeping it small helps it stick.",
    mm: "ဒီနေ့ ကောင်းပါတယ် — ခြေလှမ်းငယ်လေးတွေက ရေရှည်တည်မြဲစေပါတယ်။",
  },
  notTodaySupport: {
    en: "No problem — tomorrow is another fresh start.",
    mm: "ကိစ္စမရှိပါ — မနက်ဖြန် အစသစ်တစ်ခု ထပ်စနိုင်ပါတယ်။",
  },
  privateStepLabel: { en: "A private habit step", mm: "ကိုယ်ရေးကိုယ်တာ ခြေလှမ်းငယ်တစ်ခု" },
  tapToSee: { en: "Tap to see", mm: "ကြည့်ရန် နှိပ်ပါ" },
  streakOne: { en: "1 day this week", mm: "ဒီအပတ် ၁ ရက်" },
  streakMany: { en: "{n} days this week", mm: "ဒီအပတ် {n} ရက်" },
  suggestionsTitle: { en: "Suggested small steps", mm: "အကြံပြု ခြေလှမ်းငယ်များ" },
  customLabel: {
    en: "Or write your own short step",
    mm: "သို့မဟုတ် ကိုယ်ပိုင် ခြေလှမ်းငယ် ရေးထည့်ပါ",
  },
  customPlaceholder: {
    en: "e.g. Skip sweet tea after lunch",
    mm: "ဥပမာ - နေ့လယ်စာစားပြီး လက်ဖက်ရည်ချို ရှောင်မည်",
  },
  charCount: { en: "{n}/120", mm: "{n}/၁၂၀" },
  saveStep: { en: "Save step", mm: "သိမ်းဆည်းမည်" },
  saving: { en: "Saving…", mm: "သိမ်းဆည်းနေသည်…" },
  cancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },
  loadError: {
    en: "Could not load today's small step.",
    mm: "ယနေ့အတွက် ခြေလှမ်းငယ်ကို ဖွင့်၍ မရပါ။",
  },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  saveError: {
    en: "Could not save your step. Please try again.",
    mm: "သင့်ခြေလှမ်းကို မသိမ်းနိုင်ပါ။ ထပ်မံ ကြိုးစားပါ။",
  },
  emptyCustomError: {
    en: "Please write a short step before saving.",
    mm: "မသိမ်းမီ ခြေလှမ်းငယ်တစ်ခု ရေးထည့်ပါ။",
  },
};
