import { ClipboardCheck, House, Settings, Stethoscope } from "lucide-react";

// Main sections of the logged-in app. `short` labels fit the phone tab bar,
// `long` labels are used in the desktop sidebar. Language codes: en / my.
export const NAV_ITEMS = [
  {
    key: "home",
    to: "/",
    icon: House,
    short: { en: "Home", my: "ပင်မ" },
    long: { en: "Home", my: "ပင်မစာမျက်နှာ" },
  },
  {
    key: "checkin",
    to: "/checkin",
    icon: ClipboardCheck,
    short: { en: "Check-in", my: "စစ်ဆေးမှု" },
    long: { en: "Daily check-in", my: "နေ့စဉ် စစ်ဆေးမှု" },
  },
  {
    key: "track",
    to: "/track",
    icon: Stethoscope,
    short: { en: "Symptoms", my: "လက္ခဏာ" },
    long: { en: "Symptom checker", my: "ရောဂါလက္ခဏာ စစ်ဆေးခြင်း" },
  },
  {
    key: "settings",
    to: "/settings",
    icon: Settings,
    short: { en: "Settings", my: "ဆက်တင်" },
    long: { en: "Settings", my: "ဆက်တင်များ" },
  },
];

/**
 * Which section a path belongs to. Same rules as the old BottomNav:
 * questionnaires and thank-you pages count as Check-in (daily) or
 * Symptoms (organ), and organ detail pages count as Home.
 */
export function isNavActive(key, pathname) {
  const second = pathname.split("/")[2];
  switch (key) {
    case "home":
      return pathname === "/" || pathname.startsWith("/each-organ") || pathname.startsWith("/clinic-summary");
    case "checkin":
      return (
        pathname.startsWith("/checkin") ||
        (pathname.startsWith("/questions") && second === "daily") ||
        (pathname.startsWith("/thanks") && second !== "syms")
      );
    case "track":
      return (
        pathname.startsWith("/track") ||
        (pathname.startsWith("/questions") && second !== "daily") ||
        (pathname.startsWith("/thanks") && second !== "daily")
      );
    case "settings":
      return pathname.startsWith("/settings") || pathname.toLowerCase().startsWith("/editprofile");
    default:
      return false;
  }
}

export const shellText = {
  skip: { en: "Skip to content", my: "အကြောင်းအရာသို့ သွားရန်" },
  menu: { en: "Menu", my: "မီနူး" },
  collapse: { en: "Collapse menu", my: "မီနူးကို ချုံ့ရန်" },
  expand: { en: "Expand menu", my: "မီနူးကို ချဲ့ရန်" },
  mainNav: { en: "Main navigation", my: "ပင်မ လမ်းညွှန်" },
  account: { en: "Your account", my: "သင့်အကောင့်" },
  openSettings: { en: "Open settings", my: "ဆက်တင်များ ဖွင့်ရန်" },
  switchLang: { en: "Switch language", my: "ဘာသာစကား ပြောင်းရန်" },
  switchToEn: { en: "Switch to English", my: "အင်္ဂလိပ်ဘာသာသို့ ပြောင်းရန်" },
  switchToMy: { en: "Switch to Burmese", my: "မြန်မာဘာသာသို့ ပြောင်းရန်" },
  checkinTitle: { en: "Today's check-in", my: "ယနေ့ စစ်ဆေးမှု" },
  checkinText: {
    en: "Answer today's questions to keep your habit picture up to date.",
    my: "သင့်အလေ့အထ မှတ်တမ်း အပ်ဒိတ်ဖြစ်ရန် ယနေ့ မေးခွန်းများကို ဖြေဆိုပါ။",
  },
  checkinButton: { en: "Start check-in", my: "စစ်ဆေးမှု စတင်ရန်" },
  disclaimer: {
    en: "A wellness guide, not a medical diagnosis.",
    my: "ကျန်းမာရေး လမ်းညွှန်သာ ဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။",
  },
};

/** "en" / "my" from the user's saved preference (Eng / Bur). */
export function userLang(user) {
  return user?.language_preference === "Bur" ? "my" : "en";
}
