// Data description of the personal health profile form: 9 steps, their items,
// choices, units and ranges. No JSX, so it can be tested with node --test and
// rendered generically.
//
// Every visible text is { en, mm }. Burmese uses the everyday word first and
// the formal term in brackets where useful. The Burmese will be checked by a
// clinician before release.
//
// Item keys must stay identical to organ-track-be/app/Support/HealthProfileSchema.php
// (see schemaKeys.json and the backend test test_frontend_keys_match_backend).
// Ranges below repeat SaveHealthProfileSectionRequest.php.
//
// Item kinds the renderer handles:
//   number        a number (min, max, integer, unit or unitOptions)
//   yesno         Yes / No / Not sure
//   choice        one of `choices`
//   condition     {status, treated?} + `extras` (type, when, detail); has a `group`
//   none_groups   the per-group "None of these" answers of the conditions step
//   tick          medicine: tick (yes) or Not sure, + `extras`
//   none          "None of these" tick that clears the section's ticks
//   removed       map of removed organs (`options`, each yes / Not sure)
//   yesno_detail  Yes / No / Not sure + `extras` detail text
//   allergy       {status yes|not_sure, detail?, reaction?} via `extras`
//   habit         {status, quit_year?, <amount>?} via `fields`
//   reading       a measured value with `fields` (and `unitOptions`) and a date
//   derived       set by the server (due_date); shown, never sent

export const TEXT_MAX = 120;

export const CONDITION_GROUPS = [
  "heart",
  "sugar",
  "lungs",
  "liver",
  "kidney",
  "gut",
  "brain",
  "bones",
  "blood",
  "skin",
  "other",
];

const L = (en, mm) => ({ en, mm });

export const COMMON = {
  yes: L("Yes", "ဟုတ်ပါတယ်"),
  no: L("No", "မဟုတ်ပါ"),
  notSure: L("Not sure", "မသေချာပါ"),
  none: L("None of these", "ဘာမှ မရှိပါ"),
  treatedNow: L("Treated now?", "ယခု ကုသမှုခံယူနေပါသလား။"),
  detail: L("Details (optional)", "အသေးစိတ် (ဖြည့်လိုလျှင်)"),
  dateMeasured: L("Date measured", "တိုင်းထားသည့် ရက်စွဲ"),
};

export const MESSAGES = {
  stepNote: L(
    "Only you can see this. It helps OrganTrack fit its advice to you. It is not a diagnosis.",
    "ဤအချက်အလက်ကို သင်တစ်ဦးတည်းသာ မြင်ရပါမည်။ OrganTrack က သင့်အတွက် ပိုသင့်တော်သော အကြံပြုချက်ပေးနိုင်ရန် ကူညီပါသည်။ ၎င်းသည် ရောဂါရှာဖွေခြင်း မဟုတ်ပါ။",
  ),
  under18: L(
    "OrganTrack's advice is written for adults. If you are under 18, talk to a parent or doctor about any health concern.",
    "OrganTrack ၏ အကြံပြုချက်များကို လူကြီးများအတွက် ရေးသားထားခြင်း ဖြစ်ပါသည်။ အသက် 18 နှစ်အောက်ဖြစ်ပါက ကျန်းမာရေး စိုးရိမ်စရာရှိလျှင် မိဘ သို့မဟုတ် ဆရာဝန်နှင့် ပြောပါ။",
  ),
  under13: L(
    "Please fill this in with a parent or guardian.",
    "ဤအချက်အလက်များကို မိဘ သို့မဟုတ် အုပ်ထိန်းသူနှင့်အတူ ဖြည့်ပါ။",
  ),
  warnToday: L("See a doctor today.", "ယနေ့ပင် ဆရာဝန်နှင့် ပြပါ။"),
  warnSoon: L("See a doctor soon.", "မကြာမီ ဆရာဝန်နှင့် ပြပါ။"),
};

// Shared choice lists.
const YES = { value: "yes", label: COMMON.yes };
const NO = { value: "no", label: COMMON.no };
const NOT_SURE = { value: "not_sure", label: COMMON.notSure };
const YES_NO_NOT_SURE = [YES, NO, NOT_SURE];
const YES_NOT_SURE = [YES, NOT_SURE];

const choice = (value, en, mm) => ({ value, label: L(en, mm) });

