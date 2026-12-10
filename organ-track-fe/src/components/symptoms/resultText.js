// Text for the symptom result page (/trackResult/:reportId). Codes: en / mm.
// The AI-written lists themselves come from the API in English.

export const rText = {
  back: { en: "Back to symptom checker", mm: "လက္ခဏာ စစ်ဆေးခြင်းသို့ ပြန်သွားရန်" },
  eyebrow: { en: "Symptom result", mm: "လက္ခဏာ စစ်ဆေးမှု ရလဒ်" },
  riskLabel: { en: "Risk level", mm: "အန္တရာယ် အဆင့်" },
  risk: {
    Good: { en: "Low risk", mm: "အန္တရာယ် နည်း" },
    Moderate: { en: "Moderate risk", mm: "အန္တရာယ် အလယ်အလတ်" },
    High: { en: "High risk", mm: "အန္တရာယ် မြင့်" },
    Unknown: { en: "No result", mm: "ရလဒ် မရှိ" },
  },
  message: {
    Good: {
      en: "Based on this check, no high-risk warning stood out, though keeping healthy habits matters. Still see a doctor if you feel unwell or symptoms worsen.",
      mm: "ဤစစ်ဆေးမှုအရ အန္တရာယ်မြင့် သတိပေးချက် မတွေ့ရသော်လည်း ကျန်းမာသော အလေ့အကျင့်များကို ဆက်လက်ထိန်းသိမ်းပါ။ နေမကောင်းဖြစ်ပါက သို့မဟုတ် လက္ခဏာများ ပိုဆိုးလာပါက ဆရာဝန်နှင့် ပြသပါ။",
    },
    Moderate: {
      en: "Some of your answers need attention. Monitor how you feel closely and check with a doctor or clinic, especially if symptoms continue or get worse.",
      mm: "သင့်အဖြေအချို့ကို အာရုံစိုက်စောင့်ကြည့်ရန် လိုအပ်ပါသည်။ မိမိခံစားချက်ကို ဂရုစိုက်ကြည့်ရှုပြီး အထူးသဖြင့် လက္ခဏာများ ဆက်ရှိနေပါက သို့မဟုတ် ပိုဆိုးလာပါက ဆရာဝန် သို့မဟုတ် ဆေးခန်းနှင့် ပြသစစ်ဆေးပါ။",
    },
    High: {
      en: "Your answers suggest you may need medical attention. Keep a close eye on how you feel and see a doctor, especially if symptoms continue or get worse.",
      mm: "သင့်အဖြေများအရ ဆေးဘက်ဆိုင်ရာ စစ်ဆေးမှု လိုအပ်နိုင်ပါသည်။ ခံစားချက်ကို ဂရုစိုက်ကြည့်ပြီး လက္ခဏာများ ဆက်ရှိနေပါက သို့မဟုတ် ပိုဆိုးလာပါက ဆရာဝန်နှင့် ပြသပါ။",
    },
    Unknown: {
      en: "We could not produce guidance this time. Please try the symptom check again, and see a doctor if you are worried.",
      mm: "ယခုအကြိမ် လမ်းညွှန်ချက် မထုတ်ပေးနိုင်ပါ။ လက္ခဏာ စစ်ဆေးမှုကို ထပ်မံပြုလုပ်ပါ။ စိုးရိမ်ပါက ဆရာဝန်နှင့် ပြသပါ။",
    },
  },
  indicators: { en: "Possible signs", mm: "ဖြစ်နိုင်သော လက္ခဏာများ" },
  now: { en: "What to do now", mm: "ယခု လုပ်သင့်သည်များ" },
  lifestyle: { en: "Healthy habits to build", mm: "တည်ဆောက်သင့်သော ကျန်းမာသည့် အလေ့အကျင့်များ" },
  lifestyleHint: { en: "Long-term changes that help", mm: "ရေရှည်တွင် အထောက်အကူဖြစ်သော ပြောင်းလဲမှုများ" },
  seek: { en: "See a doctor if you notice", mm: "အောက်ပါတို့ကို တွေ့ပါက ဆရာဝန်နှင့် ပြသပါ" },
  seekNotice: {
    en: "If any of these happen, get medical help straight away.",
    mm: "ဤအရာများ ဖြစ်ပေါ်ပါက ချက်ချင်း ဆေးဘက်ဆိုင်ရာ အကူအညီ ရယူပါ။",
  },
  empty: { en: "Nothing noted.", mm: "မှတ်ချက် မရှိပါ။" },
  thanksTitle: { en: "Thank you! Your result is ready.", mm: "ကျေးဇူးတင်ပါသည်! သင့်ရလဒ် အဆင်သင့်ဖြစ်ပါပြီ။" },
  thanksText: {
    en: "It shows possible signs, what to do now and when to see a doctor. You can read it again any time from the symptom checker.",
    mm: "ဖြစ်နိုင်သော လက္ခဏာများ၊ ယခု လုပ်သင့်သည်များနှင့် ဆရာဝန်ပြသင့်သည့်အချိန်ကို ပြထားပါသည်။ လက္ခဏာ စစ်ဆေးခြင်း စာမျက်နှာမှ အချိန်မရွေး ပြန်ဖတ်နိုင်ပါသည်။",
  },
  viewResult: { en: "View my result", mm: "ရလဒ် ကြည့်ရန်" },
  backShort: { en: "Symptom checker", mm: "လက္ခဏာ စစ်ဆေးခြင်း" },
  thanksUrgent: {
    en: "If your symptoms are severe or getting worse quickly, contact a doctor or emergency services now.",
    mm: "လက္ခဏာများ ပြင်းထန်ပါက သို့မဟုတ် လျင်မြန်စွာ ပိုဆိုးလာပါက ဆရာဝန် သို့မဟုတ် အရေးပေါ်ဌာနကို ယခုပင် ဆက်သွယ်ပါ။",
  },
  loading: { en: "Loading your result…", mm: "သင့်ရလဒ်ကို ဖွင့်နေသည်…" },
  notFoundTitle: { en: "We couldn't find this result", mm: "ဤရလဒ်ကို ရှာမတွေ့ပါ" },
  notFoundText: {
    en: "It may have been deleted. You can find your other results on the symptom checker page.",
    mm: "ဖျက်လိုက်ပြီး ဖြစ်နိုင်ပါသည်။ အခြားရလဒ်များကို လက္ခဏာ စစ်ဆေးခြင်း စာမျက်နှာတွင် ကြည့်နိုင်ပါသည်။",
  },
  errorTitle: { en: "We couldn't load this result.", mm: "ဤရလဒ်ကို ဖွင့်၍ မရပါ။" },
  errorText: {
    en: "Please check your internet connection and try again.",
    mm: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  seeResults: { en: "See your results", mm: "ရလဒ်များ ကြည့်ရန်" },
  checkAgain: { en: "Check symptoms again", mm: "လက္ခဏာ ထပ်စစ်ရန်" },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
};
