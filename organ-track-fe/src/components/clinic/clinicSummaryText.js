// Bilingual text and translation helpers for /clinic-summary. Codes: en / mm.
// Drafted Burmese below needs native check.
import { content } from "../landing/content.js";
import { organKey } from "../questions/organKeys.js";
import { STEPS } from "../healthProfile/profileSchema.js";

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

export function csTr(entry, lang, values) {
  const text = entry?.[lang] ?? entry?.en ?? "";
  return values ? fill(text, values) : text;
}

export const csText = {
  eyebrow: { en: "Doctor visit", mm: "ဆေးခန်းပြသရန်" },
  title: { en: "Summary for your doctor", mm: "ဆရာဝန်အား ပြသရန် အကျဉ်းချုပ်" },
  subtitle: {
    en: "Your self-reported background, warning signs, readings, and daily habits in one view.",
    mm: "သင်ကိုယ်တိုင် ဖြည့်သွင်းထားသော ကျန်းမာရေး နောက်ခံ၊ သတိပေး လက္ခဏာများ၊ တိုင်းတာချက်များနှင့် နေ့စဉ် အလေ့အထများကို တစ်နေရာတည်းတွင် ကြည့်နိုင်ပါသည်။",
  },
  back: { en: "Back", mm: "နောက်သို့" },
  language: { en: "Language", mm: "ဘာသာစကား" },
  daysLabel: { en: "{n} days", mm: "{n} ရက်" },
  daysAria: { en: "Summary time range", mm: "အကျဉ်းချုပ် ကာလ" },
  print: { en: "Print / Save PDF", mm: "ပုံနှိပ်မည် / PDF သိမ်းမည်" },
  checkInDays: {
    en: "Checked in {n} of {days} days",
    mm: "{days} ရက်အနက် {n} ရက် စစ်ဆေးထားသည်",
  },
  disclaimer: {
    en: "Not a medical diagnosis — a summary of self-reported habits and readings to show your doctor or health worker.",
    mm: "ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ — ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းအား ပြသရန် မိမိကိုယ်တိုင် ဖြည့်သွင်းထားသော အလေ့အထနှင့် တိုင်းတာချက်များ အကျဉ်းချုပ်သာ ဖြစ်ပါသည်။",
  },
  loading: { en: "Loading your doctor summary…", mm: "ဆရာဝန်အား ပြသရန် အကျဉ်းချုပ်ကို ဖွင့်နေသည်…" },
  errorTitle: { en: "We couldn't load your doctor summary.", mm: "ဆရာဝန်အား ပြသရန် အကျဉ်းချုပ်ကို ဖွင့်၍ မရပါ။" },
  errorText: {
    en: "Please check your internet connection and try again.",
    mm: "အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  privateReveal: { en: "Private item — tap to reveal", mm: "ကိုယ်ရေးကိုယ်တာ အချက် — ကြည့်ရန် နှိပ်ပါ" },
  privateOrgan: { en: "Private organ", mm: "ကိုယ်ရေးကိုယ်တာ ကိုယ်အင်္ဂါ" },
  privateNote: {
    en: "Privacy mask is on. Sensitive items stay hidden until tapped.",
    mm: "ကိုယ်ရေးကိုယ်တာ ဖုံးကွယ်မှု ဖွင့်ထားပါသည်။ ထိလွယ်ရှလွယ် အချက်များကို နှိပ်မှ ပြပါမည်။",
  },
  printMaskTitle: { en: "Show private items on printout?", mm: "ပုံနှိပ်စာရွက်တွင် ကိုယ်ရေးကိုယ်တာ အချက်များ ထည့်မလား။" },
  printMaskText: {
    en: "Privacy mask is currently hiding sensitive signs or habits. Do you want to reveal them so your doctor sees the full picture?",
    mm: "လက်ရှိတွင် ကိုယ်ရေးကိုယ်တာ ဖုံးကွယ်မှု ဖွင့်ထားပါသည်။ ဆရာဝန်အား အပြည့်အစုံ ပြသနိုင်ရန် ဖော်ပြပြီး ပုံနှိပ်/သိမ်းမလား။",
  },
  printShowAll: { en: "Show all & print", mm: "အားလုံးဖော်ပြပြီး ပုံနှိပ်မည်" },
  printKeepHidden: { en: "Keep hidden & print", mm: "ဖုံးကွယ်ထား၍ ပုံနှိပ်မည်" },
  printCancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },

  // Section headings
  backgroundTitle: { en: "Patient background", mm: "လူနာ ကျန်းမာရေး နောက်ခံ" },
  warningsTitle: { en: "Open & recent warning signs", mm: "လက်ရှိနှင့် မကြာသေးမီက သတိပေး လက္ခဏာများ" },
  measurementsTitle: { en: "Measurements & mood screenings", mm: "တိုင်းတာချက်များနှင့် စိတ်ကျန်းမာရေး စစ်ဆေးမှုများ" },
  habitsTitle: { en: "Habit build-up", mm: "အလေ့အထ စုစည်းမှု" },

  // Patient background subsections
  age: { en: "Age", mm: "အသက်" },
  years: { en: "{n} years", mm: "{n} နှစ်" },
  gender: { en: "Gender", mm: "လိင်" },
  genderValues: {
    male: { en: "Male", mm: "ကျား" },
    female: { en: "Female", mm: "မ" },
  },
  pregnant: { en: "Pregnant", mm: "ကိုယ်ဝန်" },
  yes: { en: "Yes", mm: "ရှိသည်" },
  pregnantWithWeeks: { en: "Yes ({n} weeks)", mm: "ရှိသည် ({n} ပတ်)" },
  conditions: { en: "Conditions", mm: "ရောဂါအခြေအနေများ" },
  medicines: { en: "Medicines", mm: "သောက်နေသော ဆေးများ" },
  allergies: { en: "Allergies", mm: "ဓာတ်မတည့်မှုများ" },
  removedOrgans: { en: "Removed organs", mm: "ခွဲထုတ်ထားသော အင်္ဂါများ" },
  noneReported: { en: "None reported", mm: "ဖော်ပြထားခြင်း မရှိပါ" },
  notRecorded: { en: "Not recorded", mm: "မှတ်တမ်းမရှိပါ" },
  noProfileTitle: { en: "Health profile not filled in yet", mm: "ကျန်းမာရေး မှတ်တမ်း မဖြည့်ရသေးပါ" },
  noProfileText: {
    en: "Add your background (conditions, medicines, allergies, operations) so your doctor can see it at a glance.",
    mm: "ဆရာဝန်က တစ်ချက်တည်း ကြည့်နိုင်စေရန် သင့်ရောဂါများ၊ ဆေးများ၊ ဓာတ်မတည့်မှုများနှင့် ခွဲစိတ်မှုများကို ဖြည့်သွင်းပါ။",
  },
  fillProfile: { en: "Fill in health profile", mm: "ကျန်းမာရေး မှတ်တမ်း ဖြည့်မည်" },
  medicineBagsBanner: {
    en: "Please bring your actual medicine packets / bags to the clinic",
    mm: "ဆေးခန်းသွားသည့်အခါ သောက်နေသော ဆေးထုပ်များ / ဆေးစပ်များကို ယူဆောင်သွားပါ",
  },
  privateMedicine: {
    en: "Private medicine — tap to reveal",
    mm: "ကိုယ်ရေးကိုယ်တာ ဆေး — ကြည့်ရန် နှိပ်ပါ",
  },
  privateCondition: {
    en: "Private condition — tap to reveal",
    mm: "ကိုယ်ရေးကိုယ်တာ ရောဂါအခြေအနေ — ကြည့်ရန် နှိပ်ပါ",
  },
  privatePregnancy: {
    en: "Personal health status — tap to reveal",
    mm: "ကိုယ်ရေးကိုယ်တာ ကျန်းမာရေး အခြေအနေ — ကြည့်ရန် နှိပ်ပါ",
  },
  lastUpdated: {
    en: "Last updated: {date}",
    mm: "နောက်ဆုံးပြင်ဆင်သည့်ရက် - {date}",
  },
  mayNeedUpdating: {
    en: "May need updating",
    mm: "ပြန်လည်စစ်ဆေးရန် လိုနိုင်သည်",
  },

  // Open signs & warning levels
  openSignsSub: { en: "Open signs being followed", mm: "ဆက်လက် စောင့်ကြည့်နေသော လက္ခဏာများ" },
  recentWarningsSub: { en: "Recent warning signs", mm: "မကြာသေးမီက သတိပေး လက္ခဏာများ" },
  recentSymptomChecksSub: { en: "Recent symptom checks", mm: "မကြာသေးမီက လက္ခဏာ စစ်ဆေးမှုများ" },
  symptomCheckResolved: { en: "Saw a doctor", mm: "ဆရာဝန်နှင့် ပြပြီး" },
  openedOn: { en: "Opened {date}", mm: "{date} တွင် စတင်" },
  snoozeButton: {
    en: "Discussed with doctor (snooze 30 days)",
    mm: "ဆရာဝန်နှင့် ဆွေးနွေးပြီး (ရက် ၃၀ ခဏဖယ်ထားမည်)",
  },
  snoozing: { en: "Updating…", mm: "သိမ်းဆည်းနေသည်…" },
  snoozeError: {
    en: "Could not update this sign. Please try again.",
    mm: "ဤလက္ခဏာကို မပြင်နိုင်ပါ။ ထပ်ကြိုးစားပါ။",
  },
  snoozedCountNote: {
    en: "{n} snoozed after doctor discussion",
    mm: "ဆရာဝန်နှင့် ဆွေးနွေးပြီး ခဏဖယ်ထားသည် {n} ခု",
  },
  signStatus: {
    active: { en: "Active", mm: "လက်ရှိ ရှိနေ" },
    fever_watch: { en: "Fever watch", mm: "အဖျား စောင့်ကြည့်" },
  },
  warningLevels: {
    emergency_now: { en: "Emergency now", mm: "ချက်ချင်း အရေးပေါ်" },
    urgent_today: { en: "See a doctor today", mm: "ယနေ့ ဆရာဝန်နှင့် ပြပါ" },
    within_2_days: { en: "Within 2 days", mm: "၂ ရက်အတွင်း ပြပါ" },
    within_2_weeks: { en: "Within 2 weeks", mm: "၂ ပတ်အတွင်း ပြပါ" },
    see_soon: { en: "See a doctor soon", mm: "မကြာမီ ဆရာဝန်နှင့် ပြပါ" },
    watch: { en: "Watch", mm: "စောင့်ကြည့်ရန်" },
  },
  emptyWarnings: {
    en: "No recent warning signs recorded in this period.",
    mm: "ဤကာလအတွင်း သတိပေး လက္ခဏာ မှတ်တမ်း မရှိပါ။",
  },

  // Measurements & mood
  bp: { en: "Blood pressure", mm: "သွေးပေါင်ချိန်" },
  sugar: { en: "Blood sugar", mm: "သွေးတွင်းသကြား" },
  hba1c: { en: "HbA1c", mm: "HbA1c (၃ လ ပျမ်းမျှ)" },
  weight: { en: "Weight", mm: "ကိုယ်အလေးချိန်" },
  waist: { en: "Waist", mm: "ခါးလုံးပတ်" },
  adherenceTitle: {
    en: "Regular medicines",
    mm: "ပုံမှန်သောက်ဆေး စွဲမြဲမှု",
  },
  adherenceCount: {
    en: "Taken {taken} of {answered} answered days",
    mm: "ဖြေဆိုသည့် {answered} ရက်အနက် {taken} ရက် သောက်ခဲ့သည်",
  },
  sparklineLatest: { en: "Latest", mm: "နောက်ဆုံး" },
  sparklineVsPrev: { en: "vs previous", mm: "ယခင်တိုင်းတာမှုနှင့် နှိုင်းယှဉ်လျှင်" },
  sparklineNoChange: { en: "No change vs previous", mm: "ယခင်တိုင်းတာမှုနှင့် အပြောင်းအလဲ မရှိပါ" },
  sparklineSingle: { en: "1 reading recorded", mm: "တိုင်းတာမှု ၁ ကြိမ် မှတ်တမ်းရှိသည်" },
  sparklineReadings: { en: "{n} readings", mm: "တိုင်းတာမှု {n} ကြိမ်" },
  sparklineSystolic: { en: "Top (systolic)", mm: "အပေါ်သွေး" },
  sparklineDiastolic: { en: "Bottom (diastolic)", mm: "အောက်သွေး" },
  sparklineAria: {
    en: "{title} trend across {n} readings. Latest: {latest}. {delta}.",
    mm: "{title} တိုင်းတာမှု {n} ကြိမ်၏ လမ်းကြောင်း။ နောက်ဆုံး - {latest}။ {delta}။",
  },
  moodSub: { en: "Mood screenings", mm: "စိတ်ကျန်းမာရေး စစ်ဆေးမှုများ" },
  elevatedMoodBadge: { en: "Book a visit soon", mm: "မကြာမီ ဆရာဝန်နှင့် တွေ့ဆုံပါ" },
  emptyMeasurements: {
    en: "No measurements recorded in this period.",
    mm: "ဤကာလအတွင်း တိုင်းတာချက် မှတ်တမ်း မရှိပါ။",
  },

  // Habits
  watchHabits: { en: "Habits to watch", mm: "သတိထားရန် အလေ့အထများ" },
  helpingHabits: { en: "Helping habits", mm: "အကျိုးပြု အလေ့အထများ" },
  emptyWatchHabits: {
    en: "No habits to watch recorded in this period.",
    mm: "ဤကာလအတွင်း သတိထားရန် အလေ့အထ မှတ်တမ်း မရှိပါ။",
  },
  emptyHelpingHabits: {
    en: "No helping habits recorded in this period.",
    mm: "ဤကာလအတွင်း အကျိုးပြု အလေ့အထ မှတ်တမ်း မရှိပါ။",
  },
  emptyHabits: {
    en: "Not enough daily check-ins in this period to list habit build-up.",
    mm: "ဤကာလအတွင်း အလေ့အထ စုစည်းမှု ဖော်ပြရန် နေ့စဉ် စစ်ဆေးမှု မလုံလောက်သေးပါ။",
  },

  // Home / Settings entry labels
  entryLabel: { en: "Show at clinic", mm: "ဆေးခန်းတွင် ပြသရန်" },
  entryHint: {
    en: "30-day summary for your doctor",
    mm: "ဆရာဝန်အား ပြသရန် ရက် ၃၀ အကျဉ်းချုပ်",
  },
};

