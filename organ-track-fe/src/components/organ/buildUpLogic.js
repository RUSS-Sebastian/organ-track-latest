// Words for the habit build-up (Home tiles, organ page, after the check-in).
// Pure functions: node --test src/components/organ/
// Burmese here is drafted and needs a native check.
import { formatShortDate } from "../home/homeText.js";

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];
const num = (value, lang) => (lang === "mm" ? String(value).replace(/[0-9]/g, (d) => MY_DIGITS[d]) : String(value));

const NOT_ENOUGH = { en: "Not enough answers yet", mm: "အဖြေ မလုံလောက်သေးပါ" };
const NOTHING = { en: "No habits to watch right now", mm: "ယခု သတိထားရန် အလေ့အထ မရှိပါ" };
const REMOVED = { en: "Removed (operation)", mm: "ခွဲထုတ်ထားသည် (ခွဲစိတ်မှု)" };

/** One organ tile: never a number or a grade, and never "clear" without enough answers. */
export function tileText({ removed, enough, watch, helping }, lang) {
  if (removed) return REMOVED[lang];
  if (!enough) return NOT_ENOUGH[lang];
  const first =
    watch === 0
      ? NOTHING[lang]
      : lang === "mm"
        ? `သတိထားရန် အလေ့အထ ${num(watch, lang)} ခု`
        : `${watch} ${watch === 1 ? "habit" : "habits"} to watch`;
  if (helping === 0) return first;
  return `${first} · ${lang === "mm" ? `အကျိုးပြု ${num(helping, lang)} ခု` : `${helping} helping`}`;
}

/** How often a habit line happened, in the terms of its question. */
export function lineCountText(line, lang) {
  if (line.period === "day") {
    return lang === "mm"
      ? `သင်ဖြေထားသော ${num(line.answered, lang)} ရက်အနက် ${num(line.days, lang)} ရက်`
      : `${line.days} of the ${line.answered} ${line.answered === 1 ? "day" : "days"} you answered`;
  }
  const answer = num(lang === "mm" ? line.answer_mm : line.answer_en, lang);
  if (!line.answered_on) return answer;
  const date = formatShortDate(line.answered_on, lang);
  return lang === "mm" ? `${answer} (${date} ဖြေထားသည်)` : `${answer} (answered ${date})`;
}

/** The Home summary line above the tiles. */
export function overviewText(organs, lang) {
  const present = organs.filter((o) => !o.removed);
  const watching = present.filter((o) => o.watch > 0).length;
  if (watching === 1) {
    return lang === "mm"
      ? "ကိုယ်အင်္ဂါ ၁ ခုတွင် သတိထားရန် အလေ့အထ ရှိပါသည်။ ကြည့်ရန် နှိပ်ပါ။"
      : "1 organ has habits to watch. Tap it to see them.";
  }
  if (watching > 1) {
    return lang === "mm"
      ? `ကိုယ်အင်္ဂါ ${num(watching, lang)} ခုတွင် သတိထားရန် အလေ့အထ ရှိပါသည်။ ကြည့်ရန် နှိပ်ပါ။`
      : `${watching} organs have habits to watch. Tap one to see them.`;
  }
  if (present.some((o) => o.enough)) {
    return lang === "mm"
      ? "ယခု သတိထားရန် အလေ့အထ မရှိပါ။ ဤသည်မှာ ကိုယ်အင်္ဂါ စစ်ဆေးမှု မဟုတ်ပါ။"
      : "No habits to watch right now. This is not a health check of your organs.";
  }
  return lang === "mm"
    ? "အဖြေ မလုံလောက်သေးပါ။ ပုံဖော်နိုင်ရန် နေ့စဉ် စစ်ဆေးမှုကို ပြုလုပ်ပါ။"
    : "Not enough answers yet. Do your daily check-in to build the picture.";
}

/** Shown when the AI note could not be written. */
export function fallbackNote(lang) {
  return lang === "mm"
    ? "စစ်ဆေးမှု ပြုလုပ်ပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်။ သင့်အလေ့အထ မှတ်တမ်းကို အောက်တွင် ကြည့်နိုင်ပါသည်။"
    : "Thanks for checking in. Your habit counts are below.";
}

/** The shared-phone mask hides private habits (alcohol, tobacco, betel) until tapped. */
export function isHidden(item, maskOn) {
  return Boolean(maskOn && item.sensitive);
}

export function habitTitle(item, hidden, lang) {
  if (hidden && item.sensitive) return lang === "mm" ? "ကိုယ်ရေးကိုယ်တာ အလေ့အထ" : "A private habit";
  return lang === "mm" ? item.title_mm : item.title_en;
}

/** Titles for a plain list; masked private habits collapse into one line. */
export function habitTitles(items, maskOn, lang) {
  return [...new Set(items.map((item) => habitTitle(item, maskOn, lang)))];
}
