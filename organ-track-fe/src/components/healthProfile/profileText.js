// Text for the health profile page (/health-profile). Item labels, choices and
// the medical messages live in profileSchema.js; this file holds the page's own
// words. Every entry is { en, mm }; use tr() from questionsText.

export const pText = {
  eyebrow: { en: "Health profile", mm: "ကျန်းမာရေး မှတ်တမ်း" },
  stepOf: { en: "Step {n} of {total}", mm: "အဆင့် {n} / {total}" },
  reviewStep: { en: "Last step: check", mm: "နောက်ဆုံးအဆင့် - ပြန်စစ်ရန်" },
  skip: { en: "Skip this step", mm: "ဤအဆင့်ကို ကျော်မည်" },
  finishLater: { en: "Finish later", mm: "နောက်မှ ဆက်ဖြည့်မည်" },
  back: { en: "Back", mm: "နောက်သို့" },
  next: { en: "Next", mm: "ရှေ့သို့" },
  toReview: { en: "Check my answers", mm: "အဖြေများ ပြန်စစ်မည်" },

  // Quiet save line
  saving: { en: "Saving…", mm: "သိမ်းနေသည်…" },
  saved: { en: "Saved", mm: "သိမ်းပြီး" },
  retrying: { en: "Couldn't save — retrying", mm: "မသိမ်းနိုင်ပါ — ထပ်ကြိုးစားနေသည်" },
  checkMarked: { en: "Please check the marked answer", mm: "အမှတ်ပြထားသော အဖြေကို စစ်ပါ" },
  fixFirst: {
    en: "Please check the answer marked in red before you go on.",
    mm: "ဆက်မသွားမီ အနီရောင်ဖြင့် ပြထားသော အဖြေကို စစ်ပါ။",
  },

  // Number and date checks
  errNumber: { en: "Please enter a number.", mm: "ဂဏန်းဖြင့် ဖြည့်ပါ။" },
  errWhole: { en: "Please enter a whole number.", mm: "ဒသမ မပါသော ဂဏန်းဖြင့် ဖြည့်ပါ။" },
  errRange: {
    en: "Please check this number. It should be from {min} to {max} {unit}.",
    mm: "ဤဂဏန်းကို ပြန်စစ်ပါ။ {min} မှ {max} {unit} အတွင်း ဖြစ်ရပါမည်။",
  },
  errDiastolic: {
    en: "The bottom number must be lower than the top number.",
    mm: "အောက်ကိန်းသည် အပေါ်ကိန်းထက် နည်းရပါမည်။",
  },
  errFuture: { en: "The date can't be in the future.", mm: "ရက်စွဲသည် နောင်ရက် မဖြစ်ရပါ။" },
  errServer: {
    en: "This answer could not be saved. Please check it.",
    mm: "ဤအဖြေကို မသိမ်းနိုင်ပါ။ ပြန်စစ်ပါ။",
  },
  errStep: {
    en: "Some answers on this step could not be saved. Please check them.",
    mm: "ဤအဆင့်ရှိ အဖြေအချို့ကို မသိမ်းနိုင်ပါ။ ပြန်စစ်ပါ။",
  },

  // Fields
  unit: { en: "Unit", mm: "ယူနစ်" },
  feet: { en: "ft", mm: "ပေ" },
  inches: { en: "in", mm: "လက်မ" },
  ageLabel: { en: "Or enter age (years)", mm: "သို့မဟုတ် အသက် (နှစ်) ထည့်ပါ" },
  yearsUnit: { en: "yrs", mm: "နှစ်" },
  clearAnswer: { en: "Tap again to clear", mm: "ဖျက်ရန် ထပ်နှိပ်ပါ" },
  numberHint: {
    en: "Leave it empty if you don't know.",
    mm: "မသိပါက ဗလာ ထားခဲ့ပါ။",
  },
  dueDate: { en: "Expected due date: {date}", mm: "မွေးဖွားမည့်ရက်: {date}" },

  // Loading
  loading: { en: "Loading your health profile…", mm: "သင့်ကျန်းမာရေး မှတ်တမ်းကို ဖွင့်နေသည်…" },
  loadFailed: { en: "We couldn't load your health profile.", mm: "သင့်ကျန်းမာရေး မှတ်တမ်းကို ဖွင့်၍ မရပါ။" },
  loadFailedText: {
    en: "Please check your internet connection and try again.",
    mm: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
  },
  tryAgain: { en: "Try again", mm: "ထပ်ကြိုးစားရန်" },

  // Review
  reviewTitle: { en: "Check your answers", mm: "သင့်အဖြေများကို ပြန်စစ်ပါ" },
  reviewText: {
    en: "Here is everything you entered. Tap Edit to change a step.",
    mm: "သင်ဖြည့်ထားသမျှ ဤနေရာတွင် ရှိပါသည်။ ပြင်လိုသော အဆင့်ရှိ “ပြင်ရန်” ကို နှိပ်ပါ။",
  },
  edit: { en: "Edit", mm: "ပြင်ရန်" },
  editStep: { en: "Edit {step}", mm: "{step} ကို ပြင်ရန်" },
  updated: { en: "Updated {date}", mm: "{date} တွင် ပြင်ခဲ့သည်" },
  notSavedYet: { en: "Not filled in yet", mm: "မဖြည့်ရသေးပါ" },
  notAnswered: { en: "Not answered", mm: "မဖြေရသေးပါ" },
  treated: { en: "treated now: {answer}", mm: "ယခု ကုသနေမှု: {answer}" },
  stopped: { en: "stopped {year}", mm: "{year} တွင် ရပ်ခဲ့သည်" },
  measured: { en: "measured {date}", mm: "{date} တွင် တိုင်းခဲ့သည်" },
  save: { en: "Save", mm: "သိမ်းမည်" },
  saveFailed: {
    en: "Some answers are not saved yet. Please check your internet connection and try again.",
    mm: "အဖြေအချို့ကို မသိမ်းရသေးပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်ကြိုးစားပါ။",
  },
  doneTitle: { en: "Your health profile is saved", mm: "သင့်ကျန်းမာရေး မှတ်တမ်းကို သိမ်းပြီးပါပြီ" },
  doneText: {
    en: "You can come back and change it at any time.",
    mm: "အချိန်မရွေး ပြန်လာ၍ ပြင်နိုင်ပါသည်။",
  },
  goHome: { en: "Go to Home", mm: "ပင်မစာမျက်နှာသို့" },
  editAgain: { en: "Change answers", mm: "အဖြေများ ပြင်မည်" },

  // Consent switch
  consentTitle: { en: "Use my health profile for advice", mm: "အကြံပြုချက်အတွက် ကျွန်ုပ်၏ ကျန်းမာရေး မှတ်တမ်းကို သုံးပါ" },
  consentText: {
    en: "It is sent to an AI service without your name or email.",
    mm: "သင့်အမည် သို့မဟုတ် အီးမေးလ် မပါဘဲ AI ဝန်ဆောင်မှုသို့ ပို့ပါသည်။",
  },
  consentOn: { en: "On", mm: "ဖွင့်ထားသည်" },
  consentOff: { en: "Off", mm: "ပိတ်ထားသည်" },
  consentOffNote: {
    en: "While this is off, your answers are kept here but never sent.",
    mm: "ပိတ်ထားစဉ် သင့်အဖြေများကို ဤနေရာတွင် သိမ်းထားသော်လည်း မည်သည့်နေရာသို့မျှ မပို့ပါ။",
  },
  consentOnNote: {
    en: "You can turn this off at any time.",
    mm: "အချိန်မရွေး ပြန်ပိတ်နိုင်ပါသည်။",
  },
  consentFailed: {
    en: "Couldn't change this setting. Please try again.",
    mm: "ဤဆက်တင်ကို မပြောင်းနိုင်ပါ။ ထပ်ကြိုးစားပါ။",
  },
};
