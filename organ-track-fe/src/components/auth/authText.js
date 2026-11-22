// Text for the Login and Register pages, in English (en) and Burmese (my).
// "my" is the Burmese code these pages, Terms and router state use.

/**
 * Pick the page language: router state first (Landing, Terms and Register
 * pass it), then a ?lang= link, then the landing page choice, then English.
 */
export function initialAuthLang(location) {
  const fromState = location.state?.lang;
  if (fromState === "en" || fromState === "my") return fromState;

  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (fromUrl === "my" || fromUrl === "mm") return "my";
  if (fromUrl === "en") return "en";

  try {
    if (localStorage.getItem("landingLang") === "mm") return "my";
  } catch {
    // Storage blocked; use English.
  }
  return "en";
}

export const common = {
  language: { en: "Language", my: "ဘာသာစကား" },
  home: { en: "Home", my: "ပင်မစာမျက်နှာ" },
  email: { en: "Email", my: "အီးမေးလ်" },
  emailPlaceholder: { en: "name@example.com", my: "name@example.com" },
  password: { en: "Password", my: "စကားဝှက်" },
  showPassword: { en: "Show password", my: "စကားဝှက် ပြရန်" },
  hidePassword: { en: "Hide password", my: "စကားဝှက် ဖျောက်ရန်" },
  emailRequired: { en: "Please enter your email.", my: "အီးမေးလ် ထည့်ပါ။" },
  emailInvalid: {
    en: "Please enter a valid email, like name@example.com.",
    my: "မှန်ကန်သော အီးမေးလ် ထည့်ပါ (ဥပမာ name@example.com)။",
  },
  tooMany: {
    en: "Too many attempts. Please wait a minute and try again.",
    my: "ကြိုးစားမှု များလွန်းပါသည်။ တစ်မိနစ်ခန့် စောင့်ပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  network: {
    en: "Cannot reach the server. Please check your internet connection and try again.",
    my: "ဆာဗာသို့ ချိတ်ဆက်၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  somethingWrong: {
    en: "Something went wrong. Please try again.",
    my: "တစ်ခုခု မှားယွင်းသွားပါသည်။ ထပ်မံ ကြိုးစားပါ။",
  },
  disclaimer: {
    en: "OrganTrack is a wellness guide, not a medical diagnosis.",
    my: "OrganTrack သည် ကျန်းမာရေး လမ်းညွှန်တစ်ခုသာ ဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။",
  },
  previewTitle: { en: "Today's organ status", my: "ယနေ့ ကိုယ်အင်္ဂါ အခြေအနေ" },
};

export const loginText = {
  pageTitle: { en: "Log in — OrganTrack", my: "အကောင့်ဝင်ရန် — OrganTrack" },
  title: { en: "Welcome back", my: "ပြန်လည် ကြိုဆိုပါတယ်" },
  subtitle: {
    en: "Log in to see your organ report and continue your daily check-in.",
    my: "သင့်ကိုယ်အင်္ဂါ အစီရင်ခံစာကို ကြည့်ရှုရန်နှင့် နေ့စဉ် စစ်ဆေးမှုကို ဆက်လုပ်ရန် အကောင့်ဝင်ပါ။",
  },
  passwordRequired: { en: "Please enter your password.", my: "စကားဝှက် ထည့်ပါ။" },
  submit: { en: "Log in", my: "အကောင့်ဝင်ရန်" },
  submitting: { en: "Logging in…", my: "အကောင့်ဝင်နေသည်…" },
  noAccount: { en: "New to OrganTrack?", my: "အကောင့်မရှိသေးဘူးလား?" },
  signUp: { en: "Create a free account", my: "အခမဲ့ အကောင့်ဖွင့်ရန်" },
  registered: {
    en: "Your account has been created. Please log in.",
    my: "သင့်အကောင့်ကို ဖွင့်ပြီးပါပြီ။ ကျေးဇူးပြု၍ အကောင့်ဝင်ပါ။",
  },
  invalidCredentials: {
    en: "The email or password is not correct. Please try again.",
    my: "အီးမေးလ် သို့မဟုတ် စကားဝှက် မမှန်ပါ။ ထပ်မံ ကြိုးစားပါ။",
  },
  asideTitle: {
    en: "Your daily organ check-in, all in one place",
    my: "သင့်နေ့စဉ် ကိုယ်အင်္ဂါ စစ်ဆေးမှုကို တစ်နေရာတည်းတွင်",
  },
  asidePoints: [
    { en: "See today's status for 15 organs", my: "ကိုယ်အင်္ဂါ ၁၅ ခု၏ ယနေ့ အခြေအနေကို ကြည့်ရှုပါ" },
    { en: "Follow your scores week by week", my: "သင့်ရမှတ်များကို အပတ်စဉ် စောင့်ကြည့်ပါ" },
    { en: "Use it in English or Burmese", my: "အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် အသုံးပြုပါ" },
  ],
};

