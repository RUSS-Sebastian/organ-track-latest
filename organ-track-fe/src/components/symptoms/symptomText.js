// Text for the symptom checker page (/track). Codes: en / mm.
import { formatNumber } from "../landing/content";
import { formatShortDate } from "../home/homeText";

export const sText = {
  title: { en: "Symptom checker", mm: "ရောဂါလက္ခဏာ စစ်ဆေးခြင်း" },
  subtitle: {
    en: "Not feeling well? Tell us what you notice and get guidance on what to do next.",
    mm: "နေမကောင်းဖြစ်နေပါသလား။ သင်သတိထားမိသည်များကို ပြောပြပြီး နောက်ထပ် ဘာလုပ်သင့်သည်ကို လမ်းညွှန်ချက် ရယူပါ။",
  },

  howTitle: { en: "How it works", mm: "အသုံးပြုပုံ" },
  steps: [
    {
      title: { en: "Choose the organ", mm: "ကိုယ်အင်္ဂါကို ရွေးပါ" },
      text: {
        en: "Pick the part of the body you think is affected.",
        mm: "ထိခိုက်နေသည်ဟု ထင်သော ခန္ဓာကိုယ်အစိတ်အပိုင်းကို ရွေးပါ။",
      },
    },
    {
      title: { en: "Answer the questions", mm: "မေးခွန်းများကို ဖြေပါ" },
      text: {
        en: "It takes a few minutes. Answers are saved on this device as you go.",
        mm: "မိနစ်အနည်းငယ်သာ ကြာပါသည်။ ဖြေဆိုသည့်အဖြေများကို ဤစက်ပေါ်တွင် အလိုအလျောက် သိမ်းပေးပါသည်။",
      },
    },
    {
      title: { en: "Read your guidance", mm: "လမ်းညွှန်ချက်ကို ဖတ်ပါ" },
      text: {
        en: "Possible signs, what to do now, and when to see a doctor.",
        mm: "ဖြစ်နိုင်သော လက္ခဏာများ၊ ယခု လုပ်သင့်သည်များနှင့် ဆရာဝန်ပြသင့်သည့်အချိန်။",
      },
    },
  ],

  urgentTitle: { en: "Severe symptoms? Get help now", mm: "လက္ခဏာ ပြင်းထန်ပါသလား။ ချက်ချင်း အကူအညီ ရယူပါ" },
  urgentText: {
    en: "Chest pain, trouble breathing, fainting, sudden weakness or heavy bleeding need a doctor right away. Call emergency services or go to the nearest hospital. Do not wait for this app.",
    mm: "ရင်ဘတ်အောင့်ခြင်း၊ အသက်ရှူရခက်ခြင်း၊ သတိလစ်ခြင်း၊ ရုတ်တရက် အားနည်းခြင်း သို့မဟုတ် သွေးအများအပြား ထွက်ခြင်းတို့သည် ဆရာဝန်နှင့် ချက်ချင်း ပြသရန် လိုအပ်ပါသည်။ အရေးပေါ်ဌာနကို ဖုန်းဆက်ပါ သို့မဟုတ် အနီးဆုံး ဆေးရုံသို့ သွားပါ။ ဤအက်ပ်ကို မစောင့်ပါနှင့်။",
  },

  draftsTitle: { en: "Continue where you left off", mm: "ရပ်ထားခဲ့သည့်နေရာမှ ဆက်လုပ်ရန်" },
  draftMeta: { en: "{count} answered · saved {date}", mm: "{count} ခု ဖြေပြီး · {date} တွင် သိမ်းထားသည်" },
  continue: { en: "Continue", mm: "ဆက်လုပ်ရန်" },
  discard: { en: "Discard", mm: "ဖျက်ရန်" },
  discardLabel: { en: "Discard the {organ} draft", mm: "{organ} မူကြမ်းကို ဖျက်ရန်" },
  discardTitle: { en: "Discard this draft?", mm: "ဤမူကြမ်းကို ဖျက်မလား။" },
  discardText: {
    en: "Your saved answers for {organ} will be removed from this device.",
    mm: "{organ} အတွက် သိမ်းထားသော အဖြေများကို ဤစက်မှ ဖယ်ရှားပါမည်။",
  },
  keep: { en: "Keep it", mm: "မဖျက်ပါ" },

  pickTitle: { en: "Which organ is it about?", mm: "မည်သည့် ကိုယ်အင်္ဂါနှင့် သက်ဆိုင်ပါသလဲ။" },
  pickHint: {
    en: "Not sure? Choose the one closest to where you feel the symptom.",
    mm: "မသေချာပါက လက္ခဏာ ခံစားရသည့်နေရာနှင့် အနီးဆုံး ကိုယ်အင်္ဂါကို ရွေးပါ။",
  },
  inProgress: { en: "In progress", mm: "ဖြေဆိုဆဲ" },
  removedNote: { en: "You told us this organ was removed", mm: "ဤအင်္ဂါကို ခွဲထုတ်ထားကြောင်း သင်ပြောထားသည်" },
  startFor: { en: "Check symptoms for {organ}", mm: "{organ} အတွက် လက္ခဏာ စစ်ဆေးရန်" },

  historyTitle: { en: "Your past results", mm: "ယခင် ရလဒ်များ" },
  historyHint: { en: "Newest first. Tap a result to read it again.", mm: "အသစ်ဆုံးကို အရင်ပြထားသည်။ ပြန်ဖတ်ရန် ရလဒ်ကို နှိပ်ပါ။" },
  historyEmptyTitle: { en: "No results yet", mm: "ရလဒ် မရှိသေးပါ" },
  historyEmptyText: {
    en: "When you finish a symptom check, the result is kept here so you can read it again or show it to a doctor.",
    mm: "လက္ခဏာ စစ်ဆေးမှု ပြီးဆုံးပါက ရလဒ်ကို ပြန်ဖတ်ရန် သို့မဟုတ် ဆရာဝန်ကို ပြသရန် ဤနေရာတွင် သိမ်းထားပါမည်။",
  },
  historyError: { en: "Your results could not be loaded.", mm: "သင့်ရလဒ်များကို ဖွင့်၍ မရပါ။" },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
  loading: { en: "Loading your results…", mm: "သင့်ရလဒ်များကို ဖွင့်နေသည်…" },
  previous: { en: "Previous", mm: "ယခင်" },
  next: { en: "Next", mm: "နောက်" },
  pageOf: { en: "Page {page} of {total}", mm: "စာမျက်နှာ {page} / {total}" },

  rename: { en: "Rename", mm: "အမည်ပြောင်းရန်" },
  renameLabel: { en: "Rename {name}", mm: "{name} ကို အမည်ပြောင်းရန်" },
  renameTitle: { en: "Rename this result", mm: "ဤရလဒ်ကို အမည်ပြောင်းရန်" },
  renameField: { en: "Name", mm: "အမည်" },
  renameHint: { en: "For example: \"Stomach pain after dinner\"", mm: "ဥပမာ - \"ညစာစားပြီး ဗိုက်အောင့်ခြင်း\"" },
  save: { en: "Save", mm: "သိမ်းရန်" },
  cancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },
  nameRequired: { en: "Please enter a name.", mm: "အမည် ထည့်ပါ။" },

  delete: { en: "Delete", mm: "ဖျက်ရန်" },
  deleteLabel: { en: "Delete {name}", mm: "{name} ကို ဖျက်ရန်" },
  deleteTitle: { en: "Delete this result?", mm: "ဤရလဒ်ကို ဖျက်မလား။" },
  deleteText: {
    en: "\"{name}\" and its answers will be deleted for good. This cannot be undone.",
    mm: "\"{name}\" နှင့် ၎င်း၏ အဖြေများကို အပြီးတိုင် ဖျက်ပါမည်။ ပြန်ယူ၍ မရပါ။",
  },
  actionFailed: {
    en: "That did not work. Please check your connection and try again.",
    mm: "မအောင်မြင်ပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },

  risk: {
    Good: { en: "Low risk", mm: "အန္တရာယ် နည်း" },
    Moderate: { en: "Moderate risk", mm: "အန္တရာယ် အလယ်အလတ်" },
    High: { en: "High risk", mm: "အန္တရာယ် မြင့်" },
    Unknown: { en: "No result", mm: "ရလဒ် မရှိ" },
  },
  generalOrgan: { en: "General", mm: "အထွေထွေ" },
  aiNote: {
    en: "Guidance is written by AI from your answers. It is not a medical diagnosis.",
    mm: "လမ်းညွှန်ချက်ကို သင့်အဖြေများမှ AI ရေးသားထားခြင်း ဖြစ်ပါသည်။ ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။",
  },
};

/** AI risk level -> status colour key used by StatusPill (null = neutral). */
export const RISK_STATUS = { Good: "good", Moderate: "moderate", High: "attention" };

/** "2026-11-19 08:30:00" -> "19 Nov, 08:30" (year added when not this year). */
export function formatReportDate(value, lang) {
  if (!value) return "";
  const [day, time = ""] = String(value).split(/[ T]/);
  let label = formatShortDate(day, lang);
  if (day.slice(0, 4) !== String(new Date().getFullYear())) label += ` ${formatNumber(day.slice(0, 4), lang)}`;
  const hhmm = time.slice(0, 5);
  return hhmm ? `${label}, ${formatNumber(hhmm, lang)}` : label;
}