// Build lookup tables from profileSchema.js + HealthProfileSummary strings.
const PROFILE_LABEL_LOOKUP = (() => {
  const map = new Map();
  const add = (key, label) => {
    if (!key || !label) return;
    const norm = String(key).trim().toLowerCase();
    if (!map.has(norm)) map.set(norm, label);
    const spaced = norm.replace(/_/g, " ");
    if (!map.has(spaced)) map.set(spaced, label);
  };

  for (const step of STEPS) {
    for (const item of step.items ?? []) {
      if (item.label) {
        add(item.key, item.label);
        add(item.label.en, item.label);
      }
      for (const opt of item.options ?? []) {
        if (opt.label) {
          add(opt.key, opt.label);
          add(opt.label.en, opt.label);
        }
      }
    }
  }

  // Exact lowercase strings emitted by HealthProfileSummary.php when not identical to schema labels
  const extra = {
    "other condition": { en: "Other condition", mm: "အခြား ရောဂါအခြေအနေ" },
    "gastritis or stomach ulcer": { en: "Gastritis or stomach ulcer", mm: "အစာအိမ်ရောင်ခြင်း သို့မဟုတ် အစာအိမ်အနာ" },
    "blood pressure": { en: "Blood pressure medicine", mm: "သွေးတိုးဆေး" },
    cholesterol: { en: "Cholesterol medicine", mm: "ကိုလက်စထရော လျှော့ဆေး" },
    thyroid: { en: "Thyroid medicine", mm: "သိုင်းရွိုက်ဆေး" },
    "sleep or mental health medicine": { en: "Sleep or mental-health medicine", mm: "အိပ်ဆေး သို့မဟုတ် စိတ်ကျန်းမာရေး ဆေး" },
    "medicines taken without knowing what they are for": {
      en: "Medicines taken without knowing what they are for",
      mm: "ဆေးသောက်နေသော်လည်း ဘာအတွက်မှန်း မသိပါ",
    },
    "sulfa drugs": { en: "Sulfa medicines", mm: "ဆာလ်ဖာ ဆေးများ" },
    "other medicine": { en: "Other medicine", mm: "အခြားဆေး" },
    "something else": { en: "Something else", mm: "အခြား" },
    "one kidney": { en: "A kidney (one)", mm: "ကျောက်ကပ် (တစ်ခု)" },
    "uterus or ovaries": { en: "Womb and/or ovaries", mm: "သားအိမ် နှင့်/သို့မဟုတ် သားဥအိမ်" },
    "part of stomach or bowel": { en: "Part of stomach or bowel", mm: "အစာအိမ် သို့မဟုတ် အူ၏ တစ်စိတ်တစ်ပိုင်း" },
  };
  for (const [k, v] of Object.entries(extra)) add(k, v);

  return map;
})();

const ORGAN_KEY_ALIASES = {
  gallbladder: "gallBladder",
  "gall bladder": "gallBladder",
  bloodvessels: "bloodVessels",
  "blood vessels": "bloodVessels",
  mouthandteeth: "mouthAndTeeth",
};

/** Translate an organ name via landing content's organ name map, falling back to original. */
export function translateOrganName(name, lang) {
  if (!name) return "";
  const raw = String(name).trim();
  const lower = raw.toLowerCase();
  const camel = ORGAN_KEY_ALIASES[lower] ?? organKey(raw);
  const names = content[lang === "mm" ? "mm" : "en"]?.organs?.names ?? {};
  if (names[camel]) return names[camel];
  const fromProfile = PROFILE_LABEL_LOOKUP.get(lower);
  if (fromProfile) return fromProfile[lang] ?? fromProfile.en;
  return raw;
}

/** Translate a condition, medicine, or allergy label with graceful fallback. */
export function translateProfileItem(value, lang) {
  if (!value) return "";
  const raw = String(value).trim();
  const hit = PROFILE_LABEL_LOOKUP.get(raw.toLowerCase());
  if (hit) return hit[lang] ?? hit.en;
  return raw;
}
