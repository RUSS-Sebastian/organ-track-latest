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
  if (!enough && watch === 0) {
    // Something helping may be shown, but never "no habits to watch".
    if (helping === 0) return NOT_ENOUGH[lang];
    return lang === "mm" ? `အကျိုးပြု အလေ့အထ ${num(helping, lang)} ခု` : `${helping} helping ${helping === 1 ? "habit" : "habits"}`;
  }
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
    if (!present.every((o) => o.enough)) {
      return lang === "mm"
        ? "အဖြေ လုံလောက်သည့် ကိုယ်အင်္ဂါများတွင် သတိထားရန် အလေ့အထ မရှိပါ။ အခြားများအတွက် အဖြေ ထပ်လိုအပ်ပါသည်။"
        : "No habits to watch where there are enough answers. Other organs still need more.";
    }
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

/** The AI note may name a private habit from the health profile, so the mask always covers it. */
export function noteIsHidden(maskOn, revealed) {
  return Boolean(maskOn && !revealed);
}

export function habitTitle(item, hidden, lang) {
  if (hidden && item.sensitive) return lang === "mm" ? "ကိုယ်ရေးကိုယ်တာ အလေ့အထ" : "A private habit";
  return lang === "mm" ? item.title_mm : item.title_en;
}

/** Titles for a plain list; masked private habits collapse into one line. */
export function habitTitles(items, maskOn, lang) {
  return [...new Set(items.map((item) => habitTitle(item, maskOn, lang)))];
}

/** True when a watched 30-day habit has zero occurrences in the last 7 days while having >= 1 earlier day. */
export function isImprovingHabit(line) {
  if (!line || typeof line !== "object") return false;
  if (line.improving === true) return true;
  return line.recent_7_days === 0 && Number(line.days) >= 1;
}

/** Calm bilingual badge label recognizing 7-day improvement on a 30-day watched habit. */
export function improvingBadgeText(lang) {
  return lang === "mm"
    ? "ပြီးခဲ့သည့် ၇ ရက်တွင် ၀ ရက် — တိုးတက်လာပါသည်"
    : "0 of last 7 days — improving";
}

function organSortBucket(organ) {
  if (organ.removed) return 3;
  if (organ.enough && organ.watch > 0) return 0;
  if (organ.helping > 0) return 1;
  return 2;
}

/**
 * Filter and sort Home organ tiles.
 * - "all": enough && watch > 0 first, then helping > 0, then remaining active, then removed last.
 * - "watch": !removed && enough && watch > 0.
 * - "helping": !removed && helping > 0.
 */
export function filterAndSortOrgans(organs, filter = "all") {
  if (!Array.isArray(organs)) return [];
  if (filter === "watch") {
    return organs.filter((o) => !o.removed && o.enough && o.watch > 0);
  }
  if (filter === "helping") {
    return organs.filter((o) => !o.removed && o.helping > 0);
  }
  return organs
    .map((organ, index) => ({ organ, index, bucket: organSortBucket(organ) }))
    .sort((a, b) => a.bucket - b.bucket || a.index - b.index)
    .map((entry) => entry.organ);
}
