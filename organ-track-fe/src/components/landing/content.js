// All landing page text, in English (en) and Burmese (mm).
// Every claim here matches what the app really does; keep it that way.
// No scores or grades anywhere: the app shows habit counts (see organ/buildUpLogic.js).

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
        "Answer simple questions about your food, sleep and lifestyle. OrganTrack shows which habits are building up on each of your organs, in English or Burmese.",
      primary: "Create free account",
      secondary: "Log in",
      points: ["Free to use", "English & မြန်မာ", "Private to your account"],
    },
    preview: {
      label: "Example of the OrganTrack dashboard",
      greeting: "Good morning",
      checkin: "Today's check-in complete",
      summary: "2 organs have habits to watch",
      statusTitle: "Your organs",
      habit: "Salt added at meals",
      noteLabel: "Today's note",
      note: "You were active today. That can help your heart.",
    },
    how: {
      eyebrow: "How it works",
      title: "Three simple steps, every day",
      subtitle: "No medical knowledge needed. Just answer honestly about your day.",
      stepLabel: "Step",
      steps: [
        {
          title: "Answer today's questions",
          text: "Tap-to-answer questions about your day: food, sleep, activity and more. The app asks only what is due today.",
        },
        {
          title: "See your habits by organ",
          text: "Each organ shows the habits that can harm or help it, counted from your last 30 days, with how strong the evidence is.",
        },
        {
          title: "Keep checking in",
          text: "Small habits build up over years. A few days of answers show the picture, and it changes as your habits change.",
        },
      ],
    },
    features: {
      eyebrow: "Features",
      title: "Everything you need to look after your organs",
      subtitle: "From today's habits to warning signs, all in one place.",
      items: [
        {
          title: "Daily check-in & health profile",
          text: "One short routine a day builds your picture, tailored to your optional health profile.",
        },
        {
          title: "Organ dashboard & clinic summary",
          text: "See habits building up per organ, track one small step, and print a 7- to 30-day summary for your doctor.",
        },
        {
          title: "Symptom checker",
          text: "Pick where it feels off and answer quick safety checks. See how urgent it is, what to do now, and when to see a doctor.",
        },
        {
          title: "Warning signs",
          text: "The check-in asks about warning signs and tells you how soon to get help.",
        },
        {
          title: "English and Burmese",
          text: "Use the whole app in English or Burmese, and switch at any time.",
        },
        {
          title: "Private to you",
          text: "Hide sensitive details on shared phones, and share a temporary caregiver link with family only when you choose.",
        },
      ],
    },
    organs: {
      eyebrow: "Organs",
      title: "19 organs, one clear view",
      subtitle:
        "Everyone tracks the same 16 core organs. Men also track the prostate, and women the uterus and breasts.",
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
        mouthAndTeeth: "Mouth & Teeth",
        eyes: "Eyes",
        prostate: "Prostate",
        uterus: "Uterus",
        breasts: "Breasts",
      },
    },
    results: {
      eyebrow: "Easy-to-read results",
      title: "Know where to focus at a glance",
      subtitle: "No scores or grades. Each organ shows what your own answers add up to.",
      items: [
        { key: "watch", title: "Habits to watch", enough: true, watch: 2, helping: 0, text: "These habits can raise health risks. Open the organ to see which and why." },
        { key: "help", title: "Helping", enough: true, watch: 0, helping: 2, text: "Habits that can protect this organ. Keep them up." },
        { key: "unknown", title: "Not enough answers", enough: false, watch: 0, helping: 0, text: "The app never gives an all-clear without enough answers." },
      ],
    },
    safety: {
      title: "A health guide, not a doctor",
      text: "OrganTrack gives general wellness guidance from your answers, with a short note written by AI. It does not diagnose illness or replace medical care. If you feel unwell, please see a doctor.",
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
          a: "Yes. Your account keeps your answers and reports safe, so your habit picture can build up over time.",
        },
        {
          q: "How long does the daily check-in take?",
          a: "Not long. It asks only the questions due that day, and your answers stay on your device if you stop halfway.",
        },
        {
          q: "Is this a medical diagnosis?",
          a: "No. OrganTrack's results are general wellness guidance. If you have symptoms or feel unwell, please see a doctor.",
        },
        {
          q: "Why is there no score?",
          a: "Questions about habits cannot measure an organ. So the app counts your habits and links them to organs, and says how strong the evidence is.",
        },
        {
          q: "Who can see my health information?",
          a: "Only you when signed in—unless you choose to create an expiring caregiver link for a family member, which you can turn off anytime. To write your daily note and symptom guidance, information from your answers is sent securely to an AI service without your name or email.",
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
        "အစားအသောက်၊ အိပ်စက်မှုနှင့် နေထိုင်မှုပုံစံဆိုင်ရာ ရိုးရှင်းသော မေးခွန်းများကို ဖြေဆိုပါ။ OrganTrack က သင့်အဖြေများကို ကိုယ်အင်္ဂါတစ်ခုစီအပေါ် မည်သည့်အလေ့အထများ စုလာနေသည်ကို အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် ပြသပေးပါသည်။",
      primary: "အခမဲ့ အကောင့်ဖွင့်ရန်",
      secondary: "အကောင့်ဝင်ရန်",
      points: ["အခမဲ့ အသုံးပြုနိုင်သည်", "English နှင့် မြန်မာ", "သင့်အကောင့်တွင်သာ သီးသန့်"],
    },
    preview: {
      label: "OrganTrack မျက်နှာပြင် နမူနာ",
      greeting: "မင်္ဂလာနံနက်ခင်းပါ",
      checkin: "ယနေ့ စစ်ဆေးမှု ပြီးဆုံးပါပြီ",
      summary: "ကိုယ်အင်္ဂါ ၂ ခုတွင် သတိထားရန် အလေ့အထ ရှိပါသည်",
      statusTitle: "သင့်ကိုယ်အင်္ဂါများ",
      habit: "ထမင်းစားရင်း ဆားထပ်ထည့်ခြင်း",
      noteLabel: "ယနေ့ မှတ်ချက်",
      note: "ယနေ့ သင် လှုပ်ရှားမှု ပြုလုပ်ခဲ့ပါသည်။ သင့်နှလုံးကို အကျိုးပြုနိုင်ပါသည်။",
    },
    how: {
      eyebrow: "အသုံးပြုပုံ",
      title: "နေ့စဉ် ရိုးရှင်းသော အဆင့် ၃ ဆင့်",
      subtitle: "ဆေးပညာ ဗဟုသုတ မလိုအပ်ပါ။ သင့်နေ့ရက်အကြောင်းကို ရိုးသားစွာ ဖြေဆိုရုံသာ။",
      stepLabel: "အဆင့်",
      steps: [
        {
          title: "ယနေ့ မေးခွန်းများကို ဖြေဆိုပါ",
          text: "အစားအစာ၊ အိပ်စက်မှု၊ လှုပ်ရှားမှု စသည့် သင့်နေ့ရက်အကြောင်း နှိပ်ရုံဖြင့် ဖြေနိုင်သော မေးခွန်းများ။ ယနေ့ မေးရန်ရှိသည်ကိုသာ မေးပါသည်။",
        },
        {
          title: "ကိုယ်အင်္ဂါအလိုက် အလေ့အထများ ကြည့်ပါ",
          text: "ကိုယ်အင်္ဂါတစ်ခုစီတွင် ထိခိုက်နိုင်သော သို့မဟုတ် အကျိုးပြုနိုင်သော အလေ့အထများကို ပြီးခဲ့သော ရက် ၃၀ မှ ရေတွက်ပြီး အထောက်အထား ခိုင်မာမှုနှင့်အတူ ပြပါသည်။",
        },
        {
          title: "ဆက်လက် စစ်ဆေးပါ",
          text: "အလေ့အထ အသေးလေးများသည် နှစ်နှင့်ချီ၍ စုလာတတ်ပါသည်။ ရက်အနည်းငယ် ဖြေပြီးလျှင် ပုံရိပ် ပေါ်လာပြီး သင့်အလေ့အထ ပြောင်းသည်နှင့်အမျှ ပြောင်းလဲပါမည်။",
        },
      ],
    },
    features: {
      eyebrow: "လုပ်ဆောင်ချက်များ",
      title: "ကိုယ်အင်္ဂါများကို ဂရုစိုက်ရန် လိုအပ်သမျှ",
      subtitle: "ယနေ့ အလေ့အထမှသည် သတိပေး လက္ခဏာများအထိ တစ်နေရာတည်းတွင်။",
      items: [
        {
          title: "နေ့စဉ် စစ်ဆေးမှတ်တမ်းနှင့် ကျန်းမာရေး နောက်ခံ",
          text: "တစ်နေ့ တစ်ကြိမ် အချိန်အနည်းငယ် ဖြေဆိုရုံဖြင့် သင်ရွေးချယ်ဖြည့်ထားသော ကျန်းမာရေး နောက်ခံနှင့် ကိုက်ညီစွာ ကြည့်နိုင်ပါသည်။",
        },
        {
          title: "ကိုယ်အင်္ဂါ မျက်နှာပြင်နှင့် ဆေးခန်းအကျဉ်းချုပ်",
          text: "ကိုယ်အင်္ဂါတိုင်းအတွက် စုလာသော အလေ့အထနှင့် နေ့စဉ် ခြေလှမ်းသေးလေးကို ကြည့်ပြီး ဆရာဝန်ပြရန် ၇ ရက်မှ ရက် ၃၀ အကျဉ်းချုပ်ကို ပုံနှိပ်နိုင်ပါသည်။",
        },
        {
          title: "ရောဂါလက္ခဏာ စစ်ဆေးခြင်း",
          text: "ခံစားရသည့် နေရာကို ရွေးပြီး အရေးကြီး လက္ခဏာများကို ဖြေဆိုပါ။ မည်မျှ အရေးကြီးကြောင်း၊ ယခု လုပ်ဆောင်သင့်သည်များနှင့် ဆရာဝန် ပြသင့်သည့်အချိန်ကို သိရှိရပါမည်။",
        },
        {
          title: "သတိပေး လက္ခဏာများ",
          text: "စစ်ဆေးမှုက သတိပေး လက္ခဏာများကို မေးပြီး မည်မျှ မြန်မြန် အကူအညီ ယူသင့်သည်ကို ပြောပြပါသည်။",
        },
        {
          title: "အင်္ဂလိပ်နှင့် မြန်မာ",
          text: "အက်ပ်တစ်ခုလုံးကို အင်္ဂလိပ် သို့မဟုတ် မြန်မာဘာသာဖြင့် အသုံးပြုနိုင်ပြီး အချိန်မရွေး ပြောင်းနိုင်ပါသည်။",
        },
        {
          title: "သင့်အတွက်သာ သီးသန့်",
          text: "မျှဝေသုံးသော ဖုန်းများတွင် ကိုယ်ရေးကိုယ်တာ အချက်များကို ဖုံးကွယ်ထားနိုင်ပြီး သင်ရွေးချယ်မှသာ မိသားစုထံ ယာယီကြည့်ရှုခွင့် လင့်ခ် ပေးပို့နိုင်ပါသည်။",
        },
      ],
    },
    organs: {
      eyebrow: "ကိုယ်အင်္ဂါများ",
      title: "ကိုယ်အင်္ဂါ ၁၉ ခု၊ ရှင်းလင်းသော မြင်ကွင်းတစ်ခု",
      subtitle:
        "လူတိုင်း အဓိက ကိုယ်အင်္ဂါ ၁၆ ခုကို စောင့်ကြည့်နိုင်ပါသည်။ အမျိုးသားများအတွက် ဆီးကျိတ်ကို၊ အမျိုးသမီးများအတွက် သားအိမ်နှင့် ရင်သားတို့ကို ထပ်မံ စောင့်ကြည့်ပေးပါသည်။",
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
        mouthAndTeeth: "ခံတွင်းနှင့် သွား",
        eyes: "မျက်လုံး",
        prostate: "ဆီးကျိတ်",
        uterus: "သားအိမ်",
        breasts: "ရင်သား",
      },
    },
    results: {
      eyebrow: "နားလည်လွယ်သော ရလဒ်များ",
      title: "ဂရုစိုက်ရမည့်နေရာကို တစ်ချက်တည်းဖြင့် သိနိုင်ပါသည်",
      subtitle: "ရမှတ်၊ အဆင့်သတ်မှတ်ချက် မရှိပါ။ ကိုယ်အင်္ဂါတစ်ခုစီတွင် သင့်အဖြေများ ပေါင်းရလဒ်ကို ပြပါသည်။",
      items: [
        { key: "watch", title: "သတိထားရန် အလေ့အထ", enough: true, watch: 2, helping: 0, text: "ဤအလေ့အထများသည် ကျန်းမာရေး အန္တရာယ် တိုးစေနိုင်ပါသည်။ မည်သည်တို့နှင့် အကြောင်းရင်းကို ကြည့်ရန် ကိုယ်အင်္ဂါကို ဖွင့်ပါ။" },
        { key: "help", title: "အကျိုးပြုနေသည်များ", enough: true, watch: 0, helping: 2, text: "ဤကိုယ်အင်္ဂါကို ကာကွယ်ပေးနိုင်သော အလေ့အထများ ဖြစ်ပါသည်။ ဆက်ထိန်းထားပါ။" },
        { key: "unknown", title: "အဖြေ မလုံလောက်ပါ", enough: false, watch: 0, helping: 0, text: "အဖြေ မလုံလောက်ဘဲ စိတ်ချရသည်ဟု မည်သည့်အခါမျှ မပြပါ။" },
      ],
    },
    safety: {
      title: "ကျန်းမာရေး လမ်းညွှန်တစ်ခုသာ ဖြစ်ပြီး ဆရာဝန် မဟုတ်ပါ",
      text: "OrganTrack သည် သင့်အဖြေများမှ ယေဘုယျ ကျန်းမာရေး လမ်းညွှန်ချက်များကို ပေးပြီး AI ရေးသားသော မှတ်ချက်တို တစ်ခု ပါဝင်ပါသည်။ ရောဂါကို အတည်ပြုခြင်း သို့မဟုတ် ဆေးကုသမှုကို အစားထိုးခြင်း မပြုပါ။ နေမကောင်းပါက ဆရာဝန်နှင့် ပြသပါ။",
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
          a: "ဟုတ်ကဲ့။ အကောင့်ရှိမှသာ သင့်အဖြေများနှင့် အစီရင်ခံစာများကို သိမ်းဆည်းထားပြီး အလေ့အထ ပုံရိပ်ကို အချိန်နှင့်အမျှ တည်ဆောက်နိုင်ပါမည်။",
        },
        {
          q: "နေ့စဉ် စစ်ဆေးမှုက အချိန် ဘယ်လောက် ကြာပါသလဲ။",
          a: "မကြာပါ။ ထိုနေ့ မေးရန်ရှိသည်ကိုသာ မေးပြီး တစ်ဝက်တွင် ရပ်ပါက အဖြေများ သင့်ကိရိယာတွင် ကျန်ရှိပါမည်။",
        },
        {
          q: "ဒါက ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက်လား။",
          a: "မဟုတ်ပါ။ OrganTrack ၏ ရလဒ်များသည် ယေဘုယျ ကျန်းမာရေး လမ်းညွှန်ချက်များသာ ဖြစ်ပါသည်။ ရောဂါလက္ခဏာ ရှိပါက သို့မဟုတ် နေမကောင်းပါက ဆရာဝန်နှင့် ပြသပါ။",
        },
        {
          q: "ရမှတ် ဘာကြောင့် မရှိတာလဲ။",
          a: "အလေ့အထ မေးခွန်းများဖြင့် ကိုယ်အင်္ဂါကို မတိုင်းတာနိုင်ပါ။ ထို့ကြောင့် အက်ပ်က သင့်အလေ့အထများကို ရေတွက်ကာ ကိုယ်အင်္ဂါများနှင့် ဆက်စပ်ပြပြီး အထောက်အထား ခိုင်မာမှုကို ဖော်ပြပါသည်။",
        },
        {
          q: "ကျွန်ုပ်၏ ကျန်းမာရေး အချက်အလက်များကို ဘယ်သူ ကြည့်နိုင်ပါသလဲ။",
          a: "အကောင့်ဝင်ထားသော သင်တစ်ဦးတည်းသာ ကြည့်နိုင်ပါသည် — သင်ကိုယ်တိုင် မိသားစုဝင်အတွက် အချိန်မရွေး ပြန်ပိတ်နိုင်သော ယာယီကြည့်ရှုခွင့် လင့်ခ် မဖန်တီးမချင်းပေါ့။ နေ့စဉ် မှတ်ချက်နှင့် လက္ခဏာ လမ်းညွှန်ချက် ရေးရန် သင့်အဖြေများမှ အချက်အလက်ကို သင့်အမည်နှင့် အီးမေးလ် မပါဘဲ AI ဝန်ဆောင်မှုထံ လုံခြုံစွာ ပေးပို့ပါသည်။",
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