export const registerText = {
  pageTitle: { en: "Create account — OrganTrack", my: "အကောင့်ဖွင့်ရန် — OrganTrack" },
  title: { en: "Create your account", my: "အကောင့်ဖွင့်ပါ" },
  subtitle: {
    en: "It's free and takes about a minute.",
    my: "အခမဲ့ဖြစ်ပြီး တစ်မိနစ်ခန့်သာ ကြာပါသည်။",
  },
  name: { en: "Name", my: "အမည်" },
  namePlaceholder: { en: "Your name", my: "သင့်အမည်" },
  confirmPassword: { en: "Confirm password", my: "စကားဝှက် ထပ်မံထည့်ပါ" },
  rulesTitle: { en: "Your password needs:", my: "စကားဝှက်တွင် ပါဝင်ရမည်-" },
  rules: {
    length: { en: "At least 8 characters", my: "အနည်းဆုံး စာလုံး ၈ လုံး" },
    upper: { en: "An uppercase letter (A–Z)", my: "စာလုံးအကြီး (A–Z)" },
    lower: { en: "A lowercase letter (a–z)", my: "စာလုံးအသေး (a–z)" },
    number: { en: "A number (0–9)", my: "ဂဏန်း (0–9)" },
    symbol: { en: "A symbol: @ $ ! % * ? &", my: "သင်္ကေတ- @ $ ! % * ? &" },
  },
  ruleMet: { en: "done", my: "ပြည့်မီပြီ" },
  ruleNotMet: { en: "not yet", my: "မပြည့်မီသေး" },
  gender: { en: "Gender", my: "ကျား/မ" },
  genderHint: {
    en: "This decides whether the prostate or the uterus is included in your organ report.",
    my: "သင့်ကိုယ်အင်္ဂါ အစီရင်ခံစာတွင် ဆီးကျိတ် သို့မဟုတ် သားအိမ်ကို ထည့်သွင်းရန် အသုံးပြုပါသည်။",
  },
  male: { en: "Male", my: "ကျား" },
  female: { en: "Female", my: "မ" },
  agreeBefore: { en: "I have read and agree to the ", my: "" },
  termsLink: { en: "Terms of Service", my: "ဝန်ဆောင်မှုစည်းမျဉ်းများ" },
  agreeAfter: { en: ".", my: " ကို ဖတ်ရှုပြီး သဘောတူပါသည်။" },
  submit: { en: "Create account", my: "အကောင့်ဖွင့်ရန်" },
  submitting: { en: "Creating account…", my: "အကောင့်ဖွင့်နေသည်…" },
  haveAccount: { en: "Already have an account?", my: "အကောင့်ရှိပြီးသားလား?" },
  logIn: { en: "Log in", my: "အကောင့်ဝင်ရန်" },
  nameRequired: { en: "Please enter your name.", my: "အမည် ထည့်ပါ။" },
  passwordRequired: { en: "Please create a password.", my: "စကားဝှက် ဖန်တီးပါ။" },
  passwordWeak: {
    en: "Your password does not meet all the requirements yet.",
    my: "သင့်စကားဝှက်သည် လိုအပ်ချက်များ အားလုံးနှင့် မကိုက်ညီသေးပါ။",
  },
  confirmRequired: { en: "Please type your password again.", my: "စကားဝှက်ကို ထပ်မံ ရိုက်ထည့်ပါ။" },
  mismatch: { en: "The passwords do not match.", my: "စကားဝှက်များ မတူညီပါ။" },
  genderRequired: { en: "Please choose your gender.", my: "ကျား/မ ကို ရွေးချယ်ပါ။" },
  agreeRequired: {
    en: "Please read and accept the Terms of Service.",
    my: "ဝန်ဆောင်မှုစည်းမျဉ်းများကို ဖတ်ရှုပြီး လက်ခံပါ။",
  },
  emailTaken: {
    en: "An account with this email already exists. Try logging in instead.",
    my: "ဤအီးမေးလ်ဖြင့် အကောင့် ရှိပြီးသား ဖြစ်ပါသည်။ အကောင့်ဝင်ကြည့်ပါ။",
  },
  checkFields: { en: "Please fix the highlighted fields.", my: "အမှတ်အသားပြထားသော အကွက်များကို ပြင်ဆင်ပါ။" },
  asideTitle: {
    en: "Start looking after your organs today",
    my: "သင့်ကိုယ်အင်္ဂါများကို ယနေ့ပင် စတင် ဂရုစိုက်လိုက်ပါ",
  },
  asidePoints: [
    { en: "Free to use", my: "အခမဲ့ အသုံးပြုနိုင်သည်" },
    { en: "About 60 quick questions a day", my: "တစ်နေ့လျှင် မေးခွန်း ၆၀ ခန့်သာ" },
    { en: "Results for 15 organs, in English or Burmese", my: "ကိုယ်အင်္ဂါ ၁၅ ခုအတွက် ရလဒ်များ၊ အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့်" },
  ],
};

