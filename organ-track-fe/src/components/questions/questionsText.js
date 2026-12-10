// Text for the question-answering page (daily check-in and symptom checker).
// Language codes match the rest of the page: en / mm.

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

export const qText = {
  back: { en: "Back", mm: "နောက်သို့" },
  language: { en: "Language", mm: "ဘာသာစကား" },
  eyebrowDaily: { en: "Daily check-in", mm: "နေ့စဉ် စစ်ဆေးမှု" },
  titleDaily: { en: "Today's questions", mm: "ယနေ့ မေးခွန်းများ" },
  eyebrowSymptom: { en: "Symptom checker", mm: "ရောဂါလက္ခဏာ စစ်ဆေးခြင်း" },
  questionOf: { en: "Question {n} of {total}", mm: "မေးခွန်း {n} / {total}" },
  answered: { en: "{n} of {total} answered", mm: "{total} ခုအနက် {n} ခု ဖြေပြီး" },
  chooseOne: { en: "Choose one answer", mm: "အဖြေတစ်ခု ရွေးပါ" },
  chooseMany: { en: "You can choose more than one answer", mm: "အဖြေများစွာ ရွေးချယ်နိုင်ပါသည်" },
  notSure: { en: "Not sure", mm: "မသေချာပါ" },
  previous: { en: "Previous", mm: "နောက်သို့" },
  next: { en: "Next", mm: "ရှေ့သို့" },
  submit: { en: "Submit answers", mm: "အဖြေများ တင်ပြရန်" },
  savedNote: {
    en: "Your answers are saved on this device as you go.",
    mm: "သင့်အဖြေများကို ဤစက်ပေါ်တွင် အလိုအလျောက် သိမ်းဆည်းထားပါသည်။",
  },
  allQuestions: { en: "All questions", mm: "မေးခွန်းအားလုံး" },
  mapHint: { en: "Tap a number to go to that question.", mm: "မေးခွန်းသို့ သွားရန် နံပါတ်ကို နှိပ်ပါ။" },
  legendAnswered: { en: "Answered", mm: "ဖြေပြီး" },
  legendCurrent: { en: "Current", mm: "လက်ရှိ" },
  legendOpen: { en: "Not answered", mm: "မဖြေရသေး" },
  goToQuestion: { en: "Go to question {n}", mm: "မေးခွန်း {n} သို့ သွားရန်" },
  unanswered: {
    en: "{n} questions still need an answer. We've taken you to the first one.",
    mm: "မေးခွန်း {n} ခု မဖြေရသေးပါ။ ပထမဆုံး မဖြေရသေးသော မေးခွန်းသို့ ပို့ပေးထားပါသည်။",
  },
  resumeTitle: { en: "Continue where you left off?", mm: "ရပ်ထားသည့်နေရာမှ ဆက်လုပ်မလား?" },
  resumeText: {
    en: "Last time you answered {n} of {total} questions.",
    mm: "ယခင်က မေးခွန်း {total} ခုအနက် {n} ခု ဖြေထားပါသည်။",
  },
  startOver: { en: "Start over", mm: "အစကနေစမည်" },
  resume: { en: "Continue", mm: "ဆက်လုပ်ရန်" },
  sendingDaily: { en: "Saving your answers…", mm: "သင့်အဖြေများကို သိမ်းဆည်းနေသည်…" },
  sendingSymptom: {
    en: "Creating your report… This can take up to a minute.",
    mm: "သင့်အစီရင်ခံစာကို ဖန်တီးနေသည်… တစ်မိနစ်ခန့် ကြာနိုင်ပါသည်။",
  },
  successTitle: { en: "Thank you! Your answers are saved.", mm: "ကျေးဇူးတင်ပါသည်! သင့်အဖြေများကို သိမ်းဆည်းပြီးပါပြီ။" },
  successText: {
    en: "Your organ report is being prepared. You can follow its progress in the small card on your screen.",
    mm: "သင့်ကိုယ်အင်္ဂါ အစီရင်ခံစာကို ပြင်ဆင်နေပါသည်။ ဖန်သားပြင်ပေါ်ရှိ ကတ်ငယ်တွင် တိုးတက်မှုကို ကြည့်နိုင်ပါသည်။",
  },
  alreadyTitle: {
    en: "You have already submitted today's check-in.",
    mm: "ယနေ့အတွက် နေ့စဉ်မှတ်တမ်းကို တင်ပြပြီးပါပြီ။",
  },
  alreadyText: { en: "Come back tomorrow for your next check-in.", mm: "နောက်ထပ် စစ်ဆေးမှုအတွက် မနက်ဖြန် ပြန်လာပါ။" },
  goHome: { en: "Go to Home", mm: "ပင်မစာမျက်နှာသို့" },
  errorDaily: {
    en: "Your answers could not be sent. They are still saved here, so please try again.",
    mm: "သင့်အဖြေများကို ပေးပို့၍ မရပါ။ ဤနေရာတွင် သိမ်းထားဆဲဖြစ်၍ ထပ်မံ ကြိုးစားပါ။",
  },
  errorSymptom: {
    en: "Your report could not be created. Your answers are still saved, so please try again.",
    mm: "သင့်အစီရင်ခံစာကို ဖန်တီး၍ မရပါ။ သင့်အဖြေများ သိမ်းထားဆဲဖြစ်၍ ထပ်မံ ကြိုးစားပါ။",
  },
  tryAgain: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  loading: { en: "Loading questions…", mm: "မေးခွန်းများဖွင့်နေသည်..." },
};

/** Text in the current language, with {placeholders} filled in. */
export function tr(entry, lang, values) {
  const text = entry[lang] ?? entry.en;
  return values ? fill(text, values) : text;
}