const NOW_PAST = [
  choice("now", "Now", "ယခု ဖြစ်နေဆဲ"),
  choice("past", "In the past", "ယခင်က ဖြစ်ခဲ့ဖူးသည်"),
];

const textExtra = (key, en, mm) => ({ key, kind: "text", label: L(en, mm), maxLength: TEXT_MAX });

// Item builders.
const yesno = (key, en, mm, more = {}) => ({ key, kind: "yesno", label: L(en, mm), choices: YES_NO_NOT_SURE, ...more });

const condition = (group, key, en, mm, extras = []) => ({
  key,
  kind: "condition",
  group,
  label: L(en, mm),
  choices: YES_NO_NOT_SURE,
  treated: true,
  extras,
});

const tick = (key, en, mm) => ({
  key,
  kind: "tick",
  label: L(en, mm),
  choices: YES_NO_NOT_SURE,
  extras: [textExtra("detail", "Name and dose (optional)", "ဆေးအမည်နှင့် ပမာဏ (ဖြည့်လိုလျှင်)")],
});

const allergy = (key, en, mm) => ({
  key,
  kind: "allergy",
  label: L(en, mm),
  choices: YES_NO_NOT_SURE,
  extras: [
    textExtra("detail", "Which one? (optional)", "ဘာလဲ။ (ဖြည့်လိုလျှင်)"),
    {
      key: "reaction",
      kind: "choice",
      label: L("What happens?", "ဘာဖြစ်ပါသလဲ။"),
      choices: [
        choice("rash", "Rash", "အနီကွက်၊ ယားယံခြင်း"),
        choice("swelling", "Swelling or trouble breathing", "ဖောရောင်ခြင်း သို့မဟုတ် အသက်ရှူကျပ်ခြင်း"),
        NOT_SURE,
      ],
    },
  ],
});

const habit = (key, en, mm, amount) => ({
  key,
  kind: "habit",
  label: L(en, mm),
  choices: [
    choice("never", "Never", "ဘယ်တုန်းကမှ မရှိပါ"),
    choice("former", "Used to", "ယခင်က လုပ်ခဲ့ဖူးသည်"),
    choice("current", "Now", "ယခု လုပ်နေသည်"),
    NOT_SURE,
  ],
  fields: [
    {
      key: "quit_year",
      kind: "number",
      integer: true,
      min: 1900,
      max: new Date().getFullYear(),
      showIf: { status: "former" },
      label: L("Year you stopped", "ရပ်လိုက်သည့် ခုနှစ်"),
    },
    { key: amount.key, kind: "number", integer: true, min: 0, max: amount.max, showIf: { status: "current" }, label: amount.label },
  ],
});

const readingDate = { key: "date", kind: "date", label: COMMON.dateMeasured };

const MG_DL = { key: "mg_dl", label: L("mg/dL", "mg/dL") };
const MMOL_L = { key: "mmol_l", label: L("mmol/L", "mmol/L") };

export const CONDITION_GROUP_LABELS = {
  heart: L("Heart and blood vessels", "နှလုံးနှင့် သွေးကြော"),
  sugar: L("Sugar and hormones", "သကြားနှင့် ဟော်မုန်း"),
  lungs: L("Lungs", "အဆုတ်"),
  liver: L("Liver", "အသည်း"),
  kidney: L("Kidneys and bladder", "ကျောက်ကပ်နှင့် ဆီးအိမ်"),
  gut: L("Stomach and gut", "အစာအိမ်နှင့် အူ"),
  brain: L("Brain and mind", "ဦးနှောက်နှင့် စိတ်"),
  bones: L("Bones and muscles", "အရိုးနှင့် ကြွက်သား"),
  blood: L("Blood", "သွေး"),
  skin: L("Skin", "အရေပြား"),
  other: L("Other", "အခြား"),
};

