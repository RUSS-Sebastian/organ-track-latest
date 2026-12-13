// Bilingual EN / MM copy for Emergency Help (/emergency) and Settings Emergency Contacts.
// Note: phone numbers MUST always render in ASCII digits (never convert phone numbers to Burmese digits).

export function eTr(entry, lang, values) {
  let text = entry?.[lang] ?? entry?.en ?? "";
  if (values) {
    text = String(text).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? "");
  }
  return text;
}

export const eText = {
  // Header & navigation
  back: { en: "Back", mm: "နောက်သို့" },
  home: { en: "Home", mm: "ပင်မစာမျက်နှာ" },
  title: {
    en: "Emergency & Nearby ပရဟိတ Ambulance",
    mm: "အရေးပေါ်နှင့် နီးစပ်ရာ ပရဟိတ လူနာတင်ယာဉ်များ",
  },
  subtitle: {
    en: "Call for help fast. Keep phone numbers handy — if one line is busy, try the next or ask someone nearby to take you to the nearest hospital.",
    mm: "အရေးပေါ် အကူအညီ အမြန်ဆက်သွယ်ရန်။ ဖုန်းလိုင်းမအားပါက နောက်တစ်လိုင်းသို့ ဆက်ပါ သို့မဟုတ် အနီးနားမှ တစ်ဦးဦးအား အနီးဆုံး ဆေးရုံသို့ ပို့ဆောင်ပေးရန် အကူအညီတောင်းပါ။",
  },
  offlineNote: {
    en: "National hotlines and verified city numbers work even when mobile internet is slow or offline.",
    mm: "နိုင်ငံတော် အရေးပေါ်နံပါတ်များနှင့် မြို့ကြီးအချက်အလက်များကို အင်တာနက် နှေးနေချိန် သို့မဟုတ် မရှိချိန်တွင်ပင် ကြည့်ရှုနိုင်ပါသည်။",
  },
  ctaButton: {
    en: "Find nearby ပရဟိတ ambulance",
    mm: "နီးစပ်ရာ ပရဟိတ လူနာတင်ယာဉ် ရှာရန်",
  },
  call192Shortcut: {
    en: "Call 192",
    mm: "၁၉၂ ခေါ်မည်",
  },

  // Top Strip
  savedHeading: {
    en: "Your saved emergency numbers",
    mm: "သင်သိမ်းထားသော အရေးပေါ် ဖုန်းနံပါတ်များ",
  },
  nationalHeading: {
    en: "National emergency lines",
    mm: "နိုင်ငံတော် အရေးပေါ် ဖုန်းလိုင်းများ",
  },
  honest192Note: {
    en: "192 and 191 can be busy or limited outside major cities — call your saved local contact or nearby ပရဟိတ team too.",
    mm: "၁၉၂ နှင့် ၁၉၁ တို့သည် အချို့မြို့နယ်များတွင် မရရှိနိုင်ခြင်း သို့မဟုတ် လိုင်းမအားခြင်း ဖြစ်တတ်သဖြင့် မိမိသိမ်းထားသော နံပါတ် သို့မဟုတ် နီးစပ်ရာ ပရဟိတအသင်းများသို့ပါ ဆက်သွယ်ပါ။",
  },

  // Location & Filters
  locateBtn: {
    en: "Find nearest using my location",
    mm: "ကျွန်ုပ်၏ တည်နေရာဖြင့် အနီးဆုံး ရှာရန်",
  },
  locating: {
    en: "Finding your area…",
    mm: "တည်နေရာ ရှာဖွေနေသည်…",
  },
  locationActive: {
    en: "Sorted from nearest to your phone (approximate straight-line distance).",
    mm: "သင့်ဖုန်းတည်နေရာမှ အနီးဆုံးအလိုက် စီပေးထားသည် (ခန့်မှန်း မျဉ်းဖြောင့်အကွာအဝေး)။",
  },
  locationPrivacyNote: {
    en: "Your location stays strictly on your phone — never saved or sent to our server.",
    mm: "သင့်တည်နေရာကို ဖုန်းထဲတွင်သာ တွက်ချက်အသုံးပြုပြီး ဆာဗာသို့ မပို့ပါ၊ သိမ်းဆည်းထားခြင်း မရှိပါ။",
  },
  locationUnsupported: {
    en: "This browser cannot share location. Choose your city below instead.",
    mm: "ဤဘရောက်ဇာတွင် တည်နေရာ ဖတ်၍မရပါ။ အောက်တွင် မြို့ကို ရွေးချယ်ပါ။",
  },
  locationDenied: {
    en: "Location access was turned off. Choose your city below instead.",
    mm: "တည်နေရာ ခွင့်ပြုချက် ပိတ်ထားပါသည်။ အောက်တွင် မြို့ကို ရွေးချယ်ပါ။",
  },
  locationFailed: {
    en: "Could not detect location cleanly right now. Choose your city below instead.",
    mm: "ယခု တည်နေရာ ဖတ်၍မရသေးပါ။ အောက်တွင် မြို့ကို ရွေးချယ်ပါ။",
  },
  clearLocation: {
    en: "Clear location sort",
    mm: "တည်နေရာ စီထားမှု ဖယ်ရှားရန်",
  },
  pickCityLabel: {
    en: "Choose your city or region",
    mm: "မြို့ သို့မဟုတ် ဒေသ ရွေးချယ်ပါ",
  },
  yangonZoneLabel: {
    en: "Filter Yangon zone",
    mm: "ရန်ကုန် ဇုန်ခွဲရွေးရန်",
  },

  // Directory cards
  directoryHeading: {
    en: "Nearby emergency & ပရဟိတ numbers",
    mm: "နီးစပ်ရာ အရေးပေါ်နှင့် ပရဟိတ ဖုန်းနံပါတ်များ",
  },
  categories: {
    national: { en: "National", mm: "နိုင်ငံတော်" },
    charity: { en: "ပရဟိတ Charity", mm: "ပရဟိတ" },
    red_cross: { en: "Red Cross", mm: "ကြက်ခြေနီ" },
    hospital: { en: "Hospital", mm: "ဆေးရုံ" },
    family: { en: "Family / Helper", mm: "မိသားစု / အကူ" },
    clinic: { en: "Clinic", mm: "ဆေးခန်း" },
  },
  distanceLabel: {
    en: "~{km} km (straight-line)",
    mm: "ခန့်မှန်း {km} ကီလိုမီတာ",
  },
  lastChecked: {
    en: "Last checked {date}",
    mm: "နောက်ဆုံးစစ်ဆေးရက် {date}",
  },
  staleWarning: {
    en: "Not checked recently — confirm team name when calling",
    mm: "မကြာသေးမီက မစစ်ဆေးရသေးပါ — ဖုန်းဆက်စဉ် အဖွဲ့အမည်ကို မေးမြန်းအတည်ပြုပါ",
  },
  callBtn: { en: "Call", mm: "ဖုန်းခေါ်မည်" },
  copyBtn: { en: "Copy", mm: "ကူးယူမည်" },
  copiedBtn: { en: "Copied", mm: "ကူးယူပြီး" },
  reportBtn: { en: "Number didn't work?", mm: "နံပါတ် ဆက်မရဘူးလား။" },
  reportReasonPrompt: {
    en: "Tell us what happened so we can update this list:",
    mm: "စာရင်းပြင်ဆင်နိုင်ရန် အခြေအနေကို ရွေးပေးပါ -",
  },
  reportReasons: {
    no_answer: { en: "No answer / busy", mm: "ဖုန်းမကိုင် / လိုင်းမအား" },
    disconnected: { en: "Out of service", mm: "လိုင်းပိတ် / ဆက်မရ" },
    wrong_number: { en: "Wrong team", mm: "အဖွဲ့မှားနေ" },
    other: { en: "Other issue", mm: "အခြား" },
  },
  reportThanks: {
    en: "Thank you — flagged for review.",
    mm: "ကျေးဇူးတင်ပါသည် — ပြန်လည်စစ်ဆေးရန် မှတ်သားပြီးပါပြီ။",
  },
  reportCancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },

  // Unlisted town / far fallback
  unlistedTitle: {
    en: "No pre-verified local ပရဟိတ list for {area} yet",
    mm: "{area} အတွက် ကြိုတင်စစ်ဆေးထားသော ဒေသခံ ပရဟိတစာရင်း မရှိသေးပါ",
  },
  unlistedBody: {
    en: "Try 192 / 191, ask a neighbor or clinic nearby, or run a web search below. Nearest major-city numbers are also shown below.",
    mm: "၁၉၂ / ၁၉၁ ကို စမ်းခေါ်ပါ၊ အနီးနား အိမ်နီးချင်း/ဆေးခန်းကို မေးမြန်းပါ သို့မဟုတ် အောက်ပါ ခလုတ်ဖြင့် ဝဘ်ပေါ်တွင် ရှာဖွေပါ။ အနီးဆုံး မြို့ကြီးနံပါတ်များကိုလည်း အောက်တွင် ဖော်ပြထားပါသည်။",
  },
  externalSearchBtn: {
    en: "Search online for nearby ပရဟိတ",
    mm: "အနီးနား ပရဟိတ နံပါတ် ဝဘ်တွင် ရှာမည်",
  },
  externalSearchWarning: {
    en: "External search results are not checked by OrganTrack — always confirm the charity team name before sharing details.",
    mm: "ပြင်ပရှာဖွေမှု ရလဒ်များကို OrganTrack မှ စစ်ဆေးထားခြင်း မရှိပါ — မိမိအချက်အလက် မပြောမီ အဖွဲ့အမည်ကို သေချာအတည်ပြုပါ။",
  },

  // Personal emergency contacts card (Settings + /emergency)
  contactsTitle: {
    en: "My saved emergency numbers",
    mm: "ကျွန်ုပ်၏ အရေးပေါ် ဖုန်းနံပါတ်များ",
  },
  contactsSubtitle: {
    en: "Save up to 3 trusted local numbers (neighborhood ပရဟိတ team, family helper, or clinic) ahead of time so they stay ready at the top of Emergency Help.",
    mm: "အရေးပေါ် အချိန်တွင် အလွယ်တကူ ခေါ်ဆိုနိုင်ရန် ရပ်ကွက် ပရဟိတအသင်း၊ မိသားစုဝင် သို့မဟုတ် ဆေးခန်းနံပါတ် ၃ ခုအထိ ကြိုတင်သိမ်းထားပါ။",
  },
  contactsPrivacyNotice: {
    en: "Saved emergency numbers stay visible on Emergency Help even if Privacy Shield is turned on, so anyone helping you can call right away.",
    mm: "သိမ်းထားသော အရေးပေါ်နံပါတ်များသည် ကိုယ်ရေးကိုယ်တာ ဖုံးကွယ်မှု ဖွင့်ထားသော်လည်း အရေးပေါ်စာမျက်နှာတွင် အမြဲမြင်ရပါမည် (အရေးကြုံလျှင် ချက်ချင်း ခေါ်နိုင်ရန်ဖြစ်သည်)။",
  },
  contactsEmpty: {
    en: "No personal emergency numbers saved yet.",
    mm: "ကိုယ်ပိုင် အရေးပေါ် ဖုန်းနံပါတ် မသိမ်းရသေးပါ။",
  },
  addContactBtn: {
    en: "Add emergency number",
    mm: "အရေးပေါ်နံပါတ် အသစ်ထည့်မည်",
  },
  contactLabelField: { en: "Name or group", mm: "အမည် သို့မဟုတ် အသင်း" },
  contactLabelHint: {
    en: "Example: Hlaing Parahita Team, Daughter Su",
    mm: "ဥပမာ - လှိုင် ပရဟိတအသင်း၊ သမီး စု",
  },
  contactPhoneField: { en: "Phone number (use English digits)", mm: "ဖုန်းနံပါတ် (အင်္ဂလိပ်ဂဏန်း 0-9 ဖြင့်)" },
  contactPhoneHint: { en: "Example: 09-264592227", mm: "ဥပမာ - 09-264592227" },
  contactCategoryField: { en: "Type", mm: "အမျိုးအစား" },
  contactNoteField: { en: "Area / short note (optional)", mm: "နေရာ / မှတ်ချက် (မထည့်လည်းရ)" },
  saveContact: { en: "Save number", mm: "နံပါတ်သိမ်းမည်" },
  savingContact: { en: "Saving…", mm: "သိမ်းဆည်းနေသည်…" },
  removeContact: { en: "Remove", mm: "ဖျက်ရန်" },
  contactsMaxReached: {
    en: "All 3 slots are used. Remove one to add another.",
    mm: "၃ ခု ပြည့်သွားပါပြီ။ အသစ်ထည့်လိုလျှင် တစ်ခုကို ဖယ်ရှားပါ။",
  },
  validationErrors: {
    labelRequired: { en: "Please enter a name for this contact.", mm: "အမည် ထည့်သွင်းပါ။" },
    labelTooLong: { en: "Name must be under 80 characters.", mm: "အမည် ရှည်လွန်းနေပါသည်။" },
    phoneInvalid: {
      en: "Enter a valid phone number using English digits (0–9), spaces, or hyphens only.",
      mm: "အင်္ဂလိပ်ဂဏန်း (0–9)၊ Space သို့မဟုတ် - ဖြင့် ဖုန်းနံပါတ် မှန်ကန်စွာ ထည့်ပါ။",
    },
  },
  contactsSaveError: {
    en: "Could not save right now. Please try again.",
    mm: "ယခု မသိမ်းနိုင်သေးပါ။ ထပ်မံ ကြိုးစားပါ။",
  },
  contactsManageInSettings: {
    en: "Manage saved numbers in Settings",
    mm: "ဆက်တင်တွင် သိမ်းထားသော နံပါတ်များ ပြင်ရန်",
  },
};
