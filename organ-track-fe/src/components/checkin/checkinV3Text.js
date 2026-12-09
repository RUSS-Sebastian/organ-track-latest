// Text for the v3 daily check-in page. Language codes: en / mm.
// The Burmese here is drafted without a native speaker: needs native check.

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

export function t(entry, lang, values) {
  const text = entry[lang] ?? entry.en;
  return values ? fill(text, values) : text;
}

export const ciText = {
  eyebrow: { en: "Daily check-in", mm: "နေ့စဉ် စစ်ဆေးမှု" },
  title: { en: "Today's check-in", mm: "ယနေ့ စစ်ဆေးမှု" },
  back: { en: "Back", mm: "နောက်သို့" },
  next: { en: "Next", mm: "ရှေ့သို့" },
  language: { en: "Language", mm: "ဘာသာစကား" },
  loading: { en: "Loading today's questions…", mm: "ယနေ့ မေးခွန်းများကို ဖွင့်နေသည်…" },
  loadError: { en: "We could not load today's questions. Please try again.", mm: "ယနေ့ မေးခွန်းများကို မဖွင့်နိုင်ပါ။ ထပ်ကြိုးစားပါ။" },
  retry: { en: "Try again", mm: "ထပ်ကြိုးစားပါ" },
  step1Title: { en: "How does your body feel today?", mm: "ယနေ့ ခန္ဓာကိုယ် ဘယ်လိုခံစားရလဲ?" },
  step1Calm: { en: "Nothing unusual noticed", mm: "ပုံမှန်မဟုတ်တာ မတွေ့ပါ" },
  step1Off: { en: "Something feels off", mm: "တစ်ခုခု ပုံမှန်မဟုတ်သလို ခံစားရသည်" },
  step1Hint: {
    en: "Choosing \"Something feels off\" opens the list of warning signs.",
    mm: "\"တစ်ခုခု ပုံမှန်မဟုတ်\" ကို ရွေးလျှင် သတိပေး လက္ခဏာစာရင်း ပွင့်ပါမည်။",
  },
  sweepTitle: { en: "Warning signs", mm: "သတိပေး လက္ခဏာများ" },
  sweepPart: { en: "Part {n} of {total}", mm: "အပိုင်း {n} / {total}" },
  sweepLast: { en: "Before you finish", mm: "မပြီးမီ" },
  none: { en: "None of these noticed", mm: "ဒီထဲက ဘာမှ မတွေ့ပါ" },
  noneNote: {
    en: "This list cannot find every illness. If you feel unwell, see a doctor.",
    mm: "ဤစာရင်းဖြင့် ရောဂါအားလုံး မတွေ့နိုင်ပါ။ နေမကောင်းလျှင် ဆရာဝန်နဲ့ ပြပါ။",
  },
  notSure: { en: "Not sure", mm: "မသေချာပါ" },
  skip: { en: "Skip", mm: "ကျော်မည်" },
  privateTitle: { en: "More health questions (optional)", mm: "ကျန်းမာရေး မေးခွန်းများ (ရွေးချယ်ခွင့်)" },
  privateHint: { en: "You can skip these if others can see your screen.", mm: "ဘေးလူ မြင်နိုင်ပါက ကျော်သွားနိုင်ပါသည်။" },
  privateOpen: { en: "Open", mm: "ဖွင့်မည်" },
  privateSkip: { en: "Skip these", mm: "ကျော်မည်" },
  chooseOne: { en: "Choose one answer", mm: "အဖြေတစ်ခု ရွေးပါ" },
  chooseMany: { en: "You can choose more than one", mm: "တစ်ခုထက်ပို၍ ရွေးနိုင်ပါသည်" },
  typeNumber: { en: "Type a number", mm: "ကိန်းဂဏန်း ရိုက်ထည့်ပါ" },
  numberRange: { en: "Between {min} and {max}", mm: "{min} မှ {max} ကြား" },
  numberBad: { en: "Please type a number between {min} and {max}.", mm: "{min} မှ {max} ကြား ကိန်းဂဏန်း ရိုက်ထည့်ပါ။" },
  // Drafted Burmese below needs native check
  counterHint: { en: "Tap − or + to count (0 to {max}).", mm: "− သို့မဟုတ် + ကို နှိပ်၍ ရေတွက်ပါ (၀ မှ {max} အထိ)။" },
  counterMinus: { en: "Decrease {label}", mm: "{label} လျှော့မည်" },
  counterPlus: { en: "Increase {label}", mm: "{label} တိုးမည်" },
  counterValue: { en: "Count for {label}", mm: "{label} အရေအတွက်" },
  bpReading1: { en: "First reading", mm: "ပထမအကြိမ် တိုင်းတာချက်" },
  bpReading2: { en: "Second reading (optional)", mm: "ဒုတိယအကြိမ် တိုင်းတာချက် (ထည့်လိုက)" },
  bpAddReading2: { en: "Add second reading (1–2 min apart)", mm: "ဒုတိယအကြိမ် တိုင်းတာချက် ထည့်မည် (၁-၂ မိနစ်ခြား)" },
  bpHideReading2: { en: "Remove second reading", mm: "ဒုတိယအကြိမ် တိုင်းတာချက် ဖယ်မည်" },
  bpTop: { en: "Top number (systolic)", mm: "အပေါ်သွေး (systolic)" },
  bpBottom: { en: "Bottom number (diastolic)", mm: "အောက်သွေး (diastolic)" },
  bpOrderBad: { en: "Top number must be higher than bottom number.", mm: "အပေါ်သွေးသည် အောက်သွေးထက် မြင့်ရပါမည်။" },
  // Drafted Burmese mood strings below need native check
  moodHint: { en: "Answer both items below, or tap \"Not sure\" or \"Prefer not to answer\".", mm: "အောက်ပါ အချက်နှစ်ခုလုံးကို ဖြေပါ၊ သို့မဟုတ် \"မသေချာပါ\" သို့မဟုတ် \"မဖြေလိုပါ\" ကို နှိပ်ပါ။" },
  preferNotToAnswer: { en: "Prefer not to answer", mm: "မဖြေလိုပါ" },
  moodSupportNote: {
    en: "If life feels heavy or hard to carry, talking with a trusted person, a doctor, or a health worker can help. In an emergency, call 192 or your local charity ambulance, or go to the nearest hospital.",
    mm: "စိတ်ပင်ပန်းနေပါက သို့မဟုတ် ခံစားရခက်နေပါက ယုံကြည်ရသူ၊ ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းနှင့် စကားပြောခြင်းက ကူညီနိုင်ပါသည်။ အရေးပေါ်အခြေအနေတွင် ၁၉၂ သို့မဟုတ် ပရဟိတ လူနာတင်ယာဉ် ခေါ်ဆိုပါ၊ သို့မဟုတ် အနီးဆုံး ဆေးရုံသို့ သွားပါ။",
  },
  questionOf: { en: "Question {n} of {total}", mm: "မေးခွန်း {n} / {total}" },
  needAnswer: { en: "Choose an answer, or tap \"Not sure\".", mm: "အဖြေ ရွေးပါ၊ ဒါမှမဟုတ် \"မသေချာပါ\" ကို နှိပ်ပါ။" },
  submit: { en: "Finish and send", mm: "ပြီးဆုံးပြီး ပို့မည်" },
  sending: { en: "Saving your answers…", mm: "သင့်အဖြေများကို သိမ်းဆည်းနေသည်…" },
  sendError: { en: "We could not save your answers. Please try again.", mm: "သင့်အဖြေများကို မသိမ်းနိုင်ပါ။ ထပ်ကြိုးစားပါ။" },
  badAnswer: { en: "One of your numbers is not allowed. Please check it.", mm: "ဂဏန်းတစ်ခု မမှန်ပါ။ ပြန်စစ်ပါ။" },
  nothingToSend: { en: "Please answer at least one question.", mm: "မေးခွန်းတစ်ခုခု ဖြေပါ။" },
  doneTitle: { en: "Thank you", mm: "ကျေးဇူးတင်ပါသည်" },
  doneText: {
    en: "Your answers are saved. This is not a medical diagnosis.",
    mm: "သင့်အဖြေများ သိမ်းပြီးပါပြီ။ ဤအရာသည် ရောဂါရှာဖွေခြင်း မဟုတ်ပါ။",
  },
  alreadyTitle: { en: "Already done today", mm: "ယနေ့ ပြီးပြီ" },
  alreadyText: {
    en: "You have already sent today's check-in. Come back tomorrow.",
    mm: "ယနေ့ စစ်ဆေးမှုကို ပို့ပြီးပါပြီ။ မနက်ဖြန် ပြန်လာပါ။",
  },
  // Drafted Burmese below needs native check
  editAnswers: { en: "Edit today's answers", mm: "ယနေ့ အဖြေများကို ပြင်မည်" },
  editingBadge: { en: "Editing today's answers", mm: "ယနေ့ အဖြေများကို ပြင်ဆင်နေသည်" },
  revisedTitle: { en: "Answers updated", mm: "သင့်အဖြေများကို ပြင်ဆင်ပြီးပါပြီ" },
  signsTitle: { en: "Signs you told us about", mm: "သင်ပြောခဲ့တဲ့ လက္ခဏာများ" },
  signsHint: { en: "Tell us how each one is now.", mm: "တစ်ခုချင်းစီ အခု ဘယ်လိုရှိလဲ ပြောပြပါ။" },
  signStill: { en: "Still there", mm: "ရှိနေသေးတယ်" },
  signGone: { en: "It went away", mm: "ပျောက်သွားပြီ" },
  signDoctor: { en: "I saw a doctor", mm: "ဆရာဝန်နဲ့ ပြပြီးပြီ" },
  signGoneNote: { en: "Even if it went away, please see a doctor.", mm: "ပျောက်သွားပေမယ့် ဆရာဝန်နဲ့ ပြပါ။" },
  signsContinue: { en: "Continue", mm: "ဆက်သွားမည်" },
  recheckTitle: { en: "Warning signs checked", mm: "သတိပေး လက္ခဏာ စစ်ပြီးပါပြီ" },
  recheckText: {
    en: "Nothing was saved. If you feel very unwell, see a doctor or call for help.",
    mm: "ဘာမျှ မသိမ်းထားပါ။ အလွန်နေမကောင်းလျှင် ဆရာဝန်နဲ့ ပြပါ သို့မဟုတ် အကူအညီ တောင်းပါ။",
  },
  emptyTitle: { en: "Nothing more to ask today", mm: "ယနေ့ ထပ်မေးစရာ မရှိပါ" },
  emptyText: { en: "You can still check for warning signs.", mm: "သတိပေး လက္ခဏာများကို ဆက်စစ်နိုင်ပါသည်။" },
  checkSigns: { en: "Check warning signs", mm: "သတိပေး လက္ခဏာ စစ်မည်" },
  goHome: { en: "Go home", mm: "ပင်မစာမျက်နှာသို့" },
  pregnancyNotice: {
    en: "This app only checks for pre-eclampsia danger signs. It cannot check bleeding, the baby's movement, diabetes or the weeks after birth. See your midwife or doctor for those.",
    mm: "ဤအက်ပ်သည် ကိုယ်ဝန်ဆိပ်ပြင်း (pre-eclampsia) အန္တရာယ်လက္ခဏာများကိုသာ စစ်ပါသည်။ သွေးထွက်ခြင်း၊ ကလေးလှုပ်ခြင်း၊ ဆီးချို၊ မွေးပြီးနောက် ရက်သတ္တပတ်များကို မစစ်နိုင်ပါ။ ယင်းတို့အတွက် သားဖွားဆရာမ သို့မဟုတ် ဆရာဝန်နဲ့ ပြပါ။",
  },
  // needs native check
  pregnancySideSleepTip: {
    en: "From 28 weeks of pregnancy, the safest way to fall asleep is on your side (left or right). If you wake up on your back, do not worry: just turn onto your side before sleeping again.",
    mm: "ကိုယ်ဝန် ၂၈ ပတ်မှစ၍ ဘေးတစ်စောင်း (ဘယ် သို့မဟုတ် ညာ) အိပ်ပျော်ခြင်းက အလုံခြုံဆုံး ဖြစ်ပါသည်။ ပက်လက် နိုးလာပါက စိတ်မပူပါနှင့် — ပြန်မအိပ်မီ ဘေးတစ်စောင်း လှည့်လိုက်ပါ။",
  },
  warnTitle: { en: "Please read this", mm: "ဤအချက်ကို ဖတ်ပါ" },
  warnOther: { en: "Also keep in mind", mm: "ထပ်မံ သတိပြုရန်" },
  warnNone: {
    en: "You did not tick any warning sign. This list cannot find every illness. If you feel unwell, see a doctor.",
    mm: "သတိပေး လက္ခဏာ မရွေးထားပါ။ ဤစာရင်းဖြင့် ရောဂါအားလုံး မတွေ့နိုင်ပါ။ နေမကောင်းလျှင် ဆရာဝန်နဲ့ ပြပါ။",
  },
  warnUnsure: {
    en: "You were not sure about the warning signs. This list cannot find every illness. If you feel unwell, see a doctor.",
    mm: "သတိပေး လက္ခဏာများအကြောင်း မသေချာပါ။ ဤစာရင်းဖြင့် ရောဂါအားလုံး မတွေ့နိုင်ပါ။ နေမကောင်းလျှင် ဆရာဝန်နဲ့ ပြပါ။",
  },
  maskTap: { en: "Needs attention, tap to read", mm: "အာရုံစိုက်ရန် လိုသည်၊ ဖတ်ရန် နှိပ်ပါ" },
  maskShow: { en: "Show the question", mm: "မေးခွန်းကို ပြမည်" },
  maskOn: { en: "Hide private screens", mm: "ကိုယ်ရေးကိုယ်တာ မျက်နှာပြင်များ ဖုံးမည်" },
  maskOff: { en: "Show private screens", mm: "ကိုယ်ရေးကိုယ်တာ မျက်နှာပြင်များ ပြမည်" },
  maskNote: {
    en: "This only hides screens from people nearby. It is not security.",
    mm: "ဤသည်မှာ အနီးရှိလူများ မမြင်စေရန်သာ ဖြစ်ပါသည်။ လုံခြုံရေး မဟုတ်ပါ။",
  },
};

