// Text for the Login and Register pages, in English (en) and Burmese (my).
// "my" is the Burmese code these pages, Terms and router state use.

/**
 * Pick the page language: router state first (Landing, Terms and Register
 * pass it), then a ?lang= link, then the landing page choice, then English.
 */
export function formatAuthDigits(value, lang) {
  const digits = "၀၁၂၃၄၅၆၇၈၉";
  const str = String(value);
  return lang === "my" ? str.replace(/\d/g, (d) => digits[Number(d)]) : str;
}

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
  previewTitle: { en: "Your organs", my: "သင့်ကိုယ်အင်္ဂါများ" },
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
  verified: {
    en: "Your email is verified! Please log in to continue.",
    my: "သင့်အီးမေးလ်ကို အတည်ပြုပြီးပါပြီ။ ဆက်လက်အသုံးပြုရန် အကောင့်ဝင်ပါ။",
  },
  emailNotVerified: {
    en: "Your email address is not verified yet. Please check your inbox for the verification link, or resend a new one.",
    my: "သင့်အီးမေးလ်ကို အတည်မပြုရသေးပါ။ အတည်ပြုလင့်ခ်အတွက် သင့်ဝင်စာပုံးကို စစ်ဆေးပါ သို့မဟုတ် လင့်ခ်အသစ် ထပ်ပို့ပါ။",
  },
  resendVerification: {
    en: "Resend verification email",
    my: "အတည်ပြုအီးမေးလ် ထပ်ပို့ရန်",
  },
  resendingVerification: {
    en: "Sending…",
    my: "ပို့နေသည်…",
  },
  resendSuccess: {
    en: "If your email needs verification, a new link has been sent. Please check your inbox and spam folder.",
    my: "အတည်ပြုရန် လိုအပ်ပါက လင့်ခ်အသစ် ပို့ပေးပြီးပါပြီ။ သင့်ဝင်စာပုံးနှင့် Spam ဖိုင်တွဲကို စစ်ဆေးပါ။",
  },
  forgotLink: { en: "Forgot password?", my: "စကားဝှက် မေ့နေပါသလား?" },
  passwordReset: {
    en: "Your password has been reset. Please log in with your new password.",
    my: "သင့်စကားဝှက်ကို ပြန်သတ်မှတ်ပြီးပါပြီ။ စကားဝှက်အသစ်ဖြင့် အကောင့်ဝင်ပါ။",
  },
  authRequired: {
    en: "Please log in to open that page.",
    my: "ထိုစာမျက်နှာကို ဖွင့်ရန် အကောင့်ဝင်ပါ။",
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
    { en: "Daily habits linked to 15 organs", my: "ကိုယ်အင်္ဂါ ၁၅ ခုနှင့် ဆက်စပ်သော နေ့စဉ် အလေ့အထများ" },
    { en: "See which habits build up on each organ", my: "ကိုယ်အင်္ဂါတစ်ခုစီအပေါ် စုလာသော အလေ့အထများကို ကြည့်ပါ" },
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
    { en: "A few quick questions due each day", my: "တစ်နေ့လျှင် ဖြေရန်ရှိသော မေးခွန်းအနည်းငယ်သာ" },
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

export const verifyText = {
  sendFailed: {
    en: "Your account was created, but we could not send the verification email. Please press the button below to send it again.",
    my: "သင့်အကောင့်ကို ဖွင့်ပြီးပါပြီ။ သို့သော် အတည်ပြုအီးမေးလ်ကို ပို့၍ မရပါ။ ထပ်ပို့ရန် အောက်ပါခလုတ်ကို နှိပ်ပါ။",
  },
  pageTitle: { en: "Verify email — OrganTrack", my: "အီးမေးလ် အတည်ပြုရန် — OrganTrack" },
  title: { en: "Check your email", my: "သင့်အီးမေးလ်ကို စစ်ဆေးပါ" },
  subtitleWithEmail: {
    en: "We sent a verification link to the email below. Tap the link inside to activate your account.",
    my: "အောက်ပါအီးမေးလ်သို့ အတည်ပြုလင့်ခ် ပို့ပေးပြီးပါပြီ။ သင့်အကောင့်ကို စတင်အသုံးပြုနိုင်ရန် အီးမေးလ်ထဲမှ လင့်ခ်ကို နှိပ်ပါ။",
  },
  subtitleNoEmail: {
    en: "Enter the email you signed up with and we will send you a fresh verification link.",
    my: "အကောင့်ဖွင့်ထားသော အီးမေးလ်ကို ထည့်သွင်းပါ။ အတည်ပြုလင့်ခ်အသစ် ပို့ပေးပါမည်။",
  },
  spamHint: {
    en: "The link expires in 60 minutes. Can't find it? Check your spam or junk folder.",
    my: "လင့်ခ်သည် မိနစ် ၆၀ အတွင်း သက်တမ်းကုန်ဆုံးပါမည်။ မတွေ့ပါက Spam သို့မဟုတ် Junk ဖိုင်တွဲကို စစ်ဆေးပါ။",
  },
  resend: { en: "Resend verification email", my: "အတည်ပြုအီးမေးလ် ထပ်ပို့ရန်" },
  sendNewLink: { en: "Send a new link", my: "လင့်ခ်အသစ် ပို့ရန်" },
  sending: { en: "Sending…", my: "ပို့နေသည်…" },
  resendCooldown: {
    en: "You can request another email in",
    my: "နောက်တစ်ကြိမ် ထပ်ပို့နိုင်ရန် ကျန်ရှိချိန်-",
  },
  secondsShort: { en: "s", my: " စက္ကန့်" },
  resendSent: {
    en: "If an unverified account exists for that email, a verification link has been sent. Please check your inbox.",
    my: "ထိုအီးမေးလ်ဖြင့် အတည်မပြုရသေးသော အကောင့်ရှိပါက အတည်ပြုလင့်ခ် ပို့ပေးပြီးပါပြီ။ သင့်ဝင်စာပုံးကို စစ်ဆေးပါ။",
  },
  expiredTitle: { en: "Verification link expired", my: "အတည်ပြုလင့်ခ် သက်တမ်းကုန်သွားပါပြီ" },
  expiredMessage: {
    en: "This verification link has expired or is no longer valid. Enter your email below to get a fresh link.",
    my: "ဤအတည်ပြုလင့်ခ်သည် သက်တမ်းကုန်သွားပြီ သို့မဟုတ် အသုံးမပြုနိုင်တော့ပါ။ လင့်ခ်အသစ်ရယူရန် သင့်အီးမေးလ်ကို အောက်တွင် ထည့်ပါ။",
  },
  invalidTitle: { en: "Invalid verification link", my: "အတည်ပြုလင့်ခ် မမှန်ကန်ပါ" },
  invalidMessage: {
    en: "This verification link is not valid. Enter your email below to receive a new link.",
    my: "ဤအတည်ပြုလင့်ခ် မမှန်ကန်ပါ။ လင့်ခ်အသစ်ရယူရန် သင့်အီးမေးလ်ကို အောက်တွင် ထည့်ပါ။",
  },
  failedTitle: { en: "Too many attempts", my: "ကြိုးစားမှု များလွန်းပါသည်" },
  failedMessage: {
    en: "Too many verification attempts. Please wait a minute or request a new link below.",
    my: "အတည်ပြုရန် ကြိုးစားမှု များလွန်းပါသည်။ တစ်မိနစ်ခန့် စောင့်ပါ သို့မဟုတ် အောက်တွင် လင့်ခ်အသစ် တောင်းဆိုပါ။",
  },
  verifiedTitle: { en: "Email verified", my: "အီးမေးလ် အတည်ပြုပြီးပါပြီ" },
  verifiedMessage: {
    en: "Your email is verified. You can log in to your OrganTrack account now.",
    my: "သင့်အီးမေးလ်ကို အတည်ပြုပြီးပါပြီ။ ယခု OrganTrack အကောင့်သို့ ဝင်ရောက်နိုင်ပါပြီ။",
  },
  goToLogin: { en: "Go to log in", my: "အကောင့်ဝင်ရန် စာမျက်နှာသို့" },
  backToLogin: { en: "Back to log in", my: "အကောင့်ဝင်ရန် စာမျက်နှာသို့ ပြန်သွားရန်" },
  differentEmail: { en: "Use a different email", my: "အခြားအီးမေးလ် သုံးရန်" },
  asideTitle: {
    en: "One quick step to protect your account",
    my: "သင့်အကောင့်ကို ကာကွယ်ရန် လွယ်ကူသော အဆင့်တစ်ခု",
  },
  asidePoints: [
    { en: "Confirms we have the right email address", my: "မှန်ကန်သော အီးမေးလ်ဖြစ်ကြောင်း အတည်ပြုပေးသည်" },
    { en: "Protects your health records from unauthorized sign-ups", my: "သင့်ကျန်းမာရေး အချက်အလက်များကို ခွင့်ပြုချက်မရှိဘဲ အသုံးပြုခြင်းမှ ကာကွယ်ပေးသည်" },
    { en: "Takes just one tap from your inbox", my: "သင့်အီးမေးလ်မှ တစ်ချက်နှိပ်ရုံဖြင့် ပြီးစီးပါသည်" },
  ],
};

// Forgot password: the "send me a link" page.
export const forgotText = {
  pageTitle: { en: "Forgot password — OrganTrack", my: "စကားဝှက် မေ့နေပါသလား — OrganTrack" },
  title: { en: "Forgot your password?", my: "စကားဝှက် မေ့နေပါသလား?" },
  subtitle: {
    en: "Enter the email you signed up with. We will send you a link to choose a new password.",
    my: "အကောင့်ဖွင့်ထားသော အီးမေးလ်ကို ထည့်ပါ။ စကားဝှက်အသစ် ရွေးချယ်ရန် လင့်ခ်တစ်ခု ပို့ပေးပါမည်။",
  },
  submit: { en: "Send reset link", my: "ပြန်သတ်မှတ်ရန် လင့်ခ် ပို့ရန်" },
  sending: { en: "Sending…", my: "ပို့နေသည်…" },
  sent: {
    en: "If an account exists for that email, we've sent a link to reset your password. Please check your inbox and spam folder.",
    my: "ထိုအီးမေးလ်ဖြင့် အကောင့်ရှိပါက စကားဝှက် ပြန်သတ်မှတ်ရန် လင့်ခ် ပို့ပေးပြီးပါပြီ။ သင့်ဝင်စာပုံးနှင့် Spam ဖိုင်တွဲကို စစ်ဆေးပါ။",
  },
  cooldown: {
    en: "You can ask for another link in",
    my: "နောက်တစ်ကြိမ် လင့်ခ် တောင်းနိုင်ရန် ကျန်ရှိချိန်-",
  },
  secondsShort: { en: "s", my: " စက္ကန့်" },
  backToLogin: { en: "Back to log in", my: "အကောင့်ဝင်ရန် စာမျက်နှာသို့ ပြန်သွားရန်" },
  asideTitle: {
    en: "Getting back in is simple",
    my: "ပြန်လည် ဝင်ရောက်ရန် လွယ်ကူပါသည်",
  },
  asidePoints: [
    { en: "We email you a secure link", my: "လုံခြုံသော လင့်ခ်တစ်ခုကို အီးမေးလ်ဖြင့် ပို့ပေးပါမည်" },
    { en: "Your health records stay as they are", my: "သင့်ကျန်းမာရေး မှတ်တမ်းများ မပြောင်းလဲဘဲ ရှိနေပါမည်" },
    { en: "If you don't see it, check your spam folder", my: "မတွေ့ပါက Spam ဖိုင်တွဲကို စစ်ဆေးပါ" },
  ],
};

// Reset password: the page the emailed link opens.
export const resetText = {
  pageTitle: { en: "Reset password — OrganTrack", my: "စကားဝှက် ပြန်သတ်မှတ်ရန် — OrganTrack" },
  title: { en: "Choose a new password", my: "စကားဝှက်အသစ် ရွေးချယ်ပါ" },
  subtitle: {
    en: "Type your new password twice to make sure it is right.",
    my: "စကားဝှက်အသစ်ကို မှန်ကန်ကြောင်း သေချာစေရန် နှစ်ကြိမ် ရိုက်ထည့်ပါ။",
  },
  newPassword: { en: "New password", my: "စကားဝှက်အသစ်" },
  confirmPassword: { en: "Confirm new password", my: "စကားဝှက်အသစ် ထပ်မံထည့်ပါ" },
  submit: { en: "Reset password", my: "စကားဝှက် ပြန်သတ်မှတ်ရန်" },
  submitting: { en: "Saving…", my: "သိမ်းဆည်းနေသည်…" },
  invalidTitle: { en: "This link cannot be used", my: "ဤလင့်ခ်ကို အသုံးပြု၍ မရပါ" },
  invalidMessage: {
    en: "This reset link is invalid or has expired. Please ask for a new one.",
    my: "ဤလင့်ခ်သည် မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ လင့်ခ်အသစ် တောင်းဆိုပါ။",
  },
  invalidLink: {
    en: "This reset link is invalid or has expired. Please ask for a new one.",
    my: "ဤလင့်ခ်သည် မမှန်ကန်ပါ သို့မဟုတ် သက်တမ်းကုန်သွားပါပြီ။ လင့်ခ်အသစ် တောင်းဆိုပါ။",
  },
  requestNewLink: { en: "Ask for a new link", my: "လင့်ခ်အသစ် တောင်းဆိုရန်" },
  mismatch: registerText.mismatch,
  passwordWeak: registerText.passwordWeak,
  passwordRequired: { en: "Please enter a new password.", my: "စကားဝှက်အသစ် ထည့်ပါ။" },
  confirmRequired: registerText.confirmRequired,
  checkFields: registerText.checkFields,
  asideTitle: {
    en: "Pick a password only you know",
    my: "သင်တစ်ဦးတည်း သိသော စကားဝှက်ကို ရွေးပါ",
  },
  asidePoints: [
    { en: "Use at least 8 characters", my: "အနည်းဆုံး စာလုံး ၈ လုံး သုံးပါ" },
    { en: "Mix letters, a number and a symbol", my: "စာလုံး၊ ဂဏန်းနှင့် သင်္ကေတ ရောစပ်ပါ" },
    { en: "You will log in with it right after", my: "သိမ်းပြီးသည်နှင့် ၎င်းဖြင့် အကောင့်ဝင်နိုင်ပါမည်" },
  ],
};
