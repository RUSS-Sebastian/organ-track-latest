// Text for the English / Burmese switch on AI-written advice. Codes: en / mm.

export const aText = {
  label: { en: "Advice language", mm: "အကြံပြုချက် ဘာသာစကား" },
  translating: {
    en: "Translating into Burmese. The first time can take a little while.",
    mm: "မြန်မာဘာသာသို့ ပြန်ဆိုနေသည်။ ပထမဆုံးအကြိမ်တွင် အချိန်အနည်းငယ် ကြာနိုင်ပါသည်။",
  },
  translatingEn: {
    en: "Translating into English. The first time can take a little while.",
    mm: "အင်္ဂလိပ်ဘာသာသို့ ပြန်ဆိုနေသည်။ ပထမဆုံးအကြိမ်တွင် အချိန်အနည်းငယ် ကြာနိုင်ပါသည်။",
  },
  failed: {
    en: "The Burmese version could not be made right now. The English text is shown instead.",
    mm: "မြန်မာဘာသာ ဗားရှင်းကို ယခု မဖန်တီးနိုင်ပါ။ အင်္ဂလိပ်စာသားကို ပြသထားပါသည်။",
  },
  failedEn: {
    en: "The English version could not be made right now. The Burmese text is shown instead.",
    mm: "အင်္ဂလိပ်ဘာသာ ဗားရှင်းကို ယခု မဖန်တီးနိုင်ပါ။ မြန်မာစာသားကို ပြသထားပါသည်။",
  },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  burmeseNote: {
    en: "The Burmese text is translated by AI and may contain mistakes. If anything is unclear, ask a doctor or pharmacist.",
    mm: "မြန်မာဘာသာကို AI ဖြင့် ဘာသာပြန်ထားခြင်း ဖြစ်၍ အမှားပါနိုင်ပါသည်။ မရှင်းလင်းသည်များရှိပါက ဆရာဝန် သို့မဟုတ် ဆေးဆိုင်ကို မေးပါ။",
  },
};

// Each language is written in its own script so anyone can find theirs.
export const AI_LANGUAGES = [
  { value: "en", label: "English" },
  { value: "mm", label: "မြန်မာ" },
];