// Same rules the form has always enforced (and the server needs 8+ characters).
export const PASSWORD_RULES = [
  ["length", (p) => p.length >= 8],
  ["upper", (p) => /[A-Z]/.test(p)],
  ["lower", (p) => /[a-z]/.test(p)],
  ["number", (p) => /\d/.test(p)],
  ["symbol", (p) => /[@$!%*?&]/.test(p)],
];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Google sign-in: the button, the divider and the errors the server redirects back with.
export const googleText = {
  button: { en: "Continue with Google", my: "Google ဖြင့် ဆက်လုပ်ရန်" },
  or: { en: "or", my: "သို့မဟုတ်" },
  cancelled: { en: "Google sign-in was cancelled.", my: "Google ဖြင့် အကောင့်ဝင်ခြင်းကို ပယ်ဖျက်လိုက်ပါသည်။" },
  expired: {
    en: "Sign-in took too long, please try again.",
    my: "အကောင့်ဝင်ရာတွင် အချိန်ကြာလွန်းသွားပါသည်။ ထပ်မံ ကြိုးစားပါ။",
  },
  unverified: {
    en: "Your Google account's email is not verified. Please verify it with Google or use email and password.",
    my: "သင့် Google အကောင့်၏ အီးမေးလ်ကို အတည်မပြုရသေးပါ။ Google တွင် အတည်ပြုပါ သို့မဟုတ် အီးမေးလ်နှင့် စကားဝှက်ကို သုံးပါ။",
  },
  failed: {
    en: "Google sign-in didn't work. Please try again, or use email and password.",
    my: "Google ဖြင့် အကောင့်ဝင်၍ မရပါ။ ထပ်မံ ကြိုးစားပါ သို့မဟုတ် အီးမေးလ်နှင့် စကားဝှက်ကို သုံးပါ။",
  },
  inAppBrowser: {
    en: "Google sign-in doesn't work inside Messenger or Facebook. Open this page in Chrome or Safari, or use email and password.",
    my: "Messenger သို့မဟုတ် Facebook အတွင်းတွင် Google ဖြင့် အကောင့်ဝင်၍ မရပါ။ ဤစာမျက်နှာကို Chrome သို့မဟုတ် Safari တွင် ဖွင့်ပါ၊ သို့မဟုတ် အီးမေးလ်နှင့် စကားဝှက်ကို သုံးပါ။",
  },
  googleHint: {
    en: "Signed up with Google? Use the Google button.",
    my: "Google ဖြင့် အကောင့်ဖွင့်ထားပါသလား? Google ခလုတ်ကို သုံးပါ။",
  },
  // The /auth/google/done page: signing in, then "Finish sign-up" for new Google users.
  signingIn: { en: "Signing you in…", my: "အကောင့်ဝင်နေသည်…" },
  finishTitle: { en: "Finish signing up", my: "အကောင့်ဖွင့်ခြင်း ပြီးဆုံးရန်" },
  finishIntro: {
    en: "One more step. Choose your gender so OrganTrack shows the right organs for you.",
    my: "နောက်ဆုံးအဆင့် တစ်ခုသာ ကျန်ပါသည်။ OrganTrack က သင့်အတွက် သင့်တော်သော ကိုယ်အင်္ဂါများကို ပြသနိုင်ရန် ကျား/မ ကို ရွေးချယ်ပါ။",
  },
  nameLabel: { en: "Name", my: "အမည်" },
  emailLabel: { en: "Email (from Google)", my: "အီးမေးလ် (Google မှ)" },
  createAccount: { en: "Create my account", my: "ကျွန်ုပ်၏ အကောင့်ကို ဖွင့်ရန်" },
  creating: { en: "Creating account…", my: "အကောင့်ဖွင့်နေသည်…" },
  backToLogin: { en: "Back to log in", my: "အကောင့်ဝင်ရန် စာမျက်နှာသို့ ပြန်သွားရန်" },
};
