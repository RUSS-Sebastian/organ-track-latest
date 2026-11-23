// Text for the Home page. Codes: en / mm. Status words match the rest of the app.

// API status text -> style key used by the shared status colours.
export const STATUS_KEY = { Good: "good", Moderate: "moderate", "Needs Attention": "attention" };

export const hText = {
  googleLinked: {
    en: "Your account is now connected to Google. From now on, sign in with the Google button.",
    mm: "သင့်အကောင့်ကို Google နှင့် ချိတ်ဆက်ပြီးပါပြီ။ ယခုမှစ၍ Google ခလုတ်ဖြင့် အကောင့်ဝင်ပါ။",
  },
  dismiss: { en: "Dismiss this message", mm: "ဤစာကို ပိတ်ရန်" },
  greeting: {
    morning: { en: "Good morning", mm: "မင်္ဂလာရှိသော နံနက်ခင်းပါ" },
    afternoon: { en: "Good afternoon", mm: "မင်္ဂလာရှိသော နေ့လယ်ခင်းလေးဖြစ်ပါစေ" },
    evening: { en: "Good evening", mm: "မင်္ဂလာရှိသော ညနေခင်းလေးဖြစ်ပါစေ" },
    night: { en: "Good night", mm: "ကောင်းသော ညချမ်းလေးဖြစ်ပါစေ" },
  },
  subtitle: {
    en: "Track today's habits and see how they affect your organs.",
    mm: "ယနေ့ပြုလုပ်သည့် အလေ့အကျင့်များကို မှတ်တမ်းတင်ပြီး ၎င်းတို့က သင့်ကိုယ်တွင်းအင်္ဂါများကို မည်သို့သက်ရောက်မှုရှိသည်ကို ကြည့်ရှုလိုက်ပါ။",
  },
  checkinTitle: { en: "Today's check-in", mm: "ယနေ့ စစ်ဆေးမှု" },
  checkinTodo: {
    en: "Answer today's questions to update your organ scores.",
    mm: "သင့်ကိုယ်အင်္ဂါ ရမှတ်များ အပ်ဒိတ်ဖြစ်ရန် ယနေ့ မေးခွန်းများကို ဖြေဆိုပါ။",
  },
  checkinDone: {
    en: "Done for today. Your next check-in opens at midnight.",
    mm: "ယနေ့အတွက် ပြီးပါပြီ။ နောက်ထပ် စစ်ဆေးမှုကို ညသန်းခေါင်တွင် ပြန်ဖွင့်ပါမည်။",
  },
  checkinDoneBadge: { en: "Done", mm: "ပြီးပါပြီ" },
  start: { en: "Start check-in", mm: "စစ်ဆေးမှု စတင်ရန်" },
  openCheckin: { en: "Open check-in", mm: "စစ်ဆေးမှုသို့" },
  overviewTitle: { en: "Your organ health", mm: "သင့်ကိုယ်တွင်းအင်္ဂါများ၏ ကျန်းမာရေးအခြေအနေ" },
  updated: { en: "Last updated {date}", mm: "နောက်ဆုံး အပ်ဒိတ် {date}" },
  updatedToday: { en: "Updated today", mm: "ယနေ့ အပ်ဒိတ်လုပ်ထားသည်" },
  attentionOne: {
    en: "1 organ needs attention. Tap it to see what affects it and what you can do.",
    mm: "ကိုယ်အင်္ဂါ ၁ ခု သတိထားရန် လိုအပ်ပါသည်။ သက်ရောက်စေသည့် အရာများနှင့် လုပ်ဆောင်နိုင်သည်များကို ကြည့်ရန် နှိပ်ပါ။",
  },
  attentionMany: {
    en: "{n} organs need attention. Tap one to see what affects it and what you can do.",
    mm: "ကိုယ်အင်္ဂါ {n} ခု သတိထားရန် လိုအပ်ပါသည်။ သက်ရောက်စေသည့် အရာများနှင့် လုပ်ဆောင်နိုင်သည်များကို ကြည့်ရန် နှိပ်ပါ။",
  },
  moderateOnly: {
    en: "Some organs are moderate. Small changes to your habits can help.",
    mm: "ကိုယ်အင်္ဂါအချို့ ပုံမှန်အဆင့်တွင် ရှိပါသည်။ အလေ့အထ အနည်းငယ် ပြောင်းလဲခြင်းက အထောက်အကူ ဖြစ်စေနိုင်ပါသည်။",
  },
  allGood: {
    en: "All your organs are in good shape. Keep up your habits!",
    mm: "သင့်ကိုယ်အင်္ဂါအားလုံး ကောင်းမွန်ပါသည်။ ကောင်းသော အလေ့အထများကို ဆက်ထိန်းထားပါ!",
  },
  allOrgans: { en: "All organs", mm: "ကိုယ်အင်္ဂါအားလုံး" },
  filterLabel: { en: "Show organs", mm: "ကိုယ်အင်္ဂါများကို စစ်ထုတ်ရန်" },
  all: { en: "All", mm: "အားလုံး" },
  filterEmpty: { en: "No organs in this group.", mm: "ဤအုပ်စုတွင် ကိုယ်အင်္ဂါ မရှိပါ။" },
  outOf: { en: "/100", mm: "/၁၀၀" },
  organAria: { en: "{name}: {status}, score {score}. Open details.", mm: "{name}: {status}၊ ရမှတ် {score}။ အသေးစိတ် ကြည့်ရန်။" },
  emptyTitle: { en: "Your organ health will appear here", mm: "သင့်ကိုယ်အင်္ဂါ ကျန်းမာရေး ဤနေရာတွင် ပေါ်လာပါမည်" },
  emptyText: {
    en: "Complete your first daily check-in to see results for your organs.",
    mm: "သင့်ကိုယ်အင်္ဂါများ၏ ရလဒ်များကို ကြည့်ရန် ပထမဆုံး နေ့စဉ် စစ်ဆေးမှုကို ပြုလုပ်ပါ။",
  },
  preparingTitle: { en: "Your first report is being prepared", mm: "သင့်ပထမဆုံး အစီရင်ခံစာကို ပြင်ဆင်နေပါသည်" },
  preparingText: {
    en: "You can follow its progress in the small circle on your screen. Your results will appear here when it is ready.",
    mm: "ဖန်သားပြင်ပေါ်ရှိ စက်ဝိုင်းငယ်တွင် တိုးတက်မှုကို ကြည့်နိုင်ပါသည်။ အဆင်သင့်ဖြစ်သည့်အခါ ရလဒ်များ ဤနေရာတွင် ပေါ်လာပါမည်။",
  },
  errorTitle: { en: "We couldn't load your organ health.", mm: "သင့်ကိုယ်အင်္ဂါ ကျန်းမာရေးကို ဖွင့်၍ မရပါ။" },
  errorText: {
    en: "Please check your internet connection and try again.",
    mm: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  disclaimer: {
    en: "Scores are a wellness guide from your answers, not a medical diagnosis.",
    mm: "ရမှတ်များသည် သင့်အဖြေများမှ ကျန်းမာရေး လမ်းညွှန်ချက်သာ ဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။",
  },
  loading: { en: "Loading your organ health…", mm: "သင့်ကိုယ်အင်္ဂါ ကျန်းမာရေးကို ဖွင့်နေသည်…" },

  // An organ the user says was taken out (health profile, operations step).
  removed: { en: "Removed (operation)", mm: "ခွဲထုတ်ထားသည် (ခွဲစိတ်မှု)" },
  removedAria: { en: "{name}: removed in an operation. Open details.", mm: "{name}: ခွဲစိတ်၍ ခွဲထုတ်ထားသည်။ အသေးစိတ် ကြည့်ရန်။" },

  // Health profile reminders (one slot; the API decides which one).
  reminder: {
    start: {
      title: { en: "Add your health profile", mm: "သင့်ကျန်းမာရေး မှတ်တမ်းကို ဖြည့်ပါ" },
      text: {
        en: "Tell us about illnesses, medicines and operations, so advice fits you better. Every question is optional.",
        mm: "ရောဂါများ၊ သောက်နေသောဆေးများနှင့် ခွဲစိတ်မှုများအကြောင်း ပြောပြပါ။ သင့်အတွက် ပိုသင့်တော်သော အကြံပြုချက် ရစေပါမည်။ မေးခွန်းတိုင်းကို ဖြေရန် မလိုအပ်ပါ။",
      },
      action: { en: "Open", mm: "ဖွင့်မည်" },
    },
    review: {
      title: { en: "Is your health profile still right?", mm: "သင့်ကျန်းမာရေး မှတ်တမ်း မှန်နေဆဲလား။" },
      text: {
        en: "It has been 3 months since you last changed it. A quick check keeps your advice right for you.",
        mm: "နောက်ဆုံး ပြင်ခဲ့သည်မှာ ၃ လ ရှိပါပြီ။ ခဏ ပြန်စစ်ပေးခြင်းဖြင့် အကြံပြုချက်များ သင့်အတွက် မှန်ကန်နေစေပါမည်။",
      },
      action: { en: "Review", mm: "ပြန်စစ်မည်" },
    },
    pregnancy: {
      title: { en: "Are you still pregnant?", mm: "ကိုယ်ဝန် ရှိနေဆဲလား။" },
      text: {
        en: "The due date in your health profile has passed. Please update it, so advice stays right for you.",
        mm: "သင့်ကျန်းမာရေး မှတ်တမ်းရှိ မွေးဖွားမည့်ရက် ကျော်လွန်သွားပါပြီ။ အကြံပြုချက်များ မှန်ကန်နေစေရန် ပြင်ပေးပါ။",
      },
      action: { en: "Update", mm: "ပြင်မည်" },
    },
  },
  reminderDismiss: { en: "Dismiss", mm: "ပိတ်မည်" },
};

const MY_MONTHS = ["ဇန်နဝါရီ", "ဖေဖော်ဝါရီ", "မတ်", "ဧပြီ", "မေ", "ဇွန်", "ဇူလိုင်", "ဩဂုတ်", "စက်တင်ဘာ", "အောက်တိုဘာ", "နိုဝင်ဘာ", "ဒီဇင်ဘာ"];
const MY_WEEKDAYS = ["တနင်္ဂနွေ", "တနင်္လာ", "အင်္ဂါ", "ဗုဒ္ဓဟူး", "ကြာသပတေး", "သောကြာ", "စနေ"];
const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];
const myNum = (n) => String(n).replace(/[0-9]/g, (d) => MY_DIGITS[d]);

/** "Saturday, 21 November" / "စနေ၊ နိုဝင်ဘာ ၂၁" */
export function formatLongDate(date, lang) {
  if (lang === "mm") return `${MY_WEEKDAYS[date.getDay()]}၊ ${MY_MONTHS[date.getMonth()]} ${myNum(date.getDate())}`;
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(date);
}

/** "20 Nov" / "နိုဝင်ဘာ ၂၀" from a YYYY-MM-DD string. */
export function formatShortDate(ymd, lang) {
  const [y, m, d] = ymd.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  if (lang === "mm") return `${MY_MONTHS[date.getMonth()]} ${myNum(date.getDate())}`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(date);
}

/** Morning 5–12, afternoon 12–17, evening 17–21, night otherwise. */
export function greetingKey(hour) {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}