export const unitText = {
  hours: { en: "hours", mm: "နာရီ" },
  glasses: { en: "glasses", mm: "ခွက်" },
  days: { en: "days", mm: "ရက်" },
  quids: { en: "quids", mm: "ယာ" },
  // Drafted Burmese units below need native check
  weeks: { en: "weeks", mm: "ပတ်" },
  portions: { en: "portions", mm: "ပုံ" },
  drinks: { en: "drinks", mm: "ခွက် / ဘူး" },
  items: { en: "items", mm: "လိပ် / ကြိမ်" },
  kg: { en: "kg", mm: "ကီလို (kg)" },
  lb: { en: "lb", mm: "ပေါင် (lb)" },
  cm: { en: "cm", mm: "စင်တီမီတာ (cm)" },
  in: { en: "inches", mm: "လက်မ (in)" },
  "mg/dL": { en: "mg/dL", mm: "mg/dL" },
  "mmol/L": { en: "mmol/L", mm: "mmol/L" },
  mmHg: { en: "mmHg", mm: "mmHg" },
  "%": { en: "%", mm: "%" },
};

// Body areas used by the warning-signs list (the bank gives them in English only).
export const areaText = {
  "Head and brain": { en: "Head and brain", mm: "ဦးခေါင်းနှင့် ဦးနှောက်" },
  "Chest and breathing": { en: "Chest and breathing", mm: "ရင်ဘတ်နှင့် အသက်ရှူခြင်း" },
  "Mouth, throat and neck": { en: "Mouth, throat and neck", mm: "ပါးစပ်၊ လည်ချောင်းနှင့် လည်ပင်း" },
  "Stomach and poo": { en: "Stomach and poo", mm: "အစာအိမ်နှင့် ဝမ်းသွားခြင်း" },
  Pee: { en: "Pee", mm: "ဆီး" },
  "Eyes, skin and swelling": { en: "Eyes, skin and swelling", mm: "မျက်လုံး၊ အရေပြားနှင့် ဖောရောင်ခြင်း" },
  "Whole body": { en: "Whole body", mm: "တစ်ကိုယ်လုံး" },
  Pregnancy: { en: "Pregnancy", mm: "ကိုယ်ဝန်" },
};
