// Terms of Service text in English (en) and Burmese (my).
// Keep it accurate to how the app really works:
//  - reports are written by an AI model (via OpenRouter), not fixed rules;
//  - answers are sent to that external AI service, without name or email;
//  - registration collects name, email, gender, password, optional photo.
// Block types: "p" (paragraph), "list" (bullets), "note" (tone: warning | info).

export const LAST_UPDATED = { en: "7 December 2026", my: "၂၀၂၆ ခုနှစ် ဒီဇင်ဘာ ၇ ရက်" };

export const ui = {
  eyebrow: { en: "Legal", my: "ဥပဒေဆိုင်ရာ" },
  title: { en: "Terms of Service", my: "ဝန်ဆောင်မှုစည်းမျဉ်းများ" },
  subtitle: {
    en: "Please read these terms carefully. They explain what OrganTrack does, what it does not do, and how your information is used.",
    my: "ဤစည်းမျဉ်းများကို သေချာစွာ ဖတ်ရှုပါ။ OrganTrack က ဘာလုပ်ပေးသည်၊ ဘာမလုပ်ပေးသည်နှင့် သင့်အချက်အလက်များကို မည်သို့ အသုံးပြုသည်ကို ရှင်းပြထားပါသည်။",
  },
  lastUpdated: { en: "Last updated", my: "နောက်ဆုံး ပြင်ဆင်သည့်ရက်" },
  sectionsCount: { en: "12 sections", my: "အပိုင်း ၁၂ ပိုင်း" },
  summaryTitle: { en: "In short", my: "အကျဉ်းချုပ်" },
  summaryNote: {
    en: "This summary is here to help. The full terms below are what apply.",
    my: "ဤအကျဉ်းချုပ်သည် နားလည်လွယ်စေရန်သာ ဖြစ်ပြီး အောက်ပါ စည်းမျဉ်းအပြည့်အစုံသာ အကျုံးဝင်ပါသည်။",
  },
  summary: [
    {
      en: "OrganTrack is a wellness guide, not a doctor. It does not diagnose or treat illness.",
      my: "OrganTrack သည် ကျန်းမာရေး လမ်းညွှန်တစ်ခုသာ ဖြစ်ပြီး ဆရာဝန် မဟုတ်ပါ။ ရောဂါကို အတည်ပြုခြင်း သို့မဟုတ် ကုသခြင်း မပြုပါ။",
    },
    {
      en: "Your reports are written by AI from your answers. To create them, your answers are sent to an external AI service. Your name and email are not sent.",
      my: "သင့်အစီရင်ခံစာများကို သင့်အဖြေများမှ AI က ရေးသားပေးပါသည်။ ထိုသို့ ဖန်တီးရန် သင့်အဖြေများကို ပြင်ပ AI ဝန်ဆောင်မှုထံ ပေးပို့ပါသည်။ သင့်အမည်နှင့် အီးမေးလ်ကို မပို့ပါ။",
    },
    {
      en: "Keep your password private. You are responsible for what happens on your account.",
      my: "သင့်စကားဝှက်ကို လျှို့ဝှက်ထားပါ။ သင့်အကောင့်ပေါ်တွင် ဖြစ်ပေါ်သမျှအတွက် သင်တာဝန်ရှိပါသည်။",
    },
    {
      en: "You can edit your profile or log out at any time.",
      my: "သင့်ပရိုဖိုင်ကို အချိန်မရွေး ပြင်ဆင်နိုင်ပြီး အကောင့်မှ ထွက်နိုင်ပါသည်။",
    },
  ],
  contents: { en: "Contents", my: "မာတိကာ" },
  back: { en: "Back", my: "နောက်သို့" },
  backToSignUp: { en: "Back to sign up", my: "မှတ်ပုံတင်ခြင်းသို့ ပြန်သွားရန်" },
  readThenDecide: {
    en: "Read the terms, then choose Accept or Decline at the end of the page.",
    my: "စည်းမျဉ်းများကို ဖတ်ရှုပြီးနောက် စာမျက်နှာ အဆုံးတွင် လက်ခံရန် သို့မဟုတ် ငြင်းပယ်ရန်ကို ရွေးချယ်ပါ။",
  },
  goToDecision: { en: "Go to Accept / Decline", my: "လက်ခံ / ငြင်းပယ်ရန်သို့ သွားရန်" },
  decisionTitle: { en: "Do you agree to these terms?", my: "ဤစည်းမျဉ်းများကို သဘောတူပါသလား။" },
  acceptNote: {
    en: 'By choosing "Accept" you confirm that you have read and agree to all the terms above.',
    my: '"လက်ခံရန်" ကိုနှိပ်ခြင်းဖြင့် အထက်ပါ စည်းကမ်းချက်အားလုံးကို ဖတ်ရှုပြီး သဘောတူကြောင်း အတည်ပြုသည်။',
  },
  decline: { en: "Decline", my: "ငြင်းပယ်ရန်" },
  accept: { en: "Accept", my: "လက်ခံရန်" },
  backToTop: { en: "Back to top", my: "အပေါ်သို့" },
  copyright: { en: "© 2026 OrganTrack. All rights reserved.", my: "© ၂၀၂၆ OrganTrack။ မူပိုင်ခွင့် အားလုံး ရယူထားသည်။" },
  language: { en: "Language", my: "ဘာသာစကား" },
};

