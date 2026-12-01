// Text for the edit profile page (/EditProfile). Codes: en / mm.
// Password rule labels are shared with sign-up (components/auth/authText.js).

export const pText = {
  back: { en: "Back to settings", mm: "ဆက်တင်များသို့ ပြန်သွားရန်" },
  title: { en: "Edit profile", mm: "ကိုယ်ရေးအချက်အလက် ပြင်ဆင်ရန်" },
  subtitle: {
    en: "Change your photo, name, gender or password.",
    mm: "ဓာတ်ပုံ၊ အမည်၊ လိင် သို့မဟုတ် စကားဝှက်ကို ပြောင်းလဲပါ။",
  },

  subtitleGoogle: {
    en: "Change your photo, name or gender.",
    mm: "ဓာတ်ပုံ၊ အမည် သို့မဟုတ် လိင်ကို ပြောင်းလဲပါ။",
  },
  googleConnected: { en: "Connected with Google", mm: "Google နှင့် ချိတ်ဆက်ထားသည်" },

  photoTitle: { en: "Profile photo", mm: "ပရိုဖိုင် ဓာတ်ပုံ" },
  photoHint: { en: "JPG, PNG or GIF, up to 10 MB.", mm: "JPG၊ PNG သို့မဟုတ် GIF၊ 10 MB အထိ။" },
  choosePhoto: { en: "Choose photo", mm: "ဓာတ်ပုံ ရွေးရန်" },
  newPhoto: { en: "New photo selected. Save to keep it.", mm: "ဓာတ်ပုံအသစ် ရွေးထားသည်။ သိမ်းရန် Save ကို နှိပ်ပါ။" },
  undoPhoto: { en: "Undo", mm: "မပြောင်းတော့ပါ" },
  photoType: { en: "Please choose a JPG, PNG or GIF image.", mm: "JPG၊ PNG သို့မဟုတ် GIF ပုံကို ရွေးပါ။" },
  photoSize: { en: "This photo is larger than 10 MB. Please choose a smaller one.", mm: "ဤဓာတ်ပုံသည် 10 MB ထက် ကြီးပါသည်။ ပိုသေးသော ပုံကို ရွေးပါ။" },

  detailsTitle: { en: "Your details", mm: "သင့်အချက်အလက်" },
  name: { en: "Name", mm: "အမည်" },
  nameRequired: { en: "Please enter your name.", mm: "သင့်အမည်ကို ထည့်ပါ။" },
  email: { en: "Email", mm: "အီးမေးလ်" },
  emailHint: { en: "Your email is used to log in and cannot be changed here.", mm: "အီးမေးလ်ကို အကောင့်ဝင်ရန် အသုံးပြုသဖြင့် ဤနေရာတွင် ပြောင်း၍ မရပါ။" },
  gender: { en: "Gender", mm: "လိင်" },
  genderHint: {
    en: "This decides whether the prostate or the uterus is included in your organ report.",
    mm: "သင့်ကိုယ်အင်္ဂါ အစီရင်ခံစာတွင် ဆီးကျိတ် သို့မဟုတ် သားအိမ်ကို ထည့်သွင်းရန် အသုံးပြုပါသည်။",
  },
  male: { en: "Male", mm: "ကျား" },
  female: { en: "Female", mm: "မ" },

  passwordTitle: { en: "Password", mm: "စကားဝှက်" },
  passwordIntro: {
    en: "Leave this closed to keep your current password.",
    mm: "လက်ရှိ စကားဝှက်ကို ဆက်သုံးလိုပါက ဤအပိုင်းကို မဖွင့်ပါနှင့်။",
  },
  changePassword: { en: "Change password", mm: "စကားဝှက် ပြောင်းရန်" },
  keepPassword: { en: "Keep current password", mm: "မပြောင်းတော့ပါ" },
  currentPassword: { en: "Current password", mm: "လက်ရှိ စကားဝှက်" },
  currentRequired: { en: "Please enter your current password.", mm: "သင့်လက်ရှိ စကားဝှက်ကို ထည့်ပါ။" },
  currentWrong: { en: "Your current password is not correct.", mm: "သင့်လက်ရှိ စကားဝှက် မမှန်ပါ။" },
  newPassword: { en: "New password", mm: "စကားဝှက်အသစ်" },
  confirmPassword: { en: "Confirm new password", mm: "စကားဝှက်အသစ်ကို ထပ်ထည့်ပါ" },
  showPassword: { en: "Show password", mm: "စကားဝှက်ကို ပြရန်" },
  hidePassword: { en: "Hide password", mm: "စကားဝှက်ကို ဖျောက်ရန်" },
  passwordRequired: { en: "Please enter a new password.", mm: "စကားဝှက်အသစ် ထည့်ပါ။" },
  passwordWeak: { en: "Your password does not meet all the rules yet.", mm: "စကားဝှက်သည် စည်းမျဉ်းအားလုံးနှင့် မကိုက်ညီသေးပါ။" },
  sameAsCurrent: {
    en: "Choose a new password that is different from your current one.",
    mm: "လက်ရှိ စကားဝှက်နှင့် မတူသော စကားဝှက်အသစ်ကို ရွေးပါ။",
  },
  confirmRequired: { en: "Please type the new password again.", mm: "စကားဝှက်အသစ်ကို ထပ်မံ ရိုက်ထည့်ပါ။" },
  mismatch: { en: "The two passwords do not match.", mm: "စကားဝှက် နှစ်ခု မတူညီပါ။" },
  otherDevices: {
    en: "Changing your password logs you out on your other phones and computers.",
    mm: "စကားဝှက် ပြောင်းပါက အခြားဖုန်းနှင့် ကွန်ပျူတာများမှ အကောင့်ထွက်သွားပါမည်။",
  },
  updatePassword: { en: "Update password", mm: "စကားဝှက် အသစ်ပြောင်းရန်" },
  updatingPassword: { en: "Updating password…", mm: "စကားဝှက် ပြောင်းနေသည်…" },
  passwordSaved: {
    en: "Your password has been updated. Other devices have been logged out.",
    mm: "သင့်စကားဝှက်ကို ပြောင်းလဲပြီးပါပြီ။ အခြားစက်များမှ အကောင့်ထွက်သွားပါပြီ။",
  },
  passwordTooMany: {
    en: "Too many password attempts. Please wait a minute and try again.",
    mm: "စကားဝှက် ပြောင်းရန် ကြိုးစားမှု များလွန်းပါသည်။ တစ်မိနစ်ခန့် စောင့်ပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  passwordSaveFailed: {
    en: "Your password could not be updated. Please check your connection and try again.",
    mm: "စကားဝှက်ကို ပြောင်းလဲ၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },

  save: { en: "Save changes", mm: "သိမ်းရန်" },
  saving: { en: "Saving…", mm: "သိမ်းနေသည်…" },
  cancel: { en: "Cancel", mm: "မလုပ်တော့ပါ" },
  noChanges: { en: "Nothing has changed yet.", mm: "ပြောင်းလဲထားခြင်း မရှိသေးပါ။" },
  saved: { en: "Your profile has been saved.", mm: "သင့်ကိုယ်ရေးအချက်အလက်ကို သိမ်းပြီးပါပြီ။" },
  fixErrors: { en: "Please check the highlighted fields.", mm: "အမှတ်အသားပြထားသော အကွက်များကို စစ်ဆေးပါ။" },
  saveFailed: {
    en: "Your changes could not be saved. Please check your connection and try again.",
    mm: "ပြောင်းလဲမှုများကို သိမ်း၍ မရပါ။ အင်တာနက် ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံ ကြိုးစားပါ။",
  },
  photoSavedOnly: {
    en: "Your photo was saved, but the other changes were not. Please try again.",
    mm: "ဓာတ်ပုံကို သိမ်းပြီးပါပြီ။ သို့သော် အခြားပြောင်းလဲမှုများကို မသိမ်းနိုင်ပါ။ ထပ်မံ ကြိုးစားပါ။",
  },

  loading: { en: "Loading your profile…", mm: "သင့်ကိုယ်ရေးအချက်အလက်ကို ဖွင့်နေသည်…" },
  loadError: { en: "Your profile could not be loaded.", mm: "သင့်ကိုယ်ရေးအချက်အလက်ကို ဖွင့်၍ မရပါ။" },
  retry: { en: "Try again", mm: "ထပ်မံ ကြိုးစားရန်" },
};

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/gif"];
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024; // same as the API (max:10240 KB)
