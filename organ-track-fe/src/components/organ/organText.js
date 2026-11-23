// Text for the organ details page (/each-organ/:organId). Codes: en / mm.
// The AI-written report sentences themselves come from the API in English.

export const oText = {
  back: { en: "Back", mm: "နောက်သို့" },
  eyebrow: { en: "Organ details", mm: "ကိုယ်အင်္ဂါ အသေးစိတ်" },
  scoreLabel: { en: "Score", mm: "ရမှတ်" },
  reportFor: { en: "Report for {date}", mm: "{date} အစီရင်ခံစာ" },
  previousDay: { en: "Previous day", mm: "ယခင်နေ့" },
  nextDay: { en: "Next day", mm: "နောက်နေ့" },
  pickDate: { en: "Choose a date", mm: "ရက်စွဲ ရွေးရန်" },
  latest: { en: "Latest", mm: "နောက်ဆုံး" },
  noReportTitle: { en: "No report for this day", mm: "ဤနေ့အတွက် အစီရင်ခံစာ မရှိပါ" },
  noReportText: {
    en: "There is no daily check-in result for this date. Choose another day, or open your latest report.",
    mm: "ဤရက်စွဲအတွက် နေ့စဉ် စစ်ဆေးမှု ရလဒ် မရှိပါ။ အခြားနေ့ကို ရွေးပါ သို့မဟုတ် နောက်ဆုံး အစီရင်ခံစာကို ဖွင့်ပါ။",
  },
  latestScore: { en: "Latest score: {score}", mm: "နောက်ဆုံး ရမှတ်- {score}" },
  noDataTitle: { en: "No results for this organ yet", mm: "ဤကိုယ်အင်္ဂါအတွက် ရလဒ် မရှိသေးပါ" },
  noDataText: {
    en: "Complete a daily check-in to see this organ's score and advice.",
    mm: "ဤကိုယ်အင်္ဂါ၏ ရမှတ်နှင့် အကြံပြုချက်များကို ကြည့်ရန် နေ့စဉ် စစ်ဆေးမှုကို ပြုလုပ်ပါ။",
  },
  startCheckin: { en: "Start check-in", mm: "စစ်ဆေးမှု စတင်ရန်" },
  trendTitle: { en: "Score trend", mm: "ရမှတ် ပြောင်းလဲမှု" },
  ranges: {
    week: { en: "Week", mm: "အပတ်" },
    month: { en: "Month", mm: "လ" },
    year: { en: "Year", mm: "နှစ်" },
  },
  legendCurrent: {
    week: { en: "This week", mm: "ဤအပတ်" },
    month: { en: "This month", mm: "ဤလ" },
    year: { en: "This year", mm: "ဤနှစ်" },
  },
  legendPrevious: {
    week: { en: "Last week", mm: "ယခင်အပတ်" },
    month: { en: "Last month", mm: "ယခင်လ" },
    year: { en: "Last year", mm: "ယခင်နှစ်" },
  },
  average: { en: "Average", mm: "ပျမ်းမျှ" },
  vsPrevious: { en: "{diff} vs {period}", mm: "{period}ထက် {diff}" },
  sameAsPrevious: { en: "Same as {period}", mm: "{period}နှင့် အတူတူ" },
  checkins: { en: "Check-ins", mm: "စစ်ဆေးမှု အကြိမ်" },
  best: { en: "Highest", mm: "အမြင့်ဆုံး" },
  noScores: { en: "No scores in this period yet.", mm: "ဤကာလတွင် ရမှတ် မရှိသေးပါ။" },
  chartLoadError: { en: "The chart could not be loaded.", mm: "ဇယားကို ဖွင့်၍ မရပါ။" },
  chartAria: {
    en: "Score trend for {period}: average {avg}.",
    mm: "{period} ရမှတ် ပြောင်းလဲမှု- ပျမ်းမျှ {avg}။",
  },
  bandGood: { en: "Good", mm: "ကောင်းမွန်" },
  helped: { en: "What helped", mm: "အကျိုးပြုခဲ့သည်များ" },
  hurt: { en: "What hurt", mm: "ထိခိုက်စေခဲ့သည်များ" },
  watch: { en: "Things to watch", mm: "သတိပြုရန်" },
  todo: { en: "What you can do", mm: "လုပ်ဆောင်နိုင်သည်များ" },
  nothingNoted: { en: "Nothing noted for this day.", mm: "ဤနေ့အတွက် မှတ်ချက် မရှိပါ။" },
  aiNote: {
    en: "Written by AI from your answers. A wellness guide, not a medical diagnosis — see a doctor if you are unwell.",
    mm: "သင့်အဖြေများမှ AI ရေးသားထားခြင်း ဖြစ်ပါသည်။ ကျန်းမာရေး လမ်းညွှန်သာ ဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ — နေမကောင်းပါက ဆရာဝန်နှင့် ပြသပါ။",
  },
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
    en: "Your health profile says this organ was removed in an operation, so it gets no score, chart or advice. If this is wrong, change it in your health profile.",
    mm: "ဤကိုယ်အင်္ဂါကို ခွဲစိတ်၍ ခွဲထုတ်ထားကြောင်း သင့်ကျန်းမာရေး မှတ်တမ်းတွင် ဖော်ပြထားသဖြင့် ရမှတ်၊ ဇယားနှင့် အကြံပြုချက် မပြပါ။ မှားနေပါက ကျန်းမာရေး မှတ်တမ်းတွင် ပြင်ပါ။",
  },
  removedEdit: { en: "Open health profile", mm: "ကျန်းမာရေး မှတ်တမ်း ဖွင့်မည်" },
};

// Short month names for chart labels.
export const MONTHS_SHORT = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  mm: ["ဇန်", "ဖေ", "မတ်", "ဧ", "မေ", "ဇွန်", "ဇူ", "ဩ", "စက်", "အောက်", "နို", "ဒီ"],
};

/** Score -> status key, same thresholds as the API (75 / 60). */
export function statusForScore(score) {
  if (score >= 75) return "good";
  if (score >= 60) return "moderate";
  return "attention";
}

/** Local YYYY-MM-DD. */
export function ymd(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** YYYY-MM-DD -> local Date at midnight. */
export function parseYmd(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(value, days) {
  const date = parseYmd(value);
  date.setDate(date.getDate() + days);
  return ymd(date);
}