export const sections = [
  {
    title: { en: "Agreement to these terms", my: "စည်းကမ်းချက်များကို သဘောတူခြင်း" },
    blocks: [
      {
        type: "p",
        en: "By registering, logging in, or using OrganTrack, you confirm that you have read, understood, and agreed to these Terms of Service. If you do not agree with any part of them, please do not use the service.",
        my: "OrganTrack တွင် မှတ်ပုံတင်ခြင်း၊ အကောင့်ဝင်ခြင်း သို့မဟုတ် အသုံးပြုခြင်းဖြင့် ဤစည်းကမ်းချက်များကို ဖတ်ရှုပြီး နားလည်ကာ သဘောတူကြောင်း အသိအမှတ်ပြုသည်။ မည်သည့်အပိုင်းကိုမဆို သဘောမတူပါက ဤဝန်ဆောင်မှုကို အသုံးမပြုပါနှင့်။",
      },
    ],
  },
  {
    title: { en: "What OrganTrack does", my: "စနစ်၏ ရည်ရွယ်ချက်" },
    blocks: [
      {
        type: "p",
        en: "OrganTrack is a health habit and symptom tracking service that helps you:",
        my: "OrganTrack သည် အသုံးပြုသူများအား ကူညီရန် ဒီဇိုင်းထုတ်ထားသော ကျန်းမာရေးအလေ့အထနှင့် ရောဂါလက္ခဏာခြေရာခံစနစ်ဖြစ်သည်-",
      },
      {
        type: "list",
        items: [
          {
            en: "Track your daily habits and lifestyle",
            my: "နေ့စဉ်အလေ့အထများနှင့် ဘဝနေထိုင်မှုပုံစံရွေးချယ်မှုများကို ခြေရာခံပါ",
          },
          {
            en: "Check symptoms related to a specific organ",
            my: "သက်ဆိုင်ရာ အင်္ဂါအစိတ်အပိုင်းများနှင့် ဆက်စပ်သော ရောဂါလက္ခဏာများကို စောင့်ကြည့်ပါ",
          },
          {
            en: "See which habits are building up on each organ",
            my: "ကိုယ်အင်္ဂါတစ်ခုစီအပေါ် စုလာသော အလေ့အထများကို ကြည့်ရှုပါ",
          },
        ],
      },
      {
        type: "note",
        tone: "warning",
        en: "OrganTrack is not a medical diagnosis tool and does not replace professional medical advice.",
        my: "OrganTrack သည် ဆေးဘက်ဆိုင်ရာ ရောဂါရှာဖွေရေးကိရိယာမဟုတ်ဘဲ ပရော်ဖက်ရှင်နယ်ဆေးဘက်ဆိုင်ရာအကြံဉာဏ်ကို အစားထိုးခြင်းမပြုပါ။",
      },
    ],
  },
  {
    title: { en: "Who can use OrganTrack", my: "အသုံးပြုသူ အရည်အချင်းပြည့်မီမှု" },
    blocks: [
      { type: "p", en: "To use OrganTrack, you must:", my: "OrganTrack ကို အသုံးပြုရန် အောက်ပါတို့ လိုအပ်သည်-" },
      {
        type: "list",
        items: [
          {
            en: "Be able to provide accurate personal information",
            my: "တိကျသော ကိုယ်ရေးကိုယ်တာအချက်အလက်များ ပေးအပ်နိုင်ရမည်",
          },
          {
            en: "Use the service for personal, non-commercial purposes",
            my: "ကိုယ်ပိုင်အသုံးပြုရန်အတွက်သာ၊ စီးပွားဖြစ်မဟုတ်သော ရည်ရွယ်ချက်ဖြင့် အသုံးပြုရမည်",
          },
          {
            en: "Keep your login details confidential",
            my: "သင့်အကောင့်ဝင်ရောက်မှုအချက်အလက်များ၏ လျှို့ဝှက်ချက်ကို ထိန်းသိမ်းရန် တာဝန်ရှိသည်",
          },
        ],
      },
    ],
  },
  {
    title: { en: "Your responsibilities", my: "အသုံးပြုသူ၏ တာဝန်များ" },
    blocks: [
      { type: "p", en: "As a user, you agree to:", my: "အသုံးပြုသူအနေဖြင့် သင်သဘောတူသည်မှာ-" },
      {
        type: "list",
        items: [
          { en: "Give accurate and truthful answers", my: "တိကျမှန်ကန်သော အချက်အလက်များ ပေးအပ်ပါ" },
          {
            en: "Use the service only for lawful and intended purposes",
            my: "တရားဝင်နှင့် ရည်ရွယ်ထားသော ရည်ရွယ်ချက်များအတွက်သာ အသုံးပြုပါ",
          },
          {
            en: "Not misuse, hack, or try to disrupt the service",
            my: "စနစ်၏ လုပ်ဆောင်ချက်ကို အလွဲသုံးစားလုပ်ခြင်း၊ ဟက်ကင်းလုပ်ခြင်း သို့မဟုတ် အနှောင့်အယှက်ပေးရန် ကြိုးပမ်းခြင်းမပြုရ",
          },
          { en: "Keep your account details secure", my: "သင့်အကောင့်အချက်အလက်များကို လုံခြုံအောင်ထားပါ" },
        ],
      },
      {
        type: "p",
        en: "You are fully responsible for all activity that happens under your account.",
        my: "သင့်အကောင့်အောက်တွင် ဖြစ်ပေါ်လာသော လုပ်ဆောင်ချက်အားလုံးအတွက် သင်သည် အပြည့်အဝတာဝန်ရှိသည်။",
      },
    ],
  },
  {
    title: { en: "Health disclaimer", my: "ကျန်းမာရေးဆိုင်ရာ ငြင်းဆိုချက်" },
    blocks: [
      {
        type: "list",
        items: [
          {
            en: "The results, suggestions and warnings in OrganTrack are for general information only.",
            my: "OrganTrack မှပေးသော ကျန်းမာရေးရလဒ်များ၊ အကြံပြုချက်များနှင့် သတိပေးချက်များသည် သတင်းအချက်အလက်အတွက်သာဖြစ်သည်။",
          },
          {
            en: "Habit counts and warnings come from fixed rules; notes and symptom reports are written by an artificial intelligence (AI) model. Both may be incomplete or wrong.",
            my: "အလေ့အထ ရေတွက်ချက်များနှင့် သတိပေးချက်များသည် သတ်မှတ်ထားသော စည်းမျဉ်းများမှ ဖြစ်ပြီး မှတ်ချက်များနှင့် လက္ခဏာ အစီရင်ခံစာများကို ဉာဏ်ရည်တု (AI) မော်ဒယ်က ရေးသားပါသည်။ နှစ်မျိုးစလုံး မပြည့်စုံခြင်း သို့မဟုတ် မှားယွင်းခြင်း ရှိနိုင်ပါသည်။",
          },
          {
            en: "OrganTrack does not guarantee medical accuracy.",
            my: "စနစ်သည် ဆေးဘက်ဆိုင်ရာ တိကျမှုကို အာမခံချက်မပေးပါ။",
          },
          {
            en: "Always talk to a qualified healthcare professional about medical concerns.",
            my: "ဆေးဘက်ဆိုင်ရာ စိုးရိမ်မှုများအတွက် အရည်အချင်းပြည့်မီသော ကျန်းမာရေးစောင့်ရှောက်မှုပညာရှင်နှင့် အမြဲတိုင်ပင်ပါ။",
          },
          {
            en: "OrganTrack supports awareness and prevention. It is not for diagnosis or treatment.",
            my: "OrganTrack သည် ရောဂါရှာဖွေခြင်း သို့မဟုတ် ကုသခြင်းအတွက်မဟုတ်ဘဲ သတိပြုမိစေရန်နှင့် ကာကွယ်ရန်အတွက် ရည်ရွယ်ပါသည်။",
          },
        ],
      },
      {
        type: "note",
        tone: "warning",
        en: "If you have severe or sudden symptoms, do not wait for a report: seek medical help or call your local emergency number immediately.",
        my: "ပြင်းထန်သော သို့မဟုတ် ရုတ်တရက် ရောဂါလက္ခဏာများ ရှိပါက အစီရင်ခံစာကို မစောင့်ပါနှင့်။ ဆေးကုသမှု ချက်ချင်း ရယူပါ သို့မဟုတ် အရေးပေါ်ဖုန်းနံပါတ်သို့ ချက်ချင်း ဆက်သွယ်ပါ။",
      },
    ],
  },
  {
    title: { en: "Information we collect and how we use it", my: "ဒေတာစုဆောင်းခြင်းနှင့် အသုံးပြုခြင်း" },
    blocks: [
      { type: "p", en: "OrganTrack collects and stores:", my: "OrganTrack သည် အောက်ပါတို့ကို စုဆောင်း သိမ်းဆည်းပါသည်-" },
      {
        type: "list",
        items: [
          {
            en: "Account details: your name, email, gender and password (the password is never stored as plain text)",
            my: "အကောင့်အချက်အလက်များ- သင့်အမည်၊ အီးမေးလ်၊ ကျား/မ နှင့် စကားဝှက် (စကားဝှက်ကို မူရင်းစာသားအတိုင်း ဘယ်တော့မှ မသိမ်းပါ)",
          },
          {
            en: "A profile photo, if you choose to add one, and your language preference",
            my: "သင်ထည့်ရန် ရွေးချယ်ပါက ပရိုဖိုင်ဓာတ်ပုံနှင့် သင်နှစ်သက်သော ဘာသာစကား",
          },
          {
            en: "Your daily check-in and symptom answers",
            my: "သင့်နေ့စဉ် စစ်ဆေးမှုနှင့် ရောဂါလက္ခဏာ အဖြေများ",
          },
          {
            en: "Your optional Health Profile information (conditions, medicines, operations, allergies, lifestyle, family history, and readings), if you choose to fill it in",
            my: "သင်ဖြည့်သွင်းရန် ရွေးချယ်ပါက သင့်ကျန်းမာရေး မှတ်တမ်း အချက်အလက်များ (ရောဂါများ၊ ဆေးများ၊ ခွဲစိတ်မှုများ၊ ဓာတ်မတည့်မှုများ၊ နေထိုင်မှုပုံစံ၊ မိသားစု ကျန်းမာရေးနှင့် တိုင်းတာချက်များ)",
          },
          {
            en: "The habit summaries, warnings, and reports created from your answers",
            my: "သင့်အဖြေများမှ ဖန်တီးထားသော အလေ့အထ အကျဉ်းချုပ်များ၊ သတိပေးချက်များနှင့် အစီရင်ခံစာများ",
          },
        ],
      },
      { type: "p", en: "We use this information only to:", my: "ဤဒေတာကို အောက်ပါအတွက်သာ အသုံးပြုသည်-" },
      {
        type: "list",
        items: [
          { en: "Create your habit results and reports", my: "သင့်အလေ့အထ ရလဒ်များနှင့် အစီရင်ခံစာများ ဖန်တီးရန်" },
          { en: "Show your results and history", my: "ရလဒ်များနှင့် မှတ်တမ်းများ ပြသရန်" },
          { en: "Keep the service working and improve it", my: "စနစ်၏ လုပ်ဆောင်နိုင်စွမ်းကို ထိန်းသိမ်းရန်နှင့် မြှင့်တင်ရန်" },
        ],
      },
      {
        type: "note",
        tone: "info",
        en: "AI processing: to write your daily note and symptom reports, information from your answers (and from your health profile, if you agreed to that) is sent securely to an external AI service. Your name and email are not sent. By accepting these terms you agree to this processing.",
        my: "AI ဖြင့် လုပ်ဆောင်ခြင်း- နေ့စဉ် မှတ်ချက်နှင့် လက္ခဏာ အစီရင်ခံစာ ရေးရန် သင့်အဖြေများမှ အချက်အလက် (သင် သဘောတူထားပါက ကျန်းမာရေး မှတ်တမ်းမှ အချက်အလက်ပါ) ကို ပြင်ပ AI ဝန်ဆောင်မှုထံ လုံခြုံစွာ ပေးပို့ပါသည်။ သင့်အမည်နှင့် အီးမေးလ်ကို မပို့ပါ။ ဤစည်းမျဉ်းများကို လက်ခံခြင်းဖြင့် ဤလုပ်ဆောင်မှုကို သဘောတူပါသည်။",
      },
      {
        type: "p",
        en: "We do not sell your information. Apart from the AI service described above, we do not share it with third parties without your consent, unless the law requires it.",
        my: "သင့်အချက်အလက်များကို ရောင်းချခြင်း မပြုပါ။ အထက်ဖော်ပြပါ AI ဝန်ဆောင်မှုမှအပ ဥပဒေအရ လိုအပ်ခြင်းမရှိလျှင် သင့်ခွင့်ပြုချက်မရှိဘဲ တတိယအဖွဲ့အစည်းများနှင့် မျှဝေမည် မဟုတ်ပါ။",
      },
    ],
  },
  {
    title: { en: "Data security", my: "ဒေတာလုံခြုံရေး" },
    blocks: [
      {
        type: "p",
        en: "We take reasonable measures to protect your data. However:",
        my: "ကျွန်ုပ်တို့သည် အသုံးပြုသူဒေတာကို ကာကွယ်ရန် သင့်လျော်သောအစီအမံများ ဆောင်ရွက်ပါသည်။ သို့သော်-",
      },
      {
        type: "list",
        items: [
          { en: "No system is completely secure", my: "မည်သည့်စနစ်မျှ လုံးဝလုံခြုံမှုမရှိပါ" },
          {
            en: "OrganTrack cannot guarantee absolute data protection",
            my: "OrganTrack သည် အကြွင်းမဲ့ဒေတာကာကွယ်မှုကို အာမမခံနိုင်ပါ",
          },
          {
            en: "You are responsible for keeping your login details safe",
            my: "အသုံးပြုသူများသည် ၎င်းတို့၏ အကောင့်ဝင်ရောက်မှုအသေးစိတ်များကို ကာကွယ်ရန် တာဝန်ရှိသည်",
          },
        ],
      },
    ],
  },
  {
    title: { en: "Changing or suspending your account", my: "အကောင့်ပြုပြင်ခြင်းနှင့် ရပ်ဆိုင်းခြင်း" },
    blocks: [
      {
        type: "list",
        items: [
          {
            en: "You may edit your profile information at any time",
            my: "အသုံးပြုသူများသည် ၎င်းတို့၏ ပရိုဖိုင်အချက်အလက်များကို အချိန်မရွေး ပြင်ဆင်နိုင်သည်",
          },
          {
            en: "OrganTrack may suspend or close accounts if misuse or violations occur",
            my: "အလွဲသုံးစားမှု သို့မဟုတ် ချိုးဖောက်မှုများရှိပါက OrganTrack သည် အကောင့်များကို ဆိုင်းငံ့ခြင်း သို့မဟုတ် ရပ်ဆိုင်းခြင်း ပြုလုပ်ပိုင်ခွင့်ရှိသည်",
          },
          {
            en: "You may log out at any time to protect your data",
            my: "အသုံးပြုသူများသည် ၎င်းတို့၏ဒေတာကို ကာကွယ်ရန် အချိန်မရွေး အကောင့်ထွက်နိုင်သည်",
          },
        ],
      },
    ],
  },
  {
    title: { en: "Service availability", my: "စနစ်ရရှိနိုင်မှု" },
    blocks: [
      {
        type: "p",
        en: 'OrganTrack is provided "as is". It may be unavailable at times because of maintenance or technical problems, and we do not guarantee uninterrupted access.',
        my: 'OrganTrack ကို "ရှိသည့်အတိုင်း" အခြေခံဖြင့် ပံ့ပိုးထားသည်။ ပြုပြင်ထိန်းသိမ်းမှု သို့မဟုတ် နည်းပညာဆိုင်ရာ ပြဿနာများကြောင့် ယာယီရပ်နားမှုများ ဖြစ်ပေါ်နိုင်သည်။',
      },
      {
        type: "p",
        en: "Reports depend on an external AI service. A report may be delayed or fail; when that happens you can try again.",
        my: "အစီရင်ခံစာများသည် ပြင်ပ AI ဝန်ဆောင်မှုအပေါ် မူတည်ပါသည်။ အစီရင်ခံစာ နောက်ကျခြင်း သို့မဟုတ် မအောင်မြင်ခြင်း ဖြစ်နိုင်ပြီး ထိုသို့ဖြစ်ပါက ထပ်မံ ကြိုးစားနိုင်ပါသည်။",
      },
    ],
  },
  {
    title: { en: "Limitation of liability", my: "တာဝန်ယူမှုကန့်သတ်ချက်" },
    blocks: [
      {
        type: "p",
        en: "OrganTrack and its developers are not liable for:",
        my: "OrganTrack နှင့် ၎င်း၏ developer များသည် အောက်ပါတို့အတွက် တာဝန်မယူပါ-",
      },
      {
        type: "list",
        items: [
          {
            en: "Health decisions made based on the service's results",
            my: "စနစ်ထုတ်လုပ်မှုများအပေါ် အခြေခံ၍ ပြုလုပ်သော ကျန်းမာရေးဆိုင်ရာ ဆုံးဖြတ်ချက်များ",
          },
          { en: "Data loss caused by technical problems", my: "နည်းပညာဆိုင်ရာ ပြဿနာများကြောင့် ဒေတာဆုံးရှုံးမှု" },
          {
            en: "Any indirect or consequential damages",
            my: "သွယ်ဝိုက်သော သို့မဟုတ် နောက်ဆက်တွဲ ပျက်စီးဆုံးရှုံးမှုများ",
          },
        ],
      },
      {
        type: "p",
        en: "You use the service at your own risk.",
        my: "စနစ်အသုံးပြုမှုသည် သင့်ကိုယ်ပိုင်အန္တရာယ်ဖြစ်သည်။",
      },
    ],
  },
  {
    title: { en: "Changes to these terms", my: "စည်းကမ်းချက်များ ပြောင်းလဲခြင်း" },
    blocks: [
      {
        type: "p",
        en: "We may update these Terms of Service at any time. If you keep using OrganTrack after a change, that means you accept the updated terms.",
        my: "OrganTrack သည် ဤစည်းကမ်းချက်များကို အချိန်မရွေး ပြင်ဆင်ခြင်း သို့မဟုတ် ပြောင်းလဲပိုင်ခွင့်ရှိသည်။ ပြောင်းလဲပြီးနောက် ဆက်လက် အသုံးပြုပါက ပြင်ဆင်ထားသော စည်းကမ်းချက်များကို လက်ခံသည်ဟု မှတ်ယူပါမည်။",
      },
    ],
  },
  {
    title: { en: "Contact", my: "ဆက်သွယ်ရန်အချက်အလက်" },
    blocks: [
      {
        type: "p",
        en: "If you have questions or concerns about these terms, please contact the OrganTrack team.",
        my: "ဤစည်းကမ်းချက်များနှင့်ပတ်သက်၍ မေးခွန်းများ သို့မဟုတ် စိုးရိမ်မှုများရှိပါက OrganTrack ဖွံ့ဖြိုးရေးအဖွဲ့ထံ ဆက်သွယ်ပါ။",
      },
    ],
  },
];
