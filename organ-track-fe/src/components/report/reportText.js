// Text for the daily report progress card (ReportBubble.jsx).
// Use with tr(entry, lang) from components/questions/questionsText.js; lang is en / mm.

export const rText = {
  preparing: { en: "Preparing your report", mm: "သင့်အစီရင်ခံစာကို ပြင်ဆင်နေပါသည်" },
  waiting: { en: "Waiting to start", mm: "စတင်ရန် စောင့်နေပါသည်" },
  writing: { en: "Writing your report…", mm: "အစီရင်ခံစာ ရေးသားနေပါသည်…" },
  slow: {
    en: "This is taking longer than usual. You can keep using the app; we'll keep checking.",
    mm: "ပုံမှန်ထက် ကြာနေပါသည်။ အက်ပ်ကို ဆက်သုံးနိုင်ပါသည်၊ ကျွန်ုပ်တို့ ဆက်စစ်ပေးနေပါမည်။",
  },
  ready: { en: "Your report is ready", mm: "သင့်အစီရင်ခံစာ အဆင်သင့်ဖြစ်ပါပြီ" },
  view: { en: "View", mm: "ကြည့်ရန်" },
  failed: { en: "We couldn't prepare your report", mm: "သင့်အစီရင်ခံစာကို ပြင်ဆင်၍ မရပါ" },
  tryAgain: { en: "Try again", mm: "ထပ်ကြိုးစားရန်" },
  retrying: { en: "Trying again…", mm: "ထပ်ကြိုးစားနေပါသည်…" },
  retryError: {
    en: "That didn't work. Please try again in a moment.",
    mm: "မအောင်မြင်ပါ။ ခဏနေမှ ထပ်ကြိုးစားပါ။",
  },
  stepSaved: { en: "Answers saved", mm: "အဖြေများ သိမ်းပြီး" },
  stepWriting: { en: "Writing your report", mm: "အစီရင်ခံစာ ရေးသားခြင်း" },
  stepReady: { en: "Ready", mm: "အဆင်သင့်" },
  stepOf: { en: "Step {n} of 3", mm: "အဆင့် ၃ ဆင့်အနက် {n}" },
  panelTitle: { en: "Your daily report", mm: "သင့်နေ့စဉ် အစီရင်ခံစာ" },
  panelNote: {
    en: "You can keep using the app. We'll let you know here when it's ready.",
    mm: "အက်ပ်ကို ဆက်သုံးနိုင်ပါသည်။ အဆင်သင့်ဖြစ်လျှင် ဤနေရာတွင် အသိပေးပါမည်။",
  },
  close: { en: "Close", mm: "ပိတ်ရန်" },
  hideTitle: { en: "Hide this report?", mm: "ဤအစီရင်ခံစာကို ဖျောက်မလား။" },
  hideText: { en: "You can't retry it later.", mm: "နောက်မှ ထပ်ကြိုးစား၍ မရတော့ပါ။" },
  hide: { en: "Hide", mm: "ဖျောက်ရန်" },
  keep: { en: "Keep", mm: "ထားရှိရန်" },
};

const MM_DIGITS = "၀၁၂၃၄၅၆၇၈၉";

// A number in the reader's digits: Burmese digits for Burmese, Western otherwise.
export function localDigits(n, lang) {
  const s = String(n);
  return lang === "mm" ? s.replace(/[0-9]/g, (d) => MM_DIGITS[Number(d)]) : s;
}