export const STEPS = [
  {
    key: "body",
    title: L("Your body", "သင့်ခန္ဓာကိုယ်"),
    items: [
      {
        key: "birth_year",
        kind: "number",
        integer: true,
        min: 1900,
        max: new Date().getFullYear() - 18, // 18+ only
        label: L("Year of birth", "မွေးသော ခုနှစ်"),
        hint: L("For example 1985.", "ဥပမာ 1985။"),
      },
      {
        key: "height_cm",
        kind: "number",
        min: 50,
        max: 250,
        store: "cm",
        mmDefaultUnit: "ft_in",
        label: L("Height", "အရပ်"),
        unitOptions: [
          { key: "cm", label: L("cm", "စင်တီမီတာ") },
          { key: "ft_in", label: L("ft and in", "ပေနှင့် လက်မ") },
        ],
      },
      {
        key: "weight_kg",
        kind: "number",
        min: 10,
        max: 300,
        store: "kg",
        mmDefaultUnit: "lb",
        label: L("Weight", "ကိုယ်အလေးချိန်"),
        unitOptions: [
          { key: "kg", label: L("kg", "ကီလို") },
          { key: "lb", label: L("lb", "ပေါင်") },
        ],
      },
      {
        key: "waist_cm",
        kind: "number",
        min: 40,
        max: 200,
        store: "cm",
        label: L("Waist", "ခါးလုံးပတ်"),
        hint: L(
          "Measure at the navel, after breathing out.",
          "ချက်နေရာတွင် အသက်ရှူထုတ်ပြီးနောက် တိုင်းပါ။",
        ),
        defaultUnit: "inch",
        unitOptions: [
          { key: "inch", label: L("inches", "လက်မ") },
          { key: "cm", label: L("cm", "စင်တီမီတာ") },
        ],
      },
    ],
  },
  {
    key: "conditions",
    title: L("Long-term conditions", "ရေရှည်ဖြစ်နေသော ကျန်းမာရေးအခြေအနေများ"),
    hint: L("Only things a doctor has told you.", "ဆရာဝန်က ပြောခဲ့ဖူးသည့် အချက်များသာ။"),
    items: [
      // Heart and blood vessels
      condition("heart", "high_bp", "High blood pressure", "သွေးတိုး (သွေးပေါင်ချိန်မြင့်ခြင်း)"),
      condition("heart", "high_cholesterol", "High cholesterol", "ကိုလက်စထရောမြင့်ခြင်း (သွေးအဆီမြင့်ခြင်း)"),
      condition(
        "heart",
        "heart_attack",
        "Heart attack or blocked heart arteries",
        "နှလုံးထိခိုက်ခြင်း သို့မဟုတ် နှလုံးသွေးကြောပိတ်ခြင်း",
      ),
      condition("heart", "heart_failure", "Heart failure", "နှလုံးအလုပ်မလုပ်နိုင်ခြင်း (နှလုံးကြွက်သား အားနည်းခြင်း)"),
      condition("heart", "irregular_heartbeat", "Irregular heartbeat", "နှလုံးခုန်မမှန်ခြင်း"),
      condition("heart", "stroke", "Stroke or mini-stroke", "လေဖြတ်ခြင်း သို့မဟုတ် ယာယီလေဖြတ်ခြင်း"),
      // Sugar and hormones
      condition("sugar", "diabetes", "Diabetes", "ဆီးချို (ဒိုင်ယာဘက်တီး)", [
        {
          key: "type",
          kind: "choice",
          label: L("Which type?", "ဘယ်အမျိုးအစားလဲ။"),
          choices: [
            choice("type1", "Type 1", "အမျိုးအစား ၁"),
            choice("type2", "Type 2", "အမျိုးအစား ၂"),
            choice("not_sure", "Not sure which", "ဘယ်အမျိုးအစားလဲ မသေချာပါ"),
          ],
        },
      ]),
      condition("sugar", "prediabetes", "Pre-diabetes", "ဆီးချိုမဖြစ်မီ အခြေအနေ (ပရီဒိုင်ယာဘက်တီး)"),
      condition("sugar", "thyroid", "Thyroid problem", "သိုင်းရွိုက်ပြဿနာ (လည်ပင်းဂလင်း)"),
      condition("sugar", "gout", "Gout or high uric acid", "ယူရစ်အက်ဆစ်မြင့်ခြင်း (ဂေါက်ရောဂါ)"),
      // Lungs
      condition("lungs", "asthma", "Asthma", "ပန်းနာရင်ကြပ်ရောဂါ (ပန်းနာ)"),
      condition("lungs", "copd", "COPD (long-term lung disease)", "COPD (နာတာရှည် အဆုတ်ရောဂါ)"),
      condition("lungs", "tuberculosis", "Tuberculosis (TB)", "တီဘီရောဂါ (အဆုတ်ပြည်ခိုက်ရောဂါ)", [
        { key: "when", kind: "choice", label: L("When?", "ဘယ်အချိန်လဲ။"), choices: NOW_PAST },
      ]),
      // Liver
      condition("liver", "hepatitis_b", "Hepatitis B", "ဘီပုံစံ အသည်းရောင်ရောဂါ (ဟေပါတိုင်တစ် ဘီ)"),
      condition("liver", "hepatitis_c", "Hepatitis C", "စီပုံစံ အသည်းရောင်ရောဂါ (ဟေပါတိုင်တစ် စီ)"),
      condition("liver", "fatty_liver", "Fatty liver", "အသည်းတွင် အဆီဖုံးခြင်း"),
      condition("liver", "cirrhosis", "Cirrhosis", "အသည်းမာခြင်း (အသည်းခြောက်ရောဂါ)"),
      // Kidneys and bladder
      condition("kidney", "kidney_disease", "Chronic kidney disease", "နာတာရှည် ကျောက်ကပ်ရောဂါ"),
      condition("kidney", "kidney_stones", "Kidney stones", "ကျောက်ကပ်ကျောက်ခဲ"),
      condition(
        "kidney",
        "urine_infections",
        "Repeated urine infections",
        "ဆီးလမ်းကြောင်း ပိုးဝင်ခြင်း ထပ်ခါထပ်ခါဖြစ်ခြင်း",
      ),
      // Stomach and gut
      condition(
        "gut",
        "gastritis_ulcer",
        "Gastritis or ulcer",
        "အစာအိမ်ရောင်ခြင်း သို့မဟုတ် အစာအိမ်ပြည်ကွဲခြင်း",
      ),
      condition("gut", "acid_reflux", "Acid reflux", "အစာအိမ်အက်ဆစ် ပြန်တက်ခြင်း (ရင်ပူခြင်း)"),
      condition("gut", "gallstones", "Gallstones", "သည်းခြေအိတ်ကျောက်"),
      condition("gut", "pancreatitis", "Pancreatitis", "ပန်ကရိယရောင်ခြင်း"),
      condition(
        "gut",
        "ibs_ibd",
        "IBS or bowel inflammation",
        "အူလမ်းကြောင်း အလုပ်မမှန်ခြင်း သို့မဟုတ် အူရောင်ရောဂါ",
      ),
      // Brain and mind
      condition("brain", "epilepsy", "Epilepsy", "အတက်ရောဂါ (တက်တတ်သော ရောဂါ)"),
      condition("brain", "migraine", "Migraine", "ခေါင်းတစ်ခြမ်းကိုက်ခြင်း"),
      condition("brain", "depression", "Depression", "စိတ်ဓာတ်ကျခြင်း (စိတ်ကျရောဂါ)"),
      condition("brain", "anxiety", "Anxiety", "စိတ်ပူပန်ခြင်း (စိုးရိမ်ပူပန်မှုရောဂါ)"),
      condition("brain", "memory", "Memory problems", "မှတ်ဉာဏ်ပြဿနာ (မေ့တတ်ခြင်း)"),
      // Bones and muscles
      condition("bones", "arthritis", "Arthritis", "အဆစ်ရောင်နာကျင်ခြင်း (အဆစ်ရောင်ရောဂါ)"),
      condition("bones", "osteoporosis", "Osteoporosis", "အရိုးပွခြင်း (အရိုးပါးရောဂါ)"),
      // Blood
      condition("blood", "anaemia", "Anaemia", "သွေးအားနည်းခြင်း"),
      condition("blood", "thalassaemia", "Thalassaemia", "သယ်လက်ဆီးမီးယား (မျိုးရိုးလိုက် သွေးရောဂါ)"),
      condition("blood", "bleeding", "Bleeding problem", "သွေးထွက်လွယ်ခြင်း သို့မဟုတ် သွေးမတိတ်ခြင်း"),
      // Skin
      condition("skin", "eczema", "Eczema", "အရေပြားယားယံရောင်ရမ်းခြင်း (အက်ဇမာ)"),
      condition("skin", "psoriasis", "Psoriasis", "အရေပြားခွံထခြင်း (ဆိုရိုင်ယာစစ်)"),
      // Other
      condition("other", "cancer", "Cancer", "ကင်ဆာ", [
        textExtra("detail", "Which type? (optional)", "ဘယ်အမျိုးအစားလဲ။ (ဖြည့်လိုလျှင်)"),
        { key: "when", kind: "choice", label: L("When?", "ဘယ်အချိန်လဲ။"), choices: NOW_PAST },
      ]),
      condition("other", "hiv", "HIV", "အိပ်ချ်အိုင်ဗွီ (HIV)"),
      condition("other", "other", "Something else", "အခြား", [
        textExtra("detail", "What is it?", "ဘာလဲ။"),
      ]),
      {
        key: "none_groups",
        kind: "none_groups",
        groups: CONDITION_GROUPS,
        label: L("None of these in this group", "ဤအုပ်စုတွင် ဘာမှ မရှိပါ"),
      },
    ],
  },
  {
    key: "medicines",
    title: L("Medicines and supplements", "ဆေးနှင့် အားဖြည့်စာများ"),
    hint: L("Tick what you take. You can add the name and dose.", "သောက်နေသည့်အရာကို ရွေးပါ။ ဆေးအမည်နှင့် ပမာဏ ထည့်နိုင်ပါသည်။"),
    items: [
      tick("blood_pressure", "Blood pressure medicine", "သွေးတိုးဆေး"),
      tick("diabetes_tablets", "Diabetes tablets", "ဆီးချိုသောက်ဆေး"),
      tick("insulin", "Insulin", "အင်ဆူလင် (ဆီးချိုထိုးဆေး)"),
      tick("cholesterol", "Cholesterol medicine", "ကိုလက်စထရော လျှော့ဆေး"),
      tick("blood_thinner", "Blood thinner or daily aspirin", "သွေးပျော့ဆေး သို့မဟုတ် နေ့စဉ်သောက်သော အက်စပရင်"),
      tick("heart_other", "Other heart medicine", "အခြား နှလုံးဆေး"),
      tick("painkillers", "Painkillers most days", "နေ့စဉ်နီးပါး သောက်သော အကိုက်အခဲပျောက်ဆေး"),
      tick(
        "steroids",
        "Steroids (for example prednisolone, or clinic injections)",
        "စတီရွိုက်ဆေး (ဥပမာ ပရက်ဒနီဆိုလုန်း သို့မဟုတ် ဆေးခန်းမှ ထိုးဆေး)",
      ),
      tick("stomach_acid", "Stomach acid medicine", "အစာအိမ်အက်ဆစ် ဆေး"),
      tick("thyroid", "Thyroid medicine", "သိုင်းရွိုက်ဆေး"),
      tick("inhalers", "Inhalers", "ရှူဆေး (အဆုတ်ရှူဆေး)"),
      tick("tb", "TB medicine", "တီဘီဆေး"),
      tick("hiv", "HIV medicine", "အိပ်ချ်အိုင်ဗွီ (HIV) ဆေး"),
      tick("hepatitis", "Hepatitis medicine", "အသည်းရောင်ရောဂါ ဆေး"),
      tick("sleep_mental", "Sleep or mental-health medicine", "အိပ်ဆေး သို့မဟုတ် စိတ်ကျန်းမာရေး ဆေး"),
      tick("hormones", "Hormones or birth-control pills", "ဟော်မုန်းဆေး သို့မဟုတ် သားဆက်ခြားဆေး"),
      tick("traditional", "Traditional or herbal medicine", "ရိုးရာဆေး သို့မဟုတ် ဆေးဖက်ဝင်အပင်ဆေး"),
      tick("vitamins", "Vitamins or supplements", "ဗီတာမင်များ သို့မဟုတ် အားဖြည့်စာများ"),
      tick(
        "unknown_purpose",
        "I take medicines but I do not know what they are for",
        "ဆေးသောက်နေသော်လည်း ဘာအတွက်မှန်း မသိပါ",
      ),
      tick("other", "Other medicine", "အခြားဆေး"),
      { key: "none", kind: "none", label: L("I take no medicines", "ဆေးမသောက်ပါ") },
    ],
  },
  {
    key: "operations",
    title: L("Operations and hospital stays", "ခွဲစိတ်မှုနှင့် ဆေးရုံတက်ခြင်း"),
    items: [
      {
        key: "removed",
        kind: "removed",
        label: L("Anything taken out?", "ခွဲထုတ်ထားသည့် အရာရှိပါသလား။"),
        choices: YES_NOT_SURE,
        options: [
          { key: "gallbladder", label: L("Gallbladder", "သည်းခြေအိတ်") },
          { key: "appendix", label: L("Appendix", "အူအတက်") },
          { key: "kidney", label: L("A kidney (one)", "ကျောက်ကပ် (တစ်ခု)") },
          { key: "uterus_ovaries", gender: "female", label: L("Womb and/or ovaries", "သားအိမ် နှင့်/သို့မဟုတ် သားဥအိမ်") },
          { key: "prostate", gender: "male", label: L("Prostate", "ပရိုစတိတ်ဂလင်း") },
          { key: "stomach_bowel", label: L("Part of the stomach or bowel", "အစာအိမ် သို့မဟုတ် အူ၏ တစ်စိတ်တစ်ပိုင်း") },
        ],
      },
      yesno("stent_bypass", "Heart stent or bypass", "နှလုံးသွေးကြော စတန့်ထည့်ခြင်း သို့မဟုတ် ဘိုင်ပတ်စ်ခွဲစိတ်ခြင်း"),
      {
        key: "transplant",
        kind: "yesno_detail",
        label: L("Organ transplant", "ကိုယ်တွင်းအင်္ဂါ အစားထိုးခွဲစိတ်မှု"),
        choices: YES_NO_NOT_SURE,
        extras: [textExtra("detail", "Which organ?", "ဘယ်အင်္ဂါလဲ။")],
      },
      {
        key: "other",
        kind: "yesno_detail",
        label: L("Another operation", "အခြားခွဲစိတ်မှု"),
        choices: YES_NO_NOT_SURE,
        extras: [textExtra("detail", "What was it?", "ဘာခွဲစိတ်ခဲ့ပါသလဲ။")],
      },
      yesno(
        "hospital_12m",
        "In hospital in the last 12 months",
        "လွန်ခဲ့သော 12 လအတွင်း ဆေးရုံတက်ခဲ့ဖူးပါသလား။",
      ),
    ],
  },
  {
    key: "sex_health",
    title: L("Women's or men's health", "အမျိုးသမီး သို့မဟုတ် အမျိုးသား ကျန်းမာရေး"),
    titleByGender: {
      female: L("Women's health", "အမျိုးသမီး ကျန်းမာရေး"),
      male: L("Men's health", "အမျိုးသား ကျန်းမာရေး"),
    },
    items: [
      // Women
      yesno("pregnant", "Are you pregnant now?", "ယခု ကိုယ်ဝန်ရှိပါသလား။", { gender: "female" }),
      {
        key: "pregnancy_weeks",
        kind: "number",
        integer: true,
        min: 1,
        max: 42,
        gender: "female",
        showIf: { key: "pregnant", equals: "yes" },
        label: L("How many weeks pregnant?", "ကိုယ်ဝန် ဘယ်နှစ်ပတ်ရှိပြီလဲ။"),
        hint: L("We will work out your expected due date.", "မွေးဖွားမည့်ရက်ကို တွက်ပေးပါမည်။"),
      },
      {
        key: "due_date",
        kind: "derived",
        gender: "female",
        label: L("Expected due date (worked out for you)", "မွေးဖွားမည့်ရက် (တွက်ပေးထားသည်)"),
      },
      yesno("breastfeeding", "Breastfeeding now?", "ယခု နို့တိုက်နေပါသလား။", { gender: "female" }),
      {
        key: "periods",
        kind: "choice",
        gender: "female",
        label: L("Periods", "ရာသီလာမှု"),
        choices: [
          choice("regular", "Regular", "ပုံမှန်လာသည်"),
          choice("irregular", "Irregular", "မပုံမှန်ပါ"),
          choice("stopped", "Stopped (menopause)", "ရပ်သွားပြီ (ရာသီဆုံးပြီ)"),
          NOT_SURE,
        ],
      },
      {
        key: "menopause_age",
        kind: "number",
        integer: true,
        min: 20,
        max: 70,
        gender: "female",
        hideUnderAge: 18,
        showIf: { key: "periods", equals: "stopped" },
        label: L("Age when periods stopped", "ရာသီဆုံးသည့် အသက်"),
      },
      yesno(
        "pregnancy_diabetes_bp",
        "Diabetes or high blood pressure during a pregnancy",
        "ကိုယ်ဝန်ဆောင်စဉ် ဆီးချို သို့မဟုတ် သွေးတိုး ဖြစ်ခဲ့ဖူးပါသလား။",
        { gender: "female" },
      ),
      yesno("pcos", "PCOS (many small cysts on the ovaries)", "PCOS (သားဥအိမ်တွင် အရည်အိတ်ငယ်များ များခြင်း)", {
        gender: "female",
      }),
      yesno("fibroids", "Fibroids", "သားအိမ်အကျိတ် (သားအိမ်ကြွက်သားအကျိတ်)", { gender: "female" }),
      yesno("endometriosis", "Endometriosis", "သားအိမ်အတွင်းလွှာ အပြင်ရောက်ခြင်း (အင်ဒိုမီထရီယိုစစ်)", {
        gender: "female",
      }),
      // Men
      yesno("enlarged_prostate", "Enlarged prostate", "ပရိုစတိတ်ဂလင်း ကြီးခြင်း", { gender: "male" }),
      {
        key: "prostate_cancer",
        kind: "choice",
        gender: "male",
        label: L("Prostate cancer", "ပရိုစတိတ်ကင်ဆာ"),
        choices: [
          choice("no", "No", "မရှိပါ"),
          choice("now", "Yes, now", "ရှိပါသည်၊ ယခုဖြစ်နေဆဲ"),
          choice("past", "Yes, in the past", "ရှိခဲ့ဖူးသည်၊ ယခင်က"),
          NOT_SURE,
        ],
      },
      {
        key: "night_urination",
        kind: "choice",
        gender: "male",
        label: L("Waking at night to pass urine", "ညအိပ်ရာမှ နိုးပြီး ဆီးသွားခြင်း"),
        choices: [
          choice("0", "0 times", "0 ကြိမ်"),
          choice("1", "1 time", "1 ကြိမ်"),
          choice("2plus", "2 or more times", "2 ကြိမ် သို့မဟုတ် ပိုများသည်"),
          NOT_SURE,
        ],
      },
    ],
  },
  {
    key: "allergies",
    title: L("Allergies", "ဓာတ်မတည့်ခြင်း (အလာဂျီ)"),
    items: [
      allergy("penicillin", "Penicillin", "ပင်နီစလင်"),
      allergy("sulfa", "Sulfa medicines", "ဆာလ်ဖာ ဆေးများ"),
      allergy("painkillers", "Painkillers", "အကိုက်အခဲပျောက်ဆေး"),
      allergy("other_medicine", "Another medicine", "အခြားဆေး"),
      allergy("foods", "Foods", "အစားအစာ"),
      allergy("other", "Something else", "အခြား"),
      { key: "none", kind: "none", label: L("No known allergies", "ဓာတ်မတည့်မှု မရှိပါ") },
    ],
  },
  {
    key: "lifestyle",
    title: L("Lifestyle history", "နေထိုင်မှုပုံစံ ယခင်မှတ်တမ်း"),
    hint: L("Background over your life. Today's habits are covered by the daily questions.", "ဘဝတစ်လျှောက် အချက်အလက်။ ယနေ့အလေ့အထများကို နေ့စဉ်မေးခွန်းများက ဖြည့်ပါသည်။"),
    items: [
      habit("smoking", "Smoking", "ဆေးလိပ်သောက်ခြင်း", {
        key: "per_day",
        max: 100,
        label: L("Cigarettes per day", "တစ်ရက်လျှင် ဆေးလိပ်အရေအတွက်"),
      }),
      habit("betel", "Betel quid", "ကွမ်းစားခြင်း", {
        key: "per_day",
        max: 100,
        label: L("Quids per day", "တစ်ရက်လျှင် ကွမ်းယာအရေအတွက်"),
      }),
      habit("alcohol", "Alcohol", "အရက်သောက်ခြင်း", {
        key: "days_per_week",
        max: 7,
        label: L("Days per week", "တစ်ပတ်လျှင် သောက်သည့်ရက်"),
      }),
      yesno("hepb_vaccine", "Hepatitis B vaccine", "ဘီပုံစံ အသည်းရောင် ကာကွယ်ဆေး ထိုးထားပါသလား။"),
      yesno("night_shift", "Night-shift work", "ညဆိုင်းအလုပ် လုပ်ပါသလား။"),
      {
        key: "work",
        kind: "choice",
        label: L("Kind of work", "အလုပ်အမျိုးအစား"),
        choices: [
          choice("sitting", "Mostly sitting", "အများအားဖြင့် ထိုင်လုပ်ရသည်"),
          choice("standing", "Mostly standing or walking", "အများအားဖြင့် ရပ်ရ သို့မဟုတ် လမ်းလျှောက်ရသည်"),
          choice("heavy", "Heavy physical work", "ခွန်အားသုံး ပင်ပန်းသောအလုပ်"),
          NOT_SURE,
        ],
      },
      {
        key: "exercise_limit",
        kind: "choice",
        label: L("Limits on exercise", "လေ့ကျင့်ခန်းလုပ်ရာတွင် ကန့်သတ်ချက်"),
        choices: [
          choice("none", "None", "မရှိပါ"),
          choice("some", "Some", "အနည်းငယ်ရှိသည်"),
          choice("help_walking", "I need help walking", "လမ်းလျှောက်ရန် အကူအညီလိုသည်"),
          NOT_SURE,
        ],
      },
    ],
  },
  {
    key: "family",
    title: L("Family health", "မိသားစု ကျန်းမာရေး"),
    hint: L("Parents, brothers and sisters.", "မိဘ၊ ညီအစ်ကိုမောင်နှမများ။"),
    items: [
      yesno(
        "heart_stroke_before_60",
        "Heart attack or stroke before age 60",
        "အသက် 60 မတိုင်မီ နှလုံးထိခိုက်ခြင်း သို့မဟုတ် လေဖြတ်ခြင်း",
      ),
      yesno("high_bp", "High blood pressure", "သွေးတိုး"),
      yesno("diabetes", "Diabetes", "ဆီးချို"),
      yesno("kidney", "Kidney disease", "ကျောက်ကပ်ရောဂါ"),
      yesno("liver_hepb", "Liver disease or hepatitis B", "အသည်းရောဂါ သို့မဟုတ် ဘီပုံစံ အသည်းရောင်"),
      {
        key: "cancer",
        kind: "yesno_detail",
        label: L("Cancer", "ကင်ဆာ"),
        choices: YES_NO_NOT_SURE,
        extras: [textExtra("detail", "Which type? (optional)", "ဘယ်အမျိုးအစားလဲ။ (ဖြည့်လိုလျှင်)")],
      },
    ],
  },
  {
    key: "readings",
    title: L("Known test results", "သိထားသော စစ်ဆေးချက်များ"),
    hint: L("Only if a test was done. Add the date.", "စစ်ဆေးခဲ့မှသာ ဖြည့်ပါ။ ရက်စွဲပါ ထည့်ပါ။"),
    items: [
      {
        key: "bp",
        kind: "reading",
        label: L("Blood pressure", "သွေးပေါင်ချိန်"),
        fields: [
          {
            key: "systolic",
            kind: "number",
            integer: true,
            min: 60,
            max: 260,
            unit: L("mmHg", "mmHg"),
            label: L("Top number (systolic)", "အပေါ်ကိန်း (စစ်စတိုလစ်)"),
          },
          {
            key: "diastolic",
            kind: "number",
            integer: true,
            min: 30,
            max: 160,
            unit: L("mmHg", "mmHg"),
            label: L("Bottom number (diastolic)", "အောက်ကိန်း (ဒိုင်ယာစတိုလစ်)"),
          },
          readingDate,
        ],
      },
      {
        key: "sugar",
        kind: "reading",
        label: L("Blood sugar", "သွေးတွင်းသကြား"),
        fields: [
          {
            key: "fasting_mg_dl",
            kind: "number",
            min: 20,
            max: 900,
            store: "mg_dl",
            label: L("Fasting (before eating)", "အစာမစားမီ (အစာငတ်ချိန်)"),
            unitOptions: [MG_DL, MMOL_L],
          },
          {
            key: "hba1c",
            kind: "number",
            min: 3,
            max: 20,
            unit: L("%", "%"),
            label: L("HbA1c (3-month average)", "HbA1c (3 လ ပျမ်းမျှ သကြား)"),
          },
          readingDate,
        ],
      },
      {
        key: "cholesterol",
        kind: "reading",
        label: L("Total cholesterol", "ကိုလက်စထရော စုစုပေါင်း"),
        fields: [
          {
            key: "total_mg_dl",
            kind: "number",
            min: 50,
            max: 1000,
            store: "mg_dl",
            label: L("Total cholesterol", "ကိုလက်စထရော စုစုပေါင်း"),
            unitOptions: [MG_DL, MMOL_L],
          },
          readingDate,
        ],
      },
    ],
  },
];

/** Section => item keys (bytewise sorted), in the same shape as schemaKeys.json. */
export function schemaKeys() {
  const keys = {};
  for (const step of STEPS) {
    keys[step.key] = step.items.map((item) => item.key).sort();
  }
  return keys;
}
