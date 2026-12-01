// All landing page text, in English (en) and Burmese (mm).
// Every claim here matches what the app really does; keep it that way.
// Status words match the app (Home.jsx): Good / Moderate / Needs Attention.

export const content = {
  en: {
    meta: { title: "OrganTrack — Daily organ health check-in" },
    skip: "Skip to main content",
    brand: "OrganTrack",
    nav: {
      how: "How it works",
      features: "Features",
      organs: "Organs",
      faq: "FAQ",
      login: "Log in",
      getStarted: "Get started",
      menu: "Open menu",
      close: "Close menu",
      language: "Language",
    },
    hero: {
      eyebrow: "Daily organ wellness check-in",
      titleBefore: "See how your daily habits affect ",
      titleHighlight: "your organs",
      titleAfter: "",
      subtitle:
        "Answer simple questions about your food, sleep and lifestyle. OrganTrack turns your answers into clear scores and practical advice for 15 organs, in English or Burmese.",
      primary: "Create free account",
      secondary: "Log in",
      points: ["Free to use", "English & မြန်မာ", "Private to your account"],
    },
    preview: {
      label: "Example of the OrganTrack dashboard",
      greeting: "Good morning",
      checkin: "Today's check-in complete",
      statusTitle: "Today's organ status",
      chartTitle: "Liver score · last 7 days",
      chartChange: "+4 this week",
      tipLabel: "AI suggestion",
      tip: "Drink 2 more glasses of water today.",
    },
    status: {
      good: "Good",
      moderate: "Moderate",
      attention: "Needs Attention",
    },
    how: {
      eyebrow: "How it works",
      title: "Three simple steps, every day",
      subtitle: "No medical knowledge needed. Just answer honestly about your day.",
      stepLabel: "Step",
      steps: [
        {
          title: "Answer today's questions",
          text: "About 60 tap-to-answer questions on meals, sleep, water, stress and activity. Stop anytime: your answers are saved and you can continue later.",
        },
        {
          title: "Get your organ report",
          text: "AI reviews your answers and gives each of your 15 organs a score from 0 to 100, with a short explanation and advice.",
        },
        {
          title: "Follow your progress",
          text: "Scores change gradually from day to day, so your weekly, monthly and yearly charts show real trends, not one-day surprises.",
        },
      ],
    },
    features: {
      eyebrow: "Features",
      title: "Everything you need to look after your organs",
      subtitle: "From today's habits to long-term trends, all in one place.",
      items: [
        {
          title: "Daily check-in",
          text: "One short routine a day builds a clear picture of how you live.",
        },
        {
          title: "Organ dashboard",
          text: "See every organ at a glance as Good, Moderate or Needs Attention.",
        },
        {
          title: "Symptom checker",
          text: "Pick an organ and answer questions about how you feel. Get a risk level, what to do now, and when to see a doctor.",
        },
        {
          title: "Progress charts",
          text: "Compare this week, month or year with the one before.",
        },
        {
          title: "English and Burmese",
          text: "Use the whole app in English or Burmese, and switch at any time.",
        },
        {
          title: "Private to you",
          text: "Your reports and history can only be seen when you are signed in to your account.",
        },
      ],
    },
    organs: {
      eyebrow: "Organs",
      title: "16 organs, one clear view",
      subtitle:
        "Everyone tracks the same 14 core organs. Men also track the prostate, and women the uterus.",
      men: "For men",
      women: "For women",
      names: {
        brain: "Brain",
        heart: "Heart",
        lungs: "Lungs",
        liver: "Liver",
        kidney: "Kidney",
        stomach: "Stomach",
        intestine: "Intestine",
        pancreas: "Pancreas",
        gallBladder: "Gall Bladder",
        bladder: "Bladder",
        bloodVessels: "Blood Vessels",
        muscles: "Muscles",
        bone: "Bone",
        skin: "Skin",
        prostate: "Prostate",
        uterus: "Uterus",
      },
    },
    results: {
      eyebrow: "Easy-to-read results",
      title: "Know where to focus at a glance",
      subtitle:
        "Every organ gets a score from 0 to 100 and a colour, so you never have to guess what your results mean.",
      items: [
        { key: "good", range: "75–100", text: "Keep up your current habits." },
        { key: "moderate", range: "60–74", text: "Some habits need a little attention." },
        {
          key: "attention",
          range: "0–59",
          text: "Change your habits, and talk to a doctor if you have symptoms.",
        },
      ],
      scoreLabel: "Score",
    },
    safety: {
      title: "A health guide, not a doctor",
      text: "OrganTrack gives general wellness guidance created by AI from your answers. It does not diagnose illness or replace medical care. If you feel unwell, please see a doctor.",
      emergency: "In an emergency, call your local emergency number immediately.",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Questions people often ask",
      subtitle: "Can't find your answer? Create an account and explore. It's free.",
      items: [
        {
          q: "Is OrganTrack free?",
          a: "Yes. Creating an account and using every feature is free.",
        },
        {
          q: "Do I need an account?",
          a: "Yes. Your account keeps your reports and charts safe, so you can follow your progress over time.",
        },
        {
          q: "How long does the daily check-in take?",
          a: "It has about 60 multiple-choice questions. You can stop halfway and continue later without losing your answers.",
        },
        {
          q: "Is this a medical diagnosis?",
          a: "No. OrganTrack's results are general wellness guidance. If you have symptoms or feel unwell, please see a doctor.",
        },
        {
          q: "Why does my score change only a little each day?",
          a: "A score can move by at most 2 points per day, so one unusual day doesn't swing your results. Real change shows over weeks.",
        },
        {
          q: "Who can see my health information?",
          a: "Only you, when signed in. To create your report, your answers are sent securely to an AI service. Your name and email are not included.",
        },
        {
          q: "Can I use it on my phone?",
          a: "Yes. OrganTrack works in the web browser on phones, tablets and computers. There is nothing to install.",
        },
      ],
    },
    cta: {
      title: "Start understanding your health today",
      subtitle: "Create your free account and complete your first daily check-in.",
      primary: "Create free account",
      secondaryPrefix: "Already have an account?",
      secondary: "Log in",
    },
    footer: {
      tagline: "Your daily organ health companion.",
      explore: "Explore",
      account: "Account",
      terms: "Terms of service",
      createAccount: "Create account",
      disclaimer:
        "OrganTrack provides general wellness information and is not a medical diagnosis. Always consult a qualified doctor about your health.",
      copyright: "© 2026 OrganTrack. All rights reserved.",
    },
  },

  mm: {
    meta: { title: "OrganTrack — နေ့စဉ် ကိုယ်အင်္ဂါကျန်းမာရေး စစ်ဆေးမှတ်တမ်း" },
    skip: "ပင်မအကြောင်းအရာသို့ သွားရန်",
    brand: "OrganTrack",
    nav: {
      how: "အသုံးပြုပုံ",
      features: "လုပ်ဆောင်ချက်များ",
      organs: "ကိုယ်အင်္ဂါများ",
      faq: "မေးခွန်းများ",
      login: "အကောင့်ဝင်ရန်",
      getStarted: "စတင်ရန်",
      menu: "မီနူးဖွင့်ရန်",
      close: "မီနူးပိတ်ရန်",
      language: "ဘာသာစကား",
    },
    hero: {
      eyebrow: "နေ့စဉ် ကိုယ်အင်္ဂါကျန်းမာရေး စစ်ဆေးမှတ်တမ်း",
      titleBefore: "သင့်နေ့စဉ်အလေ့အထများက ",
      titleHighlight: "ကိုယ်အင်္ဂါများ",
      titleAfter: "ကို မည်သို့ သက်ရောက်သည်ကို သိရှိလိုက်ပါ",
      subtitle:
        "အစားအသောက်၊ အိပ်စက်မှုနှင့် နေထိုင်မှုပုံစံဆိုင်ရာ ရိုးရှင်းသော မေးခွန်းများကို ဖြေဆိုပါ။ OrganTrack က သင့်အဖြေများကို ကိုယ်အင်္ဂါ ၁၅ ခုအတွက် နားလည်လွယ်သော ရမှတ်များနှင့် လက်တွေ့ကျသော အကြံပြုချက်များအဖြစ် အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် ပြောင်းလဲပေးပါသည်။",
      primary: "အခမဲ့ အကောင့်ဖွင့်ရန်",
      secondary: "အကောင့်ဝင်ရန်",
      points: ["အခမဲ့ အသုံးပြုနိုင်သည်", "English နှင့် မြန်မာ", "သင့်အကောင့်တွင်သာ သီးသန့်"],
    },
    preview: {
      label: "OrganTrack မျက်နှာပြင် နမူနာ",
      greeting: "မင်္ဂလာနံနက်ခင်းပါ",
      checkin: "ယနေ့ စစ်ဆေးမှု ပြီးဆုံးပါပြီ",
      statusTitle: "ယနေ့ ကိုယ်အင်္ဂါ အခြေအနေ",
      chartTitle: "အသည်း ရမှတ် · နောက်ဆုံး ၇ ရက်",
      chartChange: "ဤအပတ် +၄",
      tipLabel: "AI အကြံပြုချက်",
      tip: "ယနေ့ ရေ နောက်ထပ် ၂ ခွက် သောက်ပါ။",
    },
    status: {
      good: "ကောင်းမွန်",
      moderate: "ပုံမှန်",
      attention: "သတိထားရန်လိုအပ်",
    },
    how: {
      eyebrow: "အသုံးပြုပုံ",
      title: "နေ့စဉ် ရိုးရှင်းသော အဆင့် ၃ ဆင့်",
      subtitle: "ဆေးပညာ ဗဟုသုတ မလိုအပ်ပါ။ သင့်နေ့ရက်အကြောင်းကို ရိုးသားစွာ ဖြေဆိုရုံသာ။",
      stepLabel: "အဆင့်",
      steps: [
        {
          title: "ယနေ့ မေးခွန်းများကို ဖြေဆိုပါ",
          text: "အစားအစာ၊ အိပ်စက်မှု၊ ရေသောက်မှု၊ စိတ်ဖိစီးမှုနှင့် လှုပ်ရှားမှုဆိုင်ရာ နှိပ်ရုံဖြင့် ဖြေနိုင်သော မေးခွန်း ၆၀ ခန့်။ အချိန်မရွေး ရပ်နားနိုင်ပြီး သင့်အဖြေများကို သိမ်းထားပေးသဖြင့် နောက်မှ ဆက်ဖြေနိုင်ပါသည်။",
        },
        {
          title: "ကိုယ်အင်္ဂါ အစီရင်ခံစာ ရယူပါ",
          text: "AI က သင့်အဖြေများကို သုံးသပ်ပြီး ကိုယ်အင်္ဂါ ၁၅ ခုစီကို ၀ မှ ၁၀၀ အထိ ရမှတ်ပေးကာ အကျဉ်းချုပ် ရှင်းလင်းချက်နှင့် အကြံပြုချက်များကို ပေးပါသည်။",
        },
        {
          title: "တိုးတက်မှုကို စောင့်ကြည့်ပါ",
          text: "ရမှတ်များသည် နေ့စဉ် တဖြည်းဖြည်းသာ ပြောင်းလဲသောကြောင့် အပတ်၊ လ၊ နှစ် အလိုက် ဇယားများက တစ်ရက်တည်း၏ အပြောင်းအလဲမဟုတ်ဘဲ အမှန်တကယ် ပြောင်းလဲမှုကို ပြသပေးပါသည်။",
        },
      ],
    },
    features: {
      eyebrow: "လုပ်ဆောင်ချက်များ",
      title: "ကိုယ်အင်္ဂါများကို ဂရုစိုက်ရန် လိုအပ်သမျှ",
      subtitle: "ယနေ့ အလေ့အထမှသည် ရေရှည် ပြောင်းလဲမှုအထိ တစ်နေရာတည်းတွင်။",
      items: [
        {
          title: "နေ့စဉ် စစ်ဆေးမှတ်တမ်း",
          text: "တစ်နေ့ တစ်ကြိမ် အချိန်အနည်းငယ် ဖြေဆိုခြင်းက သင့်နေထိုင်မှုပုံစံကို ရှင်းလင်းစွာ မြင်နိုင်စေပါသည်။",
        },
        {
          title: "ကိုယ်အင်္ဂါ အခြေအနေ မျက်နှာပြင်",
          text: "ကိုယ်အင်္ဂါတိုင်းကို ကောင်းမွန်၊ ပုံမှန်၊ သတိထားရန်လိုအပ် ဟူ၍ တစ်ချက်တည်းဖြင့် မြင်နိုင်ပါသည်။",
        },
        {
          title: "ရောဂါလက္ခဏာ စစ်ဆေးခြင်း",
          text: "ကိုယ်အင်္ဂါတစ်ခုကို ရွေးပြီး ခံစားရသည်များကို ဖြေဆိုပါ။ အန္တရာယ်အဆင့်၊ ယခု လုပ်ဆောင်သင့်သည်များနှင့် ဆရာဝန်နှင့် ပြသသင့်သည့်အချိန်ကို သိရှိရပါမည်။",
        },
        {
          title: "တိုးတက်မှု ဇယားများ",
          text: "ဤအပတ်၊ ဤလ သို့မဟုတ် ဤနှစ်ကို ယခင်နှင့် နှိုင်းယှဉ်ကြည့်နိုင်ပါသည်။",
        },
        {
          title: "အင်္ဂလိပ်နှင့် မြန်မာ",
          text: "အက်ပ်တစ်ခုလုံးကို အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် အသုံးပြုနိုင်ပြီး အချိန်မရွေး ပြောင်းနိုင်ပါသည်။",
        },
        {
          title: "သင့်အတွက်သာ သီးသန့်",
          text: "သင့်အစီရင်ခံစာများနှင့် မှတ်တမ်းများကို သင့်အကောင့်ဖြင့် ဝင်ရောက်ထားမှသာ ကြည့်ရှုနိုင်ပါသည်။",
        },
      ],
    },
    organs: {
      eyebrow: "ကိုယ်အင်္ဂါများ",
      title: "ကိုယ်အင်္ဂါ ၁၆ ခု၊ ရှင်းလင်းသော မြင်ကွင်းတစ်ခု",
      subtitle:
        "လူတိုင်း အဓိက ကိုယ်အင်္ဂါ ၁၄ ခုကို စောင့်ကြည့်နိုင်ပါသည်။ အမျိုးသားများအတွက် ဆီးကျိတ်ကို၊ အမျိုးသမီးများအတွက် သားအိမ်ကို ထပ်မံ စောင့်ကြည့်ပေးပါသည်။",
      men: "အမျိုးသားများအတွက်",
      women: "အမျိုးသမီးများအတွက်",
      names: {
        brain: "ဦးနှောက်",
        heart: "နှလုံး",
        lungs: "အဆုတ်",
        liver: "အသည်း",
        kidney: "ကျောက်ကပ်",
        stomach: "အစာအိမ်",
        intestine: "အူလမ်းကြောင်း",
        pancreas: "ပန်ကရိယ",
        gallBladder: "သည်းခြေအိတ်",
        bladder: "ဆီးအိမ်",
        bloodVessels: "သွေးကြောများ",
        muscles: "ကြွက်သား",
        bone: "အရိုး",
        skin: "အရေပြား",
        prostate: "ဆီးကျိတ်",
        uterus: "သားအိမ်",
      },
    },
    results: {
      eyebrow: "နားလည်လွယ်သော ရလဒ်များ",
      title: "ဂရုစိုက်ရမည့်နေရာကို တစ်ချက်တည်းဖြင့် သိနိုင်ပါသည်",
      subtitle:
        "ကိုယ်အင်္ဂါတိုင်းအတွက် ၀ မှ ၁၀၀ အထိ ရမှတ်နှင့် အရောင်ကို ပြသပေးသောကြောင့် ရလဒ်၏ အဓိပ္ပာယ်ကို ခန့်မှန်းနေစရာ မလိုပါ။",
      items: [
        { key: "good", range: "၇၅–၁၀၀", text: "လက်ရှိ အလေ့အထများကို ဆက်ထိန်းထားပါ။" },
        { key: "moderate", range: "၆၀–၇၄", text: "အလေ့အထ အချို့ကို အနည်းငယ် ဂရုစိုက်ရန် လိုအပ်ပါသည်။" },
        {
          key: "attention",
          range: "၀–၅၉",
          text: "အလေ့အထများကို ပြောင်းလဲပါ။ ရောဂါလက္ခဏာ ရှိပါက ဆရာဝန်နှင့် တိုင်ပင်ပါ။",
        },
      ],
      scoreLabel: "ရမှတ်",
    },
    safety: {
      title: "ကျန်းမာရေး လမ်းညွှန်တစ်ခုသာ ဖြစ်ပြီး ဆရာဝန် မဟုတ်ပါ",
      text: "OrganTrack သည် သင့်အဖြေများမှ AI ဖြင့် ဖန်တီးထားသော ယေဘုယျ ကျန်းမာရေး လမ်းညွှန်ချက်များကို ပေးပါသည်။ ရောဂါကို အတည်ပြုခြင်း သို့မဟုတ် ဆေးကုသမှုကို အစားထိုးခြင်း မပြုပါ။ နေမကောင်းပါက ဆရာဝန်နှင့် ပြသပါ။",
      emergency: "အရေးပေါ် အခြေအနေတွင် အရေးပေါ်ဖုန်းနံပါတ်သို့ ချက်ချင်း ဆက်သွယ်ပါ။",
    },
    faq: {
      eyebrow: "မေးခွန်းများ",
      title: "မေးလေ့ရှိသော မေးခွန်းများ",
      subtitle: "အဖြေ မတွေ့ပါက အခမဲ့ အကောင့်ဖွင့်ပြီး ကိုယ်တိုင် စမ်းသုံးကြည့်ပါ။",
      items: [
        {
          q: "OrganTrack ကို အခမဲ့ သုံးနိုင်ပါသလား။",
          a: "ဟုတ်ကဲ့။ အကောင့်ဖွင့်ခြင်းနှင့် လုပ်ဆောင်ချက် အားလုံးကို အခမဲ့ အသုံးပြုနိုင်ပါသည်။",
        },
        {
          q: "အကောင့်ဖွင့်ရန် လိုအပ်ပါသလား။",
          a: "ဟုတ်ကဲ့။ အကောင့်ရှိမှသာ သင့်အစီရင်ခံစာများနှင့် ဇယားများကို သိမ်းဆည်းထားပြီး အချိန်နှင့်အမျှ တိုးတက်မှုကို ကြည့်ရှုနိုင်မည် ဖြစ်ပါသည်။",
        },
        {
          q: "နေ့စဉ် စစ်ဆေးမှုက အချိန် ဘယ်လောက် ကြာပါသလဲ။",
          a: "ရွေးချယ်ဖြေဆိုရသော မေးခွန်း ၆၀ ခန့် ပါဝင်ပါသည်။ တစ်ဝက်တွင် ရပ်ပြီး နောက်မှ ဆက်ဖြေနိုင်ပြီး ဖြေထားသော အဖြေများ မပျောက်ပါ။",
        },
        {
          q: "ဒါက ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက်လား။",
          a: "မဟုတ်ပါ။ OrganTrack ၏ ရလဒ်များသည် ယေဘုယျ ကျန်းမာရေး လမ်းညွှန်ချက်များသာ ဖြစ်ပါသည်။ ရောဂါလက္ခဏာ ရှိပါက သို့မဟုတ် နေမကောင်းပါက ဆရာဝန်နှင့် ပြသပါ။",
        },
        {
          q: "ရမှတ်က နေ့စဉ် အနည်းငယ်သာ ဘာကြောင့် ပြောင်းလဲတာလဲ။",
          a: "ရမှတ်တစ်ခုသည် တစ်နေ့လျှင် အများဆုံး ၂ မှတ်သာ ပြောင်းလဲနိုင်သောကြောင့် ထူးခြားသော နေ့တစ်နေ့က ရလဒ်ကို ရုတ်တရက် မပြောင်းလဲစေပါ။ အမှန်တကယ် ပြောင်းလဲမှုကို အပတ်များအတွင်း မြင်ရပါမည်။",
        },
        {
          q: "ကျွန်ုပ်၏ ကျန်းမာရေး အချက်အလက်များကို ဘယ်သူ ကြည့်နိုင်ပါသလဲ။",
          a: "အကောင့်ဝင်ထားသော သင်တစ်ဦးတည်းသာ ကြည့်နိုင်ပါသည်။ အစီရင်ခံစာ ဖန်တီးရန် သင့်အဖြေများကို AI ဝန်ဆောင်မှုထံ လုံခြုံစွာ ပေးပို့ပါသည်။ သင့်အမည်နှင့် အီးမေးလ်ကို ထည့်သွင်း မပို့ပါ။",
        },
        {
          q: "ဖုန်းဖြင့် အသုံးပြုနိုင်ပါသလား။",
          a: "ဟုတ်ကဲ့။ ဖုန်း၊ တက်ဘလက်နှင့် ကွန်ပျူတာများရှိ ဝဘ်ဘရောက်ဇာတွင် အသုံးပြုနိုင်ပါသည်။ ထည့်သွင်းရန် (install) မလိုပါ။",
        },
      ],
    },
    cta: {
      title: "သင့်ကျန်းမာရေးကို ယနေ့ပင် စတင် နားလည်လိုက်ပါ",
      subtitle: "အခမဲ့ အကောင့်ဖွင့်ပြီး ပထမဆုံး နေ့စဉ် စစ်ဆေးမှုကို ပြုလုပ်လိုက်ပါ။",
      primary: "အခမဲ့ အကောင့်ဖွင့်ရန်",
      secondaryPrefix: "အကောင့် ရှိပြီးသားလား။",
      secondary: "အကောင့်ဝင်ရန်",
    },
    footer: {
      tagline: "သင့်နေ့စဉ် ကိုယ်အင်္ဂါကျန်းမာရေး အဖော်။",
      explore: "ကြည့်ရှုရန်",
      account: "အကောင့်",
      terms: "ဝန်ဆောင်မှု စည်းမျဉ်းများ",
      createAccount: "အကောင့်ဖွင့်ရန်",
      disclaimer:
        "OrganTrack သည် ယေဘုယျ ကျန်းမာရေး အချက်အလက်များကိုသာ ပေးပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။ သင့်ကျန်းမာရေးနှင့် ပတ်သက်၍ အရည်အချင်းပြည့်မီသော ဆရာဝန်နှင့် အမြဲ တိုင်ပင်ပါ။",
      copyright: "© ၂၀၂၆ OrganTrack။ မူပိုင်ခွင့် အားလုံး ရယူထားသည်။",
    },
  },
};

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];

/** Show numbers in Burmese digits when the page is in Burmese. */
export function formatNumber(value, lang) {
  const text = String(value);
  return lang === "mm" ? text.replace(/[0-9]/g, (d) => MY_DIGITS[d]) : text;
}
