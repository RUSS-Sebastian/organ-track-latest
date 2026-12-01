# OrganTRACK check-in questions: researched question bank

Status: draft, being written. Not yet independently checked.

This document replaces the 62 old "daily" questions (IDs 174–235 in `organ-track-be/database/seeders/data/questions.json`) with a researched bank of **check-in questions** for adults (18+) in Myanmar. It follows the design in `docs/superpowers/specs/2026-12-01-check-in-questions-design.md`.

- Every question, option, threshold, organ link and warning sign cites a source ID (`S001`, `S002`, …) from `docs/research/check-in-questions-sources.md`. Anything that could not be sourced is left out or listed under "Open questions".
- Every entry carries a confidence mark: `strong source`, `reasonable`, or `needs a doctor's check`.
- Burmese is Unicode and must be checked by a native speaker. Each entry carries that mark once, after its Burmese wording; the mark covers the Burmese option labels in the entry's option table too.
- The bank is a pool. How often and in what order questions are asked is decided later; each entry only gives its time window and a suggested cadence.
- No clinician has reviewed this document. A doctor should read it before the app goes public (see "Doctor sign-off checklist").

How to read an entry:
- **Organ links** name the organ, the direction (helps / harms), the strength of the evidence (strong / moderate / weak) and the sources. Sources usually name a disease, not an organ; the entry then gives the disease in brackets and places it under the organ it affects (high blood pressure → Blood Vessels; heart disease, heart failure → Heart; stroke → Brain and Blood Vessels; type 2 diabetes → Pancreas; depression → Brain; bowel cancer, constipation → Intestine; stomach cancer → Stomach; gallstones → Gall Bladder; fatty liver → Liver; kidney disease, kidney stones → Kidney; osteoporosis → Bone; pregnancy outcomes → Uterus; lung disease, TB, pneumonia → Lungs; liver disease, cirrhosis → Liver; pancreatitis → Pancreas; cervical cancer → Uterus; a cancer named after one of the 16 organs → that organ; mouth, throat, oesophagus and breast are not among the 16 organs, so cancers there get no organ link). This placement is the bank's own and is on the doctor sign-off checklist.
- **Options** for choice questions are in a table under the entry, best answer first. Each option has English, Burmese, its meaning, and the picture it needs.
- One answer on one day is never a risk by itself. Most sources speak of a habit kept up over time ("regularly", "often"); results should use answers from several check-ins.

## Sleep

### ACT-SLEEP-01 — Hours slept
| Field | Value |
|---|---|
| Area | Sleep |
| Purpose | actions, trend |
| English | How many hours did you sleep last night? (People who work night shifts, per the profile: "How many hours did you sleep in your last main sleep, by day or by night?") |
| Burmese | မနေ့ညက ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ။ (ညဆိုင်းလုပ်သူများအတွက်: နောက်ဆုံး အဓိက အိပ်ခဲ့တဲ့အချိန်မှာ — နေ့ဖြစ်ဖြစ် ညဖြစ်ဖြစ် — ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ။) (needs a native speaker's check) |
| Time window | last night (night-shift workers: last main sleep) |
| Suggested cadence | daily |
| Answer type | number with unit (+/− stepper), plus a "Not sure" button |
| Range and unit | 0–14 hours, step 0.5. "Not sure" (မသေချာပါ) stores no number |
| Options | — |
| Applies to | everyone. Healthy amount by age: 18–60 years 7 hours or more; 61–64 years 7–9 hours; 65 and over 7–8 hours [S001]. The NSF gives 7–9 hours for 18–64 and 7–8 for over 65, and says an hour either side can suit some people [S003]. More than 9 hours: may suit young adults, people catching up on lost sleep and people who are ill; for others it is uncertain whether it carries any risk [S002], so long sleep gets no warning. Pregnancy: no source found with a different hours target in pregnancy [S007 note]; use the adult range and mark it needs a doctor's check. Night-shift workers (profile): use the "last main sleep" wording |
| Follow-up | — |
| Organ links | Heart: harms when regularly below the healthy amount for age (heart disease; moderate) [S001, S002, S004]. Blood Vessels: harms (high blood pressure, stroke; moderate) [S001, S002, S004]. Brain: harms (stroke, depression; moderate) [S002, S004]. Pancreas: harms (type 2 diabetes, higher blood sugar; moderate) [S001, S002, S004] |
| What it can lead to | Regularly sleeping less than 7 hours raises the risk of weight gain and obesity, type 2 diabetes, high blood pressure, heart disease and stroke, and depression [S002]. Being short of sleep raises the risk of road accidents [S001, S004] and can make it harder to fight common infections [S004]. Regularly getting enough sleep lowers the risk of heart disease, high blood pressure, obesity and stroke [S004] |
| Warning rule | — |
| Replaces | 174, 191 (bedtime and wake-up time: the hours slept is the measure the sources use) |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S001, S002, S003, S004, S007 |

### ACT-SLEEP-02 — Sleep problems last night
| Field | Value |
|---|---|
| Area | Sleep |
| Purpose | actions, signs, trend |
| English | Last night, did any of these happen? Tick all that apply. |
| Burmese | မနေ့ညက အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | last night |
| Suggested cadence | daily or weekly (the warning rule needs repeated answers over months) |
| Answer type | multiple choice (tick several); option 1 and option 6 each clear the others |
| Range and unit | — |
| Options | see table below. Own wording built from the NHS list of insomnia signs [S006]; the PSQI sleep-quality item is not used because its licence forbids commercial use without permission [S008] |
| Applies to | everyone. No age or pregnancy difference found in the insomnia source [S006] |
| Follow-up | — |
| Organ links | — (no source links these signs to an organ directly; when they shorten sleep, the links of ACT-SLEEP-01 apply [S002, S004]) |
| What it can lead to | Trouble sleeping that lasts 3 months or longer is called long-term insomnia [S006]. Sleep habits that help: getting up at the same time every day; no smoking, alcohol, tea or coffee in the 6 hours before bed; no big meal late at night; no phone or TV right before bed [S006] |
| Warning rule | See a doctor soon (non-urgent) if trouble sleeping has lasted for months, changing sleep habits has not helped, or it makes daily life hard to cope with [S006]. "For months" is read from repeated check-ins, not from one answer |
| Replaces | 227, 228, 229, 232 |
| Overlaps tracker | 19, 108, 168 |
| Confidence | strong source |
| Sources | S006, S008, S002, S004 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None of these. I slept well | ဒါတွေ တစ်ခုမှ မဖြစ်ပါ။ ကောင်းကောင်း အိပ်ပျော်ခဲ့ပါတယ် | no sign of poor sleep | person sleeping peacefully, small smile |
| 2 | It was hard to fall asleep | အိပ်ပျော်ဖို့ ခက်ခဲ့ပါတယ် | insomnia sign [S006] | person lying in bed with eyes open, clock showing late night |
| 3 | I woke up several times in the night | ညဘက်မှာ အကြိမ်ကြိမ် နိုးခဲ့ပါတယ် | insomnia sign [S006] | person sitting up in a dark room, three small moon icons |
| 4 | I woke up too early and could not sleep again | စောစော နိုးသွားပြီး ပြန်အိပ်လို့ မရတော့ပါ | insomnia sign [S006] | person awake in bed, dark window, clock showing very early morning |
| 5 | I still felt tired after waking up | နိုးလာတော့လည်း ပင်ပန်းနေဆဲပါ | insomnia sign [S006] | person yawning and stretching at sunrise, heavy eyelids |
| 6 | I don't remember | မမှတ်မိပါ | no information | question mark over a bed |

### ACT-SLEEP-03 — Snoring and breathing in sleep
| Field | Value |
|---|---|
| Area | Sleep |
| Purpose | signs |
| English | In the past month, did you or someone else notice any of these while you were asleep? Tick all that apply. |
| Burmese | လွန်ခဲ့တဲ့ တစ်လအတွင်း သင် အိပ်နေတုန်း အောက်ပါအရာတွေကို ကိုယ်တိုင်ဖြစ်ဖြစ်၊ တခြားသူဖြစ်ဖြစ် သတိထားမိခဲ့ပါသလား။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past month (the bank's own window; the source gives none) |
| Suggested cadence | monthly |
| Answer type | multiple choice (tick several); option 1 and option 7 each clear the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. Age: sleep apnoea is linked to getting older, but young adults can get it too [S005], so ask every age. It is also linked to obesity, a large neck, alcohol, smoking, sleeping on the back and COPD [S005]; profile facts on weight, alcohol, smoking and COPD can raise how much attention a "yes" gets. Pregnancy: no pregnancy difference found in S005 |
| Follow-up | — |
| Organ links | Signs of sleep apnoea, which untreated is linked to: Blood Vessels: harms (high blood pressure, stroke; moderate) [S005]. Heart: harms (heart disease; moderate) [S005]. Pancreas: harms (type 2 diabetes; moderate) [S005]. Brain: harms (stroke, depression or mood changes, poor concentration; moderate) [S005] |
| What it can lead to | Untreated sleep apnoea raises the risk of high blood pressure, stroke, type 2 diabetes, heart disease, low mood, and serious accidents caused by tiredness, such as road accidents [S005] |
| Warning rule | Option 3, 4 or 5: see a doctor soon (non-urgent) [S005]. Option 2 alone: keep watching (loud snoring is a symptom on the NHS page but not on its "see a GP" list) [S005] |
| Replaces | — |
| Overlaps tracker | 40, 108 |
| Confidence | strong source |
| Sources | S005 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None of these | ဒါတွေ တစ်ခုမှ မဖြစ်ပါ | no sign | person sleeping quietly |
| 2 | Loud snoring | ကျယ်ကျယ် ဟောက်ပါတယ် | sleep apnoea symptom; keep watching [S005] | sleeping person with large sound waves from the mouth |
| 3 | My breathing stopped and started | အသက်ရှူတာ ခဏရပ်သွားပြီး ပြန်ရှူပါတယ် | see a doctor soon [S005] | sleeping person, a family member beside them looking worried, pause sign over the chest |
| 4 | Gasping, snorting or choking noises | အသက်ရှူမဝသလို၊ နှာမှုတ်သလို၊ လည်ချောင်းဆို့သလို အသံတွေ ထွက်ပါတယ် | see a doctor soon [S005] | sleeping person with jagged sound marks, hand near throat |
| 5 | I feel very tired in the daytime almost every day | နေ့ခင်းဘက်မှာ နေ့တိုင်းလိုလို အရမ်း ပင်ပန်းပါတယ် | see a doctor soon ("always feel very tired during the day") [S005] | person nodding off at a table in daylight |
| 6 | I sleep alone, so nobody could tell me | တစ်ယောက်တည်း အိပ်လို့ ပြောပြမယ့်သူ မရှိပါ | night signs unknown; can be ticked together with 5 | single bed with one person |
| 7 | I don't know | မသိပါ | no information | question mark |

### ACT-SLEEP-04 — Sleep position in late pregnancy
| Field | Value |
|---|---|
| Area | Sleep |
| Purpose | actions |
| English | Last night, which way were you lying when you fell asleep? |
| Burmese | မနေ့ညက အိပ်ပျော်သွားချိန်မှာ ဘယ်လို လှဲအိပ်နေခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | last night |
| Suggested cadence | weekly, only while it applies |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below |
| Applies to | women who are pregnant now, 28 weeks or more (profile: pregnant now + weeks or due date). Not asked when pregnancy is unknown; a GATE question covers that. Age: no age difference found [S007] |
| Follow-up | — |
| Organ links | Uterus: falling asleep on the back after 28 weeks harms the pregnancy (stillbirth; moderate, "research suggests") [S007] |
| What it can lead to | Going to sleep on the back after 28 weeks of pregnancy raises the risk of stillbirth; the safest way to fall asleep is on the side, left or right [S007]. Waking up on the back is no cause for worry: turn onto the side before sleeping again [S007] |
| Warning rule | — (advice, not a warning sign) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S007 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | On my side (left or right) | ဘေးတစ်စောင်း (ဘယ်ဘက် ဒါမှမဟုတ် ညာဘက်) | safest position [S007] | pregnant woman lying on her side |
| 2 | On my back | ပက်လက် | raises stillbirth risk after 28 weeks [S007]; gentle tip to fall asleep on the side | pregnant woman lying on her back |
| 3 | I don't remember | မမှတ်မိပါ | no information; show the side-sleeping tip | question mark over a bed |

## Water and drinks, caffeine

### ACT-DRINK-01 — Plain water
| Field | Value |
|---|---|
| Area | Water and drinks |
| Purpose | actions, trend |
| English | Today, how many glasses of plain water did you drink? Count drinking water and boiled water. Other drinks are asked next. |
| Burmese | ဒီနေ့ ရေ ဘယ်နှခွက် သောက်ခဲ့ပါသလဲ။ သောက်ရေနဲ့ ကျိုချက်ထားတဲ့ရေကိုသာ ရေတွက်ပါ။ တခြား သောက်စရာတွေကို နောက်မေးခွန်းမှာ မေးပါမယ်။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily |
| Answer type | number with unit (+/− stepper), plus an "I don't know" button |
| Range and unit | 0–20 glasses, step 1. Picture: one ordinary drinking glass. "I don't know" (မသိပါ) stores no number |
| Options | — |
| Applies to | everyone, with these versions. **Heart failure** in the profile: never suggest drinking more; the result says "follow your doctor's advice on how much to drink", because some people with heart failure have a doctor-set daily amount [S011]. **Chronic kidney disease** in the profile: same "follow your doctor's advice" wording; no kidney-specific fluid source was opened, so this needs a doctor's check [S011 note]. **Kidney stones** in the profile: the NHS advises 2.5–3 litres of water a day to prevent new stones [S012]. Everyone may need more in hot weather, during long physical activity, in pregnancy or breastfeeding, and when ill [S009]. Age: same guide for all adults; older adults are more at risk of dehydration [S010]. Pregnancy: may need more [S009]; no separate amount given |
| Follow-up | — |
| Organ links | Kidney: helps, for people who have had kidney stones (fewer new stones; moderate) [S012]. For other people no source links the daily amount to an organ; the result speaks of dehydration only [S010] |
| What it can lead to | Guide for total drinks: 6–8 cups or glasses a day, counting water, lower-fat milk and drinks low in sugar, including tea and coffee [S009]; total = this question plus ACT-DRINK-02. EFSA gives 2.0 litres a day for women and 2.5 litres for men as adequate [S019] (the press release does not say whether water from food is included). Drinking too little can lead to dehydration: thirst, dark yellow strong-smelling pee, peeing less often, dizziness, tiredness, dry mouth [S010]. Pee that is light yellow or clear usually means enough water [S085] |
| Warning rule | — (dehydration warning signs belong to the signs set) |
| Replaces | 189 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S009, S010, S011, S012, S019, S085 |

### ACT-DRINK-02 — Other drinks by type (sweet drinks, tea, coffee)
| Field | Value |
|---|---|
| Area | Water and drinks |
| Purpose | actions, trend |
| English | Today, how many cups, glasses or cans of each of these did you drink? Leave a row at 0 if you had none. |
| Burmese | ဒီနေ့ အောက်ပါ သောက်စရာ တစ်မျိုးချင်းစီကို ဘယ်နှခွက် (ဒါမှမဟုတ် ဘယ်နှဘူး) သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily |
| Answer type | number with unit: one +/− stepper per row in the table below, plus an "I don't know" button for the whole question |
| Range and unit | each row 0–10 cups, glasses or cans, step 1 |
| Options | rows in the table below. The app derives three values: **sweet drinks** = rows 1, 2, 5, 6, 7, 8; **total drinks** for the 6–8 guide = this question + ACT-DRINK-01 [S009]; **caffeine estimate** in mg from the per-cup amounts in the table [S018] |
| Applies to | everyone. **Caffeine and pregnancy:** pregnant (profile): limit 200 mg a day [S018, S009]; trying to become pregnant or breastfeeding: no figure found, the result says to ask a health worker [S017]. Pregnancy unknown for a woman (no profile answer and no GATE answer): the result does not assume she is not pregnant; it adds "if you are pregnant, keep caffeine to 200 mg a day or less" [S018]. **Caffeine and age:** no age difference found for adults [S017, S018]; sensitivity varies between people, and some conditions and medicines make people more sensitive [S017]. **Sugar:** no age or pregnancy difference found in S013, S014. Heart failure or kidney disease in the profile: the fluid caution of ACT-DRINK-01 applies to the total [S011] |
| Follow-up | — |
| Organ links | Sweet drinks: Pancreas: harms (type 2 diabetes; moderate) [S014, S015]. Heart: harms (heart disease; moderate) [S014]. Liver: harms indirectly, through weight gain and type 2 diabetes, both risk factors for fatty liver (weak) [S014, S031]. Caffeine above 400 mg a day: Heart: harms (fast heartbeat; weak) [S017]. Stomach: harms (upset stomach, nausea; weak) [S017]. Brain: harms (sleep problems, anxiety, jitters, headache; weak) [S017]. Caffeine above 200 mg a day in pregnancy: Uterus: harms (miscarriage, stillbirth, low birth weight; moderate) [S018, S009] |
| What it can lead to | Adults who often have sugary drinks are more likely to have weight gain, obesity, type 2 diabetes, heart disease, tooth decay and gout [S014]; WHO links regular sugary drinks with tooth decay, type 2 diabetes, weight gain and obesity [S015]. One 12-ounce (about 355 ml) can of regular soda has more than 10 teaspoons of added sugar [S014], close to WHO's limit for all free sugars in a whole day, about 12 level teaspoons [S013]. Sweet tea and coffee, including sugar or creamer added at home, count as sugary drinks [S014]; no source measured the sugar in Myanmar tea-shop tea or 3-in-1 coffee mix, so no gram figure is shown for them. Fruit juice: at most one small glass (150 ml) a day [S009, S025]. For most adults up to 400 mg of caffeine a day is not generally linked to harm; more can cause sleep problems, anxiety, jitters, upset stomach, nausea, headache and a faster heartbeat [S017]. In pregnancy, more than 200 mg a day has been linked to a higher chance of miscarriage and stillbirth [S018] and low birth weight [S009] |
| Warning rule | — |
| Replaces | 180 (with ACT-CAF-01) |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S009, S013, S014, S015, S017, S018, S025, S031, S011 |

| # | English | Burmese | Counts as | Picture |
|---|---|---|---|---|
| 1 | Milk tea with sugar or condensed milk (tea shop or home) | နို့ဆီ ဒါမှမဟုတ် သကြား ပါတဲ့ လက်ဖက်ရည် (လက်ဖက်ရည်ဆိုင် ဒါမှမဟုတ် အိမ်) | sweet drink [S014]; caffeine about 75 mg a cup (tea) [S018] | tea-shop cup of milky tea on a saucer |
| 2 | 3-in-1 coffee mix, or coffee with sugar or condensed milk | ကော်ဖီမစ် (သရီးအင်ဝမ်း) ဒါမှမဟုတ် သကြား၊ နို့ဆီ ပါတဲ့ ကော်ဖီ | sweet drink [S014]; caffeine counted as a cup of instant coffee, 100 mg [S018], an upper estimate: no source gives the caffeine in 3-in-1 mix (needs a doctor's check) | coffee-mix sachet next to a cup |
| 3 | Plain tea or green tea with no sugar (tea-shop green tea) | သကြား မပါတဲ့ ရေနွေးကြမ်း ဒါမှမဟုတ် လက်ဖက်ရည်ကြမ်း | not sweet; caffeine about 75 mg a cup (black or green tea) [S018] | small teapot and a plain cup |
| 4 | Coffee with no sugar | သကြား မပါတဲ့ ကော်ဖီ | not sweet; caffeine about 100 mg a cup (instant), shop coffee can have more [S018] | cup of black coffee |
| 5 | Cola or other fizzy soft drink with sugar (1 can or bottle) | သကြား ပါတဲ့ ကိုလာ ဒါမှမဟုတ် တခြား ဆိုဒါ အချိုရည် (တစ်ဘူး ဒါမှမဟုတ် တစ်ပုလင်း) | sweet drink [S014]; caffeine 40 mg a can of cola [S018], counted for every can as an upper estimate | one can and one small bottle of fizzy drink |
| 6 | Energy drink (1 can or bottle) | အားဖြည့် အချိုရည် (တစ်ဘူး ဒါမှမဟုတ် တစ်ပုလင်း) | sweet drink [S014]; caffeine about 80 mg a 250 ml can [S018] (US products 54–328 mg per 16 ounces [S017]) | small energy-drink can or bottle with a lightning mark |
| 7 | Fruit juice or smoothie (1 glass) | သစ်သီးဖျော်ရည် (တစ်ခွက်) | free sugars [S013]; best kept to one small glass (150 ml) a day [S009, S025] | glass of orange juice next to fruit |
| 8 | Other sweet drinks: sugarcane juice, sweet milk, falooda, sweet iced drinks | တခြား အချိုရည်များ — ကြံရည်၊ နို့ချို၊ ဖာလူဒါ၊ ရေခဲနဲ့ အချိုရည် | sweet drink [S014, S015]; sugarcane juice is placed here by the bank (no source names it) | tall glass with ice and a straw, sugarcane stick beside it |

### ACT-CAF-01 — Tea or coffee close to bedtime
| Field | Value |
|---|---|
| Area | Water and drinks (caffeine) |
| Purpose | actions |
| English | Yesterday, did you drink tea, coffee, cola or an energy drink in the 6 hours before you went to bed? |
| Burmese | မနေ့က အိပ်ရာ မဝင်ခင် ၆ နာရီအတွင်းမှာ လက်ဖက်ရည်၊ ရေနွေးကြမ်း၊ ကော်ဖီ၊ ကိုလာ ဒါမှမဟုတ် အားဖြည့်အချိုရည် သောက်ခဲ့ပါသလား။ (needs a native speaker's check) |
| Time window | yesterday, the 6 hours before bed |
| Suggested cadence | daily while ACT-SLEEP-02 shows sleep problems, otherwise weekly |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. Age: no age difference found [S006, S017]. Pregnancy: no different timing advice found; the daily caffeine limit in pregnancy (200 mg) is handled in ACT-DRINK-02 [S018] |
| Follow-up | — |
| Organ links | — (no source links caffeine timing to an organ; it acts through sleep, whose links are in ACT-SLEEP-01) |
| What it can lead to | The NHS lists "no tea or coffee in the 6 hours before bed" among the habits that help sleep [S006]; too much caffeine can cause sleep problems [S017]. Cola and energy drinks are included because they contain caffeine [S018] |
| Warning rule | — |
| Replaces | 180 (with ACT-DRINK-02) |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S006, S017, S018 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | No | မသောက်ခဲ့ပါ | follows the sleep habit [S006] | cup with a cross, moon in the background |
| 2 | Yes | သောက်ခဲ့ပါတယ် | against the sleep habit [S006]; gentle tip if sleep problems are reported | cup of tea next to a clock showing evening, moon |
| 3 | I don't remember | မမှတ်မိပါ | no information | question mark |

## Food

### ACT-FOOD-01 — Fruit and vegetables
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | Today, how many portions of fruit and how many portions of vegetables did you eat? One portion is, for example, 1 banana or orange, 1 slice of papaya, 3 big spoons of cooked vegetables, or 1 tomato. |
| Burmese | ဒီနေ့ သစ်သီး ဘယ်နှပုံ၊ ဟင်းသီးဟင်းရွက် ဘယ်နှပုံ စားခဲ့ပါသလဲ။ တစ်ပုံဆိုတာ ဥပမာ — ငှက်ပျောသီး ဒါမှမဟုတ် လိမ္မော်သီး တစ်လုံး၊ သင်္ဘောသီး တစ်ချပ်၊ ချက်ထားတဲ့ ဟင်းသီးဟင်းရွက် ဇွန်းကြီးနဲ့ ၃ ဇွန်း၊ ခရမ်းချဉ်သီး တစ်လုံး။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily |
| Answer type | number with unit: two +/− steppers (fruit, vegetables), plus an "I don't know" button |
| Range and unit | fruit 0–10 portions, vegetables 0–10 portions, step 1. One portion = 80 g [S025] |
| Options | portion pictures, from the NHS household examples [S026]: **fruit:** 1 medium fruit such as a banana or orange; 2 or more small fruits; 1 slice of papaya or melon (5 cm); **vegetables:** 3 heaped big spoons of cooked vegetables; 2 heaped big spoons of cooked leafy greens such as spinach; 1 medium tomato; a 5 cm piece of cucumber. Potatoes do not count [S025]. Fruit juice is asked in ACT-DRINK-02 and counts at most once a day [S025] |
| Applies to | everyone. No age or pregnancy difference found (WHO's 400 g applies to everyone older than 10) [S013] |
| Follow-up | — |
| Organ links | Heart: helps (cardiovascular disease; moderate) [S024]. Blood Vessels: helps (cardiovascular disease; moderate) [S024]. Intestine: helps, through fibre (bowel cancer, constipation; moderate) [S035]. Pancreas: helps (type 2 diabetes; weak: fibre [S035], and more than 3 vegetable servings a day went with lower odds of diabetes in one Yangon case-control study [S034]) |
| What it can lead to | WHO advises at least 400 g of fruit and vegetables a day [S013, S024]; at 80 g a portion [S025] that is 5 portions. Eating little fruit and vegetables raises the risk of noncommunicable diseases; eating more may lower the risk of cardiovascular disease and some cancers [S024]. Plenty of fibre goes with a lower risk of heart disease, stroke, type 2 diabetes and bowel cancer, and helps prevent constipation [S035]. In Myanmar, adults ate on average 0.7 portions of fruit and 2.1 of vegetables a day, and 86.6% ate fewer than 5 portions [S154]; low intake was even more common in rural Yangon Region [S172] |
| Warning rule | — |
| Replaces | 207 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S013, S024, S025, S026, S034, S035, S154, S172 |

### ACT-FOOD-02 — Rice
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | Today, how much cooked rice did you eat in total, counting all meals? One cup is shown in the picture. |
| Burmese | ဒီနေ့ ထမင်းနပ် အားလုံးပေါင်း ချက်ပြီးသား ထမင်း ဘယ်လောက် စားခဲ့ပါသလဲ။ တစ်ခွက်ဆိုတာ ပုံမှာ ပြထားပါတယ်။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily or weekly |
| Answer type | single choice, then a follow-up single choice |
| Range and unit | — (bands in cups of cooked rice; 1 cup = 150 g [S028]) |
| Options | see table below. Bands are the PURE study's [S028] |
| Applies to | everyone. The study covered ages 35–70 [S028]; no age or pregnancy difference found |
| Follow-up | If any rice: "Was most of it white rice or brown (unpolished) rice?" / "အများစုက ဆန်ဖြူ ထမင်းလား၊ ဆန်လုံးညို (မချွတ်ထားတဲ့ ဆန်) ထမင်းလား။" Options: White rice (ဆန်ဖြူ) — picture: bowl of white rice; Brown or unpolished rice (ဆန်လုံးညို) — picture: bowl of brown rice; About half and half (တစ်ဝက်စီလောက်); I don't know (မသိပါ). Needed because the diabetes link is for white rice [S027, S028] and brown rice is a wholegrain source of fibre [S035, S013] |
| Organ links | Pancreas: harms at 3 cups or more of white rice a day (type 2 diabetes; weak to moderate, observational) [S027, S028]. Brown rice: Intestine and Pancreas: help, through fibre (bowel cancer, constipation, type 2 diabetes; weak) [S035] |
| What it can lead to | In a 21-country study, eating 3 cups (about 450 g) or more of cooked white rice a day, compared with less than 1 cup, went with a higher risk of type 2 diabetes; the link was strongest in South Asia and also seen in the group of regions that included South-East Asia [S028]. In Asian studies, each extra daily serving of white rice went with about 11% higher risk [S027]. WHO advises getting carbohydrates mainly from whole grains, vegetables, fruits and pulses [S013] |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S013, S027, S028, S035 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Less than 1 cup | တစ်ခွက် မပြည့်ပါ | under 150 g; the study's lowest band [S028] | one cup, half full of rice |
| 2 | 1 to less than 2 cups | တစ်ခွက်ကနေ နှစ်ခွက်အောက် | 150 to under 300 g [S028] | one full cup of rice |
| 3 | 2 to less than 3 cups | နှစ်ခွက်ကနေ သုံးခွက်အောက် | 300 to under 450 g [S028] | two full cups of rice |
| 4 | 3 cups or more | သုံးခွက် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | 450 g or more: higher type 2 diabetes risk for white rice [S028] | three full cups of rice |
| 5 | I don't know | မသိပါ | no information | question mark over a rice plate |

### ACT-FOOD-03 — Fried food
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | Today, how many times did you eat fried food? For example: fritters, samosas, fried snacks, fried rice, fried noodles, or fried meat or fish. |
| Burmese | ဒီနေ့ ဆီနဲ့ကြော်ထားတဲ့ အစားအစာ ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ ဥပမာ — အကြော်၊ စမူဆာ၊ ကြော်ထားတဲ့ မုန့်၊ ထမင်းကြော်၊ ခေါက်ဆွဲကြော်၊ ကြော်ထားတဲ့ အသား ဒါမှမဟုတ် ငါး။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below. The source gives no number of times a day (it compares the highest with the lowest intake [S029]); the bands are the bank's own |
| Applies to | everyone. Gallstones are more likely over 40 and in women [S030]. No pregnancy difference found |
| Follow-up | — |
| Organ links | Heart: harms (coronary heart disease, heart failure; weak: observational studies that varied a lot) [S029]. Gall Bladder: harms (a diet high in fat and low in fibre is a gallstone risk factor; weak, fried food counted as high-fat by the bank) [S030] |
| What it can lead to | Eating more fried food went with more heart disease and heart failure, rising with the amount; the studies varied a lot [S029]. A diet high in fat and low in fibre raises the risk of gallstones [S030]. WHO advises no more than 10% of energy from saturated fat and avoiding industrial trans fat [S013]. Palm oil is found throughout Myanmar's food supply, and Burmese fried snacks are common [S037] |
| Warning rule | — |
| Replaces | 175 |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S013, S029, S030, S037 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None today | ဒီနေ့ မစားခဲ့ပါ | lowest intake | empty plate |
| 2 | 1 time | တစ်ကြိမ် | some fried food | one fritter on a plate |
| 3 | 2 times | နှစ်ကြိမ် | more fried food [S029] | two plates of fried snacks |
| 4 | 3 times or more | သုံးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | most fried food [S029] | three plates of fried snacks |
| 5 | I don't know | မသိပါ | no information | question mark |

### ACT-FOOD-04 — Sweet food
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | Today, how many times did you eat sweet food? For example: cake, sweet snacks, biscuits, sweets, jaggery (palm sugar) or sweet desserts. Sweet drinks were asked before; do not count them here. |
| Burmese | ဒီနေ့ အချိုစာ ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ ဥပမာ — ကိတ်မုန့်၊ မုန့်ချို၊ ဘီစကွတ်၊ သကြားလုံး၊ ထန်းလျက် ဒါမှမဟုတ် အချိုပွဲ။ အချိုရည်တွေကို အရင်က မေးပြီးပါပြီ၊ ဒီမှာ ထပ်မရေတွက်ပါနဲ့။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below. No source gives a number of sweet foods a day; the bands are the bank's own. The limit in the sources is for all free sugars together, food and drinks: under 10% of energy, about 50 g or 12 level teaspoons a day, ideally 5% or less [S013, S016] |
| Applies to | everyone. No age or pregnancy difference found in S013 or S016 |
| Follow-up | — |
| Organ links | — (no opened source links sweet food itself to one of the 16 organs; the link found is tooth decay [S016], and teeth are not among the app's organs: see Open questions. Sweet drinks, which do have organ links, are in ACT-DRINK-02) |
| What it can lead to | Free sugars in food and drinks are turned by plaque into acids that destroy the teeth over time; keeping free sugars under 10% of energy, ideally under 5%, lowers that risk [S016]. WHO's daily limit for all free sugars is about 12 level teaspoons [S013]; this question and ACT-DRINK-02 together show how much of the day's sugar comes from sweet food and drinks |
| Warning rule | — |
| Replaces | 176 |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S013, S016 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None today | ဒီနေ့ မစားခဲ့ပါ | no sweet food | empty plate |
| 2 | 1 time | တစ်ကြိမ် | some free sugar [S013] | one piece of cake |
| 3 | 2 times | နှစ်ကြိမ် | more free sugar [S013] | a piece of cake and a piece of jaggery |
| 4 | 3 times or more | သုံးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | most free sugar [S013] | plate with several sweets |
| 5 | I don't know | မသိပါ | no information | question mark |

### ACT-FOOD-05 — Salty things added at meals (fish paste, fish sauce, salt, MSG)
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | Today, at how many meals did you add something salty to your food while eating? For example: fish paste dip (ngapi), fish sauce, salt, soy sauce, seasoning powder or MSG. |
| Burmese | ဒီနေ့ ထမင်းစားနေရင်း အစားအစာထဲကို ငံတဲ့အရာ ဘယ်နှနပ် ထပ်ထည့်စားခဲ့ပါသလဲ။ ဥပမာ — ငပိရည်၊ ငံပြာရည်၊ ဆား၊ ပဲငံပြာရည်၊ ဟင်းခတ်မှုန့် ဒါမှမဟုတ် အချိုမှုန့်။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily or weekly |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below. Salt cooked into the food is not asked, because the person eating often does not cook and cannot know the amount; adding salty things at the table is the habit studied in Yangon [S034]. No source gives a number of meals; the bands are the bank's own |
| Applies to | everyone. High blood pressure or chronic kidney disease in the profile: same question, the result gives salt more weight. Salt substitutes: the result must not suggest potassium salt substitutes to people with kidney disease or on regular medicines without a doctor's advice (the WHO page gives no such warning; needs a doctor's check) [S020 note]. No age or pregnancy difference found |
| Follow-up | — |
| Organ links | Blood Vessels: harms (raised blood pressure; strong) [S020, S013]. Heart: harms (cardiovascular disease; strong) [S020, S013]. Kidney: harms (kidney disease; moderate) [S020]. Stomach: harms (stomach cancer; moderate) [S020]. Bone: harms (osteoporosis; moderate) [S020]. Pancreas: harms (type 2 diabetes; weak, one case-control study in Yangon) [S034]. Strengths are for salt itself; how well this question measures salt is not known (see Confidence) |
| What it can lead to | High salt raises blood pressure, which raises the risk of heart and blood-vessel disease; high-salt diets are also linked to stomach cancer, obesity, osteoporosis and kidney disease [S020]. WHO's limit for adults is under 5 g of salt a day, just under one teaspoon [S020]; Myanmar adults were estimated to eat about 11 g a day [S171]. Fish paste (ngapi) is high in salt and is part of most Burmese cooking [S022]; fish sauce, soy sauce and MSG also contain sodium [S020]. MSG is considered safe as a food ingredient [S023]; here it counts only as a source of sodium. In Yangon, people who added salty seasonings and sauces on top of their meals were much more likely to have type 2 diabetes [S034] |
| Warning rule | — |
| Replaces | 179 |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S013, S020, S022, S023, S034, S171 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | At no meal | ဘယ်ထမင်းနပ်မှာမှ မထည့်ခဲ့ပါ | no added salt at the table | rice plate with no sauce bowls |
| 2 | At 1 meal | တစ်နပ် | some added salt [S020] | rice plate with one small bowl of fish-paste dip |
| 3 | At 2 meals | နှစ်နပ် | more added salt [S020] | two rice plates, each with a small sauce bowl |
| 4 | At 3 meals or more | သုံးနပ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | added salt at every meal [S020, S034] | three rice plates with sauce bowls, salt and seasoning packets |
| 5 | I don't know | မသိပါ | no information | question mark |

### ACT-FOOD-06 — Instant noodles
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | In the past 7 days, how many times did you eat instant noodles (from a packet or cup)? |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အထုပ် ဒါမှမဟုတ် ခွက်နဲ့ ရောင်းတဲ့ အသင့်စား ခေါက်ဆွဲ ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below. The "2 or more times a week" line comes from the Korean study [S032]; the other bands are the bank's own |
| Applies to | everyone. The metabolic-syndrome link was seen in women only [S032]. No age or pregnancy difference found |
| Follow-up | — |
| Organ links | Blood Vessels, Heart, Kidney: harm, through salt (weak) [S033, S020] |
| What it can lead to | Instant noodles sold in Malaysia held 0.7 to 8.5 g of salt per pack [S033], so one pack can hold more than WHO's limit for a whole day, under 5 g [S020]; Myanmar brands were not measured. In Korean women, eating instant noodles 2 or more times a week went with more metabolic syndrome; not in men; this was one survey and cannot show cause [S032] |
| Warning rule | — |
| Replaces | 178 |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S020, S032, S033 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Not at all | တစ်ခါမှ မစားခဲ့ပါ | none | noodle packet with a cross |
| 2 | 1 time | တစ်ကြိမ် | one pack can exceed a day's salt limit [S033, S020] | one noodle packet |
| 3 | 2–3 times | နှစ်ကြိမ်ကနေ သုံးကြိမ် | 2 or more a week: the level linked to metabolic syndrome in women [S032] | two or three noodle packets |
| 4 | 4 times or more | လေးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | frequent | four or more noodle packets and cups |
| 5 | I don't know | မသိပါ | no information | question mark |

### ACT-FOOD-07 — Processed meat
| Field | Value |
|---|---|
| Area | Food |
| Purpose | actions, trend |
| English | In the past 7 days, how many times did you eat processed meat? For example: sausages, ham, luncheon meat, or meat that is salted, dried or smoked. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ပြုပြင်ထားတဲ့ အသား ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ ဥပမာ — အူချောင်း (ဆော့ဆေ့ချ်)၊ ဝက်ပေါင်ခြောက် (ဟမ်)၊ ဘူးသား၊ ဆားနယ်ထားတဲ့၊ အခြောက်လှန်းထားတဲ့ ဒါမှမဟုတ် မီးခိုးတိုက်ထားတဲ့ အသား။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below. The source gives no safe amount and the page did not show a per-amount risk figure [S036]; the bands are the bank's own, and fewer times means less exposure |
| Applies to | everyone. No age or pregnancy difference found |
| Follow-up | — |
| Organ links | Intestine: harms (bowel cancer; strong) [S036] |
| What it can lead to | WHO's cancer agency classes processed meat (meat changed by salting, curing, fermenting, smoking or other processes, such as ham and sausages) as causing cancer in humans (Group 1); eating it raises the risk of bowel cancer [S036] |
| Warning rule | — |
| Replaces | 177 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S036 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Not at all | တစ်ခါမှ မစားခဲ့ပါ | no exposure | plate of fresh vegetables and rice, no meat products |
| 2 | 1 time | တစ်ကြိမ် | some exposure [S036] | one sausage on a plate |
| 3 | 2–3 times | နှစ်ကြိမ်ကနေ သုံးကြိမ် | more exposure [S036] | sausage and a slice of ham |
| 4 | 4 times or more | လေးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | frequent exposure [S036] | sausages, ham and a can of luncheon meat |
| 5 | I don't know | မသိပါ | no information | question mark |

## Physical activity and sitting

### ACT-MOVE-01 — Active time today
| Field | Value |
|---|---|
| Area | Physical activity |
| Purpose | actions, trend |
| English | Today, for how long in total were you active enough to breathe faster than usual? Count everything: work, farm work, housework, walking or cycling to get somewhere, and sport. A sign: you can still talk, but you cannot sing. (People who need help walking, per the profile: "Today, for how long in total were you moving rather than sitting or lying down? Any movement counts, such as walking around your home, standing up, or light housework.") |
| Burmese | ဒီနေ့ ပုံမှန်ထက် အသက်ရှူ မြန်လာလောက်အောင် လှုပ်ရှားခဲ့တာ စုစုပေါင်း ဘယ်လောက် ကြာခဲ့ပါသလဲ။ အလုပ်၊ လယ်ယာအလုပ်၊ အိမ်အလုပ်၊ တစ်နေရာရာကို လမ်းလျှောက်သွားတာ ဒါမှမဟုတ် စက်ဘီးစီးသွားတာ၊ အားကစား — အားလုံး ထည့်တွက်ပါ။ မှတ်ရန် — စကားပြောလို့ ရသေးပေမယ့် သီချင်းဆိုလို့ မရတော့တဲ့ အခြေအနေပါ။ (လမ်းလျှောက်ရာမှာ အကူအညီ လိုသူများအတွက်: ဒီနေ့ ထိုင်နေတာ၊ လှဲနေတာ မဟုတ်ဘဲ လှုပ်ရှားနေခဲ့တာ စုစုပေါင်း ဘယ်လောက် ကြာခဲ့ပါသလဲ။ အိမ်ထဲမှာ လမ်းလျှောက်တာ၊ မတ်တပ်ရပ်တာ၊ အိမ်အလုပ် အပေါ့စား လုပ်တာ — ဘယ်လို လှုပ်ရှားမှုမဆို ထည့်တွက်ပါ။) (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily (the weekly total is built from 7 daily answers; a later weekly version would need its own wording) |
| Answer type | single choice, then a follow-up single choice |
| Range and unit | — (bands in minutes) |
| Options | see table below. Intensity sign from the NHS talk test [S040]; the wording is adapted from the GPAQ intensity definition and its work, travel and leisure domains, and is not the validated GPAQ, which must be asked in full by an interviewer [S044]. No minimum bout length: WHO 2020 counts activity of any length [S038, S044 note]. Bands are the bank's own; the weekly total from the daily answers is compared with WHO's weekly range [S038] |
| Applies to | everyone, with these versions. **18–64 years:** 150–300 minutes of moderate activity, or 75–150 minutes of vigorous activity, or a mix, every week [S038]; spread over 4 to 5 days or every day [S040]. **65 and over:** the same weekly amount [S038], plus balance and strength (ACT-MOVE-02); be active every day, and light activity counts [S041]. **Pregnant (profile):** without a medical reason not to, at least 150 minutes of moderate activity a week; avoid activity in great heat, especially when humid; drink water before, during and after; avoid contact sports and activities with a high risk of falling; after the first 3 months avoid activities done lying on the back [S038]. What counts as a medical reason not to exercise is not listed in the opened source, so the pregnancy result says "if your health worker has not told you to avoid exercise" (needs a doctor's check). After giving birth the same WHO advice applies [S038], but the profile does not record a recent birth (see Open questions). **Exercise limits "some" or "needs help walking" (profile):** WHO says people with long-term conditions or disability should aim for the same amounts where possible and as able, and that any amount of activity brings benefits at every age and ability [S038]; the result never pushes the 150-minute target on them and counts light activity, which is moving rather than sitting or lying down [S041] |
| Follow-up | If 10 minutes or more: "Was some of it hard, so that you could only say a few words before you had to stop for breath?" / "အဲဒီထဲမှာ စကား နည်းနည်းပြောပြီးတာနဲ့ အသက်ရှူဖို့ ရပ်ရလောက်အောင် ပင်ပန်းတဲ့ လှုပ်ရှားမှု ပါခဲ့ပါသလား။" Options: Yes (ပါခဲ့ပါတယ်) — picture: person running up stairs; No (မပါခဲ့ပါ) — picture: person walking briskly; I don't know (မသိပါ). Meaning of "Yes": vigorous activity, where 75 minutes count like 150 minutes of moderate activity [S038, S040]; GPAQ gives vigorous time double weight [S044]. Not asked in the "needs help walking" version |
| Organ links | Heart: helps (death from heart and blood-vessel disease; strong) [S038]. Blood Vessels: helps (high blood pressure; strong) [S038]. Pancreas: helps (type 2 diabetes; strong) [S038]. Brain: helps (fewer anxiety and depression symptoms, thinking, sleep; strong) [S038]. Bone: helps in adults 65 and over (falls and loss of bone health; strong) [S038] |
| What it can lead to | Being active lowers the risk of early death, death from heart and blood-vessel disease, high blood pressure, type 2 diabetes and some cancers, and reduces anxiety and depression symptoms [S038]. People who are not active enough have a 20–30% higher risk of death than people who are [S039]. Exercising even once or twice a week can lower the risk of heart disease and stroke [S040]. Any amount of activity helps, at every age [S038]. In Myanmar, 15.7% of adults aged 25–64 were not active enough (women 18.8%, men 12.5%), and 74.5% did no vigorous activity [S154] |
| Warning rule | — (no opened source gives a "stop and get help" list for adults who are not pregnant; chest pain belongs to the signs set) |
| Replaces | 194 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S038, S039, S040, S041, S044, S154 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | 1 hour or more | တစ်နာရီ ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | about 60–75 minutes a day of moderate activity seemed to remove the extra risk linked with long sitting [S042]; well on the way to the weekly range [S038] | person walking briskly next to a clock with the whole face filled |
| 2 | 30 minutes to under 1 hour | မိနစ် ၃၀ ကနေ တစ်နာရီအောက် | 30 minutes on 5 days reaches 150 minutes a week [S038, S040] | person cycling next to a clock half filled |
| 3 | 10 minutes to under 30 minutes | မိနစ် ၁၀ ကနေ မိနစ် ၃၀ အောက် | counts towards the weekly total; any amount helps [S038] | person sweeping the yard next to a clock with a small slice filled |
| 4 | Less than 10 minutes | မိနစ် ၁၀ မပြည့်ပါ | still counts; activity of any length helps [S038] | person climbing a few steps next to a clock with a thin slice filled |
| 5 | None | လုံးဝ မလှုပ်ရှားခဲ့ပါ | no activity today; gentle tip that any amount helps [S038] | person sitting on a chair next to an empty clock |
| 6 | I don't know | မသိပါ | no information | question mark |

The "needs help walking" version uses the same bands with pictures of a person moving around the home with a walking stick.

### ACT-MOVE-02 — Strength and balance days
| Field | Value |
|---|---|
| Area | Physical activity |
| Purpose | actions, trend |
| English | In the past 7 days, on how many days did you do something that made your muscles work hard? For example: carrying heavy bags or loads, digging or shovelling, or lifting and carrying children. (Age 65 and over: "In the past 7 days, on how many days did you do activities that made your muscles work hard or trained your balance?") |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ကြွက်သားတွေ အားစိုက်ရတဲ့ အလုပ်ကို ဘယ်နှရက် လုပ်ခဲ့ပါသလဲ။ ဥပမာ — လေးတဲ့ အိတ် ဒါမှမဟုတ် ဝန်ထုပ် သယ်တာ၊ မြေတူးတာ ဒါမှမဟုတ် ဂေါ်ပြားနဲ့ ကော်တာ၊ ကလေးကို ချီပြီး သယ်တာ။ (အသက် ၆၅ နှစ်နဲ့ အထက်: လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ကြွက်သား အားစိုက်ရတဲ့ ဒါမှမဟုတ် ဟန်ချက်ညီအောင် လေ့ကျင့်တဲ့ လှုပ်ရှားမှုကို ဘယ်နှရက် လုပ်ခဲ့ပါသလဲ။) (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly |
| Answer type | number with unit (+/− stepper), plus an "I don't know" button |
| Range and unit | 0–7 days, step 1. Picture: a row of 7 day boxes. "I don't know" (မသိပါ) stores no number |
| Options | — (examples from the NHS list of strengthening activities [S040]) |
| Applies to | everyone, with these versions. **18–64 years:** muscle-strengthening activity on 2 or more days a week [S038, S040]. **65 and over:** varied activity that works balance and strength on 3 or more days a week, to keep the body able and prevent falls [S038]; the NHS says at least 2 days [S041]; the bank uses WHO's 3 days. **Pregnant (profile):** a mix of aerobic and muscle-strengthening activities [S038], with no number of days given; the pregnancy safety points of ACT-MOVE-01 apply (no lying on the back after the first 3 months, no high fall-risk activities) [S038]. **Exercise limits "some" or "needs help walking" (profile):** as able [S038]; for people who have fallen or fear falling, strength and balance exercises help them feel stronger and steadier [S041]; which exercises are safe for them is not in the opened sources (needs a doctor's check) |
| Follow-up | — |
| Organ links | Muscles: helps (strength and the ability to do daily tasks; moderate) [S038, S040]. Bone: helps in adults 65 and over (falls and loss of bone health; strong) [S038] |
| What it can lead to | Muscle-strengthening on 2 or more days a week brings extra health benefits on top of aerobic activity [S038]. In adults 65 and over, balance and strength activity on 3 or more days a week improves the ability to do daily tasks and prevents falls [S038], and helps people who have fallen or worry about falling feel stronger and more confident on their feet [S041] |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S038, S040, S041 |

### ACT-SIT-01 — Sitting time today
| Field | Value |
|---|---|
| Area | Sitting |
| Purpose | actions, trend |
| English | Today, about how many hours in total did you spend sitting or lying down while awake? Count sitting at work, at home, in a car, bus or train, reading, and watching TV or a phone. Do not count sleep. |
| Burmese | ဒီနေ့ နိုးနေချိန်မှာ ထိုင်နေတာ ဒါမှမဟုတ် လှဲနေတာ စုစုပေါင်း ဘယ်နှနာရီလောက် ရှိခဲ့ပါသလဲ။ အလုပ်မှာ၊ အိမ်မှာ၊ ကား၊ ဘတ်စ်ကား ဒါမှမဟုတ် ရထားပေါ်မှာ ထိုင်တာ၊ စာဖတ်တာ၊ တီဗီ ဒါမှမဟုတ် ဖုန်းကြည့်တာ အားလုံး ထည့်တွက်ပါ။ အိပ်ချိန်ကို မထည့်ပါနဲ့။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily or weekly |
| Answer type | single choice |
| Range and unit | — (bands in hours) |
| Options | see table below. Wording adapted from the GPAQ sitting question, which asks about "a typical day" [S044]; this version asks about today. WHO set no sitting-time limit because the evidence could not give a number [S038]; the bands follow observational meta-analyses [S042, S043] |
| Applies to | everyone. WHO advises every age group, including adults 65 and over and pregnant and postpartum women, to limit sitting time and to replace it with activity of any intensity [S038, S039]; no different number of hours was found for any age or for pregnancy [S038]. **Needs help walking (profile):** sitting time will often be high; the result only suggests breaking up long periods of sitting with some movement when able [S038, S041] and gives no risk message. The profile's kind of work ("mostly sitting") is used only as background, not re-asked |
| Follow-up | — |
| Organ links | Heart: harms (heart and blood-vessel disease; moderate, observational) [S038, S043]. Blood Vessels: harms (heart and blood-vessel disease; moderate, observational) [S038]. Pancreas: harms (type 2 diabetes; moderate, observational) [S038, S043] |
| What it can lead to | More sitting goes with a higher risk of early death, of heart and blood-vessel disease, type 2 diabetes and cancer [S038], independent of how active a person is [S043]. The risk of death from all causes and from heart and blood-vessel disease rises above about 6–8 hours of total sitting a day [S043]. People who sat more than 8 hours a day and were the least active had the highest risk; about 60–75 minutes a day of moderate activity seemed to remove the extra risk (ACT-MOVE-01) [S042]. Breaking up long periods of not moving with some activity helps [S040, S041] |
| Warning rule | — |
| Replaces | 184 |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S038, S039, S040, S041, S042, S043, S044 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Less than 4 hours | ၄ နာရီ မပြည့်ပါ | the lowest band in the meta-analysis [S042] | person standing and walking, small clock beside an empty chair |
| 2 | 4 hours to under 6 hours | ၄ နာရီကနေ ၆ နာရီအောက် | below the level where risk was seen to rise [S043] | person on a chair, clock showing a short span |
| 3 | 6 hours to under 8 hours | ၆ နာရီကနေ ၈ နာရီအောက် | around the level where risk starts to rise [S043]; tip to break up sitting [S040] | person at a desk, clock showing a long span |
| 4 | 8 hours or more | ၈ နာရီ ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | above the 6–8 hour level [S043]; highest risk when also little activity [S042] | person on a sofa watching TV, clock showing a very long span |
| 5 | I don't know | မသိပါ | no information | question mark |

## Tobacco and betel quid

Smoking and betel-quid status (never / used to / now) is already in the health profile. These questions do not ask it again: they ask amounts in a time window, and only when the profile says "now". When the profile does not know (not answered or "not sure"), a GATE question is asked first (written in the GATE batch). Results about tobacco never blame; they show what quitting does at any age [S052].

### ACT-TOB-01 — Cigarettes and cheroots in the last 24 hours
| Field | Value |
|---|---|
| Area | Tobacco |
| Purpose | actions, trend |
| English | In the last 24 hours, how many of each did you smoke? Leave a row at 0 if you smoked none. |
| Burmese | လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း အောက်ပါ တစ်မျိုးချင်းစီကို ဘယ်နှလိပ် သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။ (needs a native speaker's check) |
| Time window | last 24 hours |
| Suggested cadence | daily or weekly |
| Answer type | number with unit: one +/− stepper per row in the table below, plus an "I don't know" button for the whole question |
| Range and unit | each row 0–60 sticks, step 1 |
| Options | rows in the table below. The count wording follows the Myanmar DHS 2015–16 questions ("In the last 24 h, how many cigarettes did you smoke?") [S046]. Cheroots have their own row because in Myanmar only 28.1% of daily smokers smoke factory-made cigarettes [S154] and most tobacco users smoke cigarettes and/or cheroots [S046] |
| Applies to | profile smoking = "now". Profile smoking not answered or "not sure": ask GATE-TOB first. "Never" or "used to": not asked. **Age:** no age difference in the question; quitting helps at any age, however long or much a person has smoked [S052]; nicotine is especially harmful for young adults, whose brains are still developing [S049]. **Pregnant (profile):** smoking in pregnancy raises the risk of bleeding, placenta problems, stillbirth, slow growth of the baby and early birth [S058]; among pregnant women from Myanmar on the Thai-Myanmar border, cheroot smoking raised the risk of miscarriage, more with more smoking [S060]; quitting at any time in pregnancy helps mother and baby [S052]. **Diabetes (profile):** smoking makes diabetes harder to manage and raises the risk of its complications [S053]. **TB now or in the past (profile):** smoking harms TB at every stage, including treatment [S054] |
| Follow-up | — |
| Organ links | Lungs: harms (lung disease, lung cancer; strong) [S049]; TB: smokers are almost twice as likely to get active TB and to die from it (strong) [S054]. Heart: harms (heart disease; strong) [S049]. Brain: harms (stroke; strong) [S049]. Blood Vessels: harms (stroke; strong) [S049]; cheroot and cigarette smokers in Myanmar both showed early narrowing of the leg arteries (weak, one small study) [S055]. Pancreas: harms (type 2 diabetes, 30–40% more likely; strong) [S053]. Stomach, Liver, Kidney, Bladder, Intestine, Uterus: harms (cancers of the stomach, liver, pancreas, kidney, bladder, bowel and cervix are among the 12 cancers whose risk falls after quitting; strong) [S052]. Uterus, in pregnancy: harms (stillbirth, early birth, slow growth, miscarriage; strong) [S058, S060] |
| What it can lead to | Tobacco damages nearly every organ in the body, raising the risk of cancer, heart disease, stroke, lung disease, lower fertility and weaker immunity; all forms of tobacco are harmful and there is no safe level [S049]. Cheroots are not a safer choice: many people in Myanmar believe they are, but in one Myanmar study cheroot smokers had the same early artery changes as cigarette smokers [S055]. Smoking can cause fertility problems and erection problems [S058]. Quitting helps: the risk of heart attack drops sharply within 1–2 years, the risk of stroke falls after 5–10 years, the extra risk of lung cancer halves after 10–15 years, and quitting can add up to 10 years of life [S052]. Counselling and medicines more than double the chance of quitting [S049]. In Myanmar, 26.1% of adults aged 25–64 smoked (men 43.8%, women 8.4%) [S154] |
| Warning rule | — |
| Replaces | 186, 187 (tobacco part) |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S046, S049, S052, S053, S054, S055, S058, S060, S154 |

| # | English | Burmese | Counts as | Picture |
|---|---|---|---|---|
| 1 | Factory-made cigarettes | စက်လုပ် စီးကရက် | tobacco smoking [S049, S046] | one cigarette and a cigarette pack |
| 2 | Cheroots, light or strong (hand-rolled too) | ဆေးပေါ့လိပ် ဒါမှမဟုတ် ဆေးပြင်းလိပ် (လက်လိပ် အပါအဝင်) | tobacco smoking; as harmful as cigarettes for the blood vessels in one Myanmar study [S055, S049] | a Burmese cheroot with its leaf wrapper |
| 3 | Pipe or cigar | ဆေးတံ ဒါမှမဟုတ် စီးကား | tobacco smoking; other types listed in the Myanmar DHS [S046, S049] | a pipe and a cigar |

### ACT-TOB-02 — Vaping (optional and private)
| Field | Value |
|---|---|
| Area | Tobacco and nicotine |
| Purpose | actions |
| English | This question is optional, and your answer stays private. In the past 7 days, on how many days did you use an e-cigarette or vape? |
| Burmese | ဒီမေးခွန်းကို ဖြေချင်မှ ဖြေပါ။ သင့်အဖြေကို လျှို့ဝှက်ထားပါမယ်။ လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အီလက်ထရောနစ် ဆေးလိပ် (ဗေ့ပ်) ကို ဘယ်နှရက် သုံးခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | monthly |
| Answer type | single choice; can be skipped |
| Range and unit | — |
| Options | see table below. The bands are the bank's own; no source gives a number of days. Using, possessing or selling vapes has been banned in Myanmar since 18 February 2026 [S051]: the question is therefore optional, offers "prefer not to answer", and says nothing about the law. The owner must make sure the answer really is stored and shown privately before using the words "stays private" |
| Applies to | everyone (the profile has no vape item), optional. **Age:** nicotine is especially harmful for young adults, whose brains are still developing [S049]. **Pregnant (profile):** nicotine can harm the baby's development [S050] |
| Follow-up | — |
| Organ links | Lungs: harms (lung disorders, possible lung injury; weak, long-term effects not fully known) [S050]. Heart: harms (heart disorders; weak, long-term effects not fully known) [S050]. Uterus, in pregnancy: harms (baby's development; moderate) [S050] |
| What it can lead to | The vapour cloud breathed in from a vape contains nicotine and other toxic substances that harm users and people nearby; some of them cause cancer and some raise the risk of heart and lung disorders; the long-term effects are not fully known [S050]. WHO says e-cigarettes are harmful and not safe, and nicotine is highly addictive [S049, S050]. The result gives health information only, never mentions the law or punishment, and shows no message for "prefer not to answer" |
| Warning rule | — |
| Replaces | 186, 187 (nicotine part) |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S049, S050, S051 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မသုံးခဲ့ပါ | no exposure | plain hand, no device |
| 2 | 1–2 days | ၁ ရက်ကနေ ၂ ရက် | some nicotine exposure [S050] | small calendar with 2 days marked |
| 3 | 3–6 days | ၃ ရက်ကနေ ၆ ရက် | frequent nicotine exposure [S050] | small calendar with 5 days marked |
| 4 | Every day | နေ့တိုင်း | daily nicotine exposure [S050] | small calendar with all 7 days marked |
| 5 | Prefer not to answer | မဖြေလိုပါ | no information; no message shown | closed lock |

### ACT-TOB-03 — Other people's smoke
| Field | Value |
|---|---|
| Area | Tobacco (second-hand smoke) |
| Purpose | background, actions |
| English | In the past 7 days, on how many days did you breathe in smoke from other people's cigarettes or cheroots? For example at home, at work, in a tea shop, or in a car or bus. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း တခြားလူတွေ သောက်တဲ့ စီးကရက် ဒါမှမဟုတ် ဆေးပေါ့လိပ် အငွေ့ကို ဘယ်နှရက် ရှူမိခဲ့ပါသလဲ။ ဥပမာ — အိမ်မှာ၊ အလုပ်မှာ၊ လက်ဖက်ရည်ဆိုင်မှာ၊ ကား ဒါမှမဟုတ် ဘတ်စ်ကားပေါ်မှာ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly or monthly |
| Answer type | number with unit (+/− stepper), plus an "I don't know" button |
| Range and unit | 0–7 days, step 1. Picture: a row of 7 day boxes. "I don't know" (မသိပါ) stores no number |
| Options | — |
| Applies to | everyone; it matters most for people who do not smoke, because this is a risk that is not their own doing. **Pregnant (profile):** other people's smoke in pregnancy causes lower birth weight and may cause early birth [S058]. **Age:** no age difference found [S049] |
| Follow-up | — |
| Organ links | Heart: harms (coronary heart disease; strong) [S049]. Lungs: harms (lung cancer and other lung disease; strong) [S049]. Uterus, in pregnancy: harms (lower birth weight; strong) [S058] |
| What it can lead to | Other people's smoke causes serious heart and lung diseases, including coronary heart disease and lung cancer, and kills more than 1.6 million people early every year; there is no safe level of exposure [S049]. No opened source measured how often people in Myanmar breathe other people's smoke |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S049, S058 |

### ACT-BETEL-01 — Betel quids in the last 24 hours
| Field | Value |
|---|---|
| Area | Betel quid |
| Purpose | actions, trend |
| English | In the last 24 hours, how many betel quids did you chew? |
| Burmese | လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း ကွမ်းယာ ဘယ်နှယာ စားခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | last 24 hours |
| Suggested cadence | daily or weekly |
| Answer type | number with unit (+/− stepper), plus an "I don't know" button; then a follow-up single choice |
| Range and unit | 0–60 quids, step 1. Picture: one wrapped betel quid. Count wording follows the Myanmar DHS 2015–16 question ("In the last 24 h, how many pieces did you chew?") [S046] |
| Options | follow-up options in the table below |
| Applies to | profile betel quid = "now". Profile betel not answered or "not sure": ask GATE-BETEL first. "Never" or "used to": not asked. **Age:** no age difference found [S046, S048]. **Pregnant (profile): needs a doctor's check.** The evidence conflicts: a review of 8 Asia-Pacific studies linked betel nut use in pregnancy with low birth weight [S059], while a large study of pregnant women from Myanmar on the Thai-Myanmar border found no harm from areca nut alone but clear harm from cheroot smoking [S060]. Until a doctor decides, the pregnancy result says only "talk to your health worker about betel chewing", with no claim about the baby; the mouth-cancer risk applies whether pregnant or not [S048], and tobacco in the quid is tobacco use, which is harmful in every form [S049] |
| Follow-up | If 1 or more: "Did your quids have tobacco in them?" (table below) |
| Organ links | Pancreas: harms (diabetes; weak, observational, chewers 1.47 times as likely) [S056]. Heart: harms (heart and blood-vessel disease; weak, observational) [S056]. Blood Vessels: harms (heart and blood-vessel disease; weak, observational; no blood-pressure link is claimed, because that result was not statistically clear) [S056]. With tobacco in the quid: tobacco harms nearly every organ [S049]. The main harm, mouth cancer, has no organ link because the mouth is not among the app's 16 organs (see Open questions) |
| What it can lead to | WHO's cancer agency found that betel quid with tobacco causes cancer of the mouth, throat and food pipe, and that betel quid **without** tobacco also causes mouth cancer; areca nut itself causes cancer and causes oral submucous fibrosis, a pre-cancer condition of the mouth that can turn into cancer [S048]. In a Yangon township, early pre-cancer changes in the mouth were found in 8.5% of chewers and 0.4% of non-chewers [S047]. Chewers also had more obesity, diabetes, heart disease and early death in Asian studies [S056]. In Myanmar, 58.9% of men and 18.2% of women chewed betel quid [S046], and in one Yangon township 85% of chewers added tobacco [S047]. Mouth warning signs are asked in the signs set |
| Warning rule | — (mouth warning signs belong to the signs set) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S046, S047, S048, S049, S056, S059, S060 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None of them had tobacco | ဘယ်ကွမ်းယာမှာမှ ဆေး မထည့်ခဲ့ပါ | no tobacco, but betel quid and areca nut still cause mouth cancer [S048] | betel leaf with areca nut and lime only |
| 2 | Some had tobacco | တချို့ ကွမ်းယာမှာ ဆေး ထည့်ခဲ့ပါတယ် | tobacco use [S049] plus betel risks [S048] | two quids, one with tobacco leaf showing |
| 3 | All had tobacco | ကွမ်းယာ အားလုံးမှာ ဆေး ထည့်ခဲ့ပါတယ် | tobacco use [S049] plus betel risks [S048] | quid with tobacco leaf showing |
| 4 | I don't know | မသိပါ | no information | question mark over a betel quid |

## Alcohol

Alcohol status (never / used to / now, with days per week) is already in the health profile. These questions ask about the past 7 days only, and only when the profile says "now". When the profile does not know, GATE-ALC is asked first (GATE batch). The wording is the bank's own: the validated AUDIT-C items are not copied, because WHO's AUDIT manual may not be used "in conjunction with commercial purposes" without permission [S063] (open question for the owner). Results never blame; WHO's message is that less is safer [S062].

### ACT-ALC-01 — Drinking days in the past 7 days
| Field | Value |
|---|---|
| Area | Alcohol |
| Purpose | actions, trend |
| English | In the past 7 days, on how many days did you drink any alcohol? Count beer, wine, whisky or other spirits, palm toddy and home-made liquor. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အရက်ပါတဲ့ သောက်စရာကို ဘယ်နှရက် သောက်ခဲ့ပါသလဲ။ ဘီယာ၊ ဝိုင်၊ ဝီစကီ ဒါမှမဟုတ် တခြား အရက်ပြင်း၊ ထန်းရည်နဲ့ အိမ်ချက်အရက် (တောအရက်) အားလုံး ထည့်တွက်ပါ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly |
| Answer type | number with unit (+/− stepper), plus "I don't know" and "Prefer not to answer" buttons |
| Range and unit | 0–7 days, step 1. Picture: a row of 7 day boxes. "I don't know" (မသိပါ) and "Prefer not to answer" (မဖြေလိုပါ) store no number |
| Options | — (own wording; see the note above this entry). Palm toddy and home-made liquor are named because two thirds of the alcohol drunk in Myanmar is unrecorded, such as home-made drinks [S066], and toddy, beer and home-made liquor were the most common drinks in one Kayin State township [S067]. WHO asks that local drinks be used as examples [S063] |
| Applies to | profile alcohol = "now". Profile alcohol not answered or "not sure": ask GATE-ALC first. "Never" or "used to": not asked. **Pregnant (profile):** there is no known safe amount, safe time or safe type of alcohol in pregnancy or when trying to become pregnant [S070]; WHO advises not drinking when pregnant or planning a pregnancy [S063]. Any drinking day gives a calm "talk to your health worker; it is never too late to stop" [S070]. A woman whose pregnancy status is unknown (no profile answer and no GATE answer) is never assumed not pregnant: her result adds "if you are pregnant or trying to become pregnant, there is no known safe amount of alcohol" [S070]. Breastfeeding: no source opened (see Open questions). **65 and over:** the same amount gives a higher blood alcohol level than in younger people, and older adults are more sensitive to its effects on balance and attention, so they can have problems at lower amounts and are at higher risk of falls and injuries [S069]; no separate number of drinks for older adults was found [S069]. **18–24 years:** no separate advice found; WHO says the risk depends on amount, frequency, health, age and sex [S061]. **Medicines (profile):** aspirin or blood thinners with alcohol raise the risk of stomach or bowel bleeding; painkillers containing paracetamol can damage the liver in people who drink regularly; alcohol changes how some blood-pressure medicines work; sleep and mental-health medicines add to its sleepiness [S069]. **Long-term conditions (profile):** WHO advises not drinking when a medical condition makes it unsafe [S063]; which conditions is not listed in the opened sources (needs a doctor's check) |
| Follow-up | If 1 or more: ACT-ALC-02 |
| Organ links | Liver: harms (liver disease, fatty liver, cirrhosis, liver cancer; strong) [S061, S071, S066]. Heart: harms (heart disease; long-term heavy drinking weakens the heart muscle and can cause an irregular heartbeat; strong) [S061, S071]. Blood Vessels: harms (high blood pressure; moderate) [S071]. Brain: harms (stroke, depression, anxiety; strong) [S061, S071]; in older adults, faster decline in memory and thinking (moderate) [S069]. Pancreas: harms (pancreatitis, which raises the risk of diabetes and pancreatic cancer; moderate) [S071]. Stomach: harms (bleeding from the gut lining, acid reflux; moderate) [S071]. Intestine: harms (bowel cancer; strong) [S061, S062]. Lungs: harms (TB, pneumonia; moderate) [S061, S071]. Uterus, in pregnancy: harms (miscarriage, stillbirth, early birth, lifelong disabilities in the child; strong) [S061, S070] |
| What it can lead to | No kind of drinking is free of risk; even small amounts carry some risk, and the less a person drinks, the safer it is [S061, S062]. The type of drink does not matter: any drink with alcohol, whatever its price or quality, raises the risk of cancer [S062]. Drinking raises the risk of liver disease, heart disease, several cancers (breast, liver, head and neck, food pipe, bowel), depression and anxiety, and affects TB [S061]. In Myanmar, alcohol caused an estimated 57.7% of deaths from liver cirrhosis in men and 31.2% in women [S066]. Among adults aged 25–64, 38.1% of men and 1.5% of women had drunk in the past 30 days [S154] |
| Warning rule | — |
| Replaces | 186, 187 (alcohol part, with ACT-ALC-02) |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S061, S062, S063, S066, S067, S069, S070, S071, S154 |

### ACT-ALC-02 — Amount on the heaviest drinking day
| Field | Value |
|---|---|
| Area | Alcohol |
| Purpose | actions, trend |
| English | Think of the day in the past 7 days when you drank the most. How many of each did you drink that day? Leave a row at 0 if you had none. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အများဆုံး သောက်ခဲ့တဲ့ နေ့ကို စဉ်းစားပါ။ အဲဒီနေ့က အောက်ပါ တစ်မျိုးချင်းစီကို ဘယ်လောက် သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။ (needs a native speaker's check) |
| Time window | the heaviest drinking day in the past 7 days |
| Suggested cadence | weekly, only after ACT-ALC-01 = 1 or more |
| Answer type | number with unit: one +/− stepper per row in the table below, plus "I don't know" and "Prefer not to answer" buttons for the whole question |
| Range and unit | each row 0–30, step 1 |
| Options | rows in the table below, each with a household picture. The app adds rows 1, 3 and 4 as standard drinks: WHO says a 330 ml bottle of 5% beer, a 140 ml glass of 12% wine and a 40 ml shot of 40% spirits each hold about 13 g of alcohol, one standard drink [S063]; the CDC gives the same three drinks as equal [S068]. Row 2 counts as at least one standard drink (a lower bound). Rows 5 and 6 are counted but not converted: no opened source gives the alcohol strength of Myanmar palm toddy or home-made liquor, or the size of local glasses and large beer bottles [S067, S068 note] (see Open questions). **Heavy drinking on one occasion:** 6 or more standard drinks in one day, the Myanmar STEPS survey's measure [S154]; WHO's measure is 60 g of pure alcohol or more on one occasion [S066], which is 6 drinks of 10 g [S063]. No amount is shown as "safe" [S062] |
| Applies to | asked only after ACT-ALC-01 is 1 or more. **Pregnant (profile):** any amount: no known safe amount [S070]; the result is the calm pregnancy message of ACT-ALC-01. **65 and over:** problems can start at lower amounts than in younger adults [S069]; no separate number found, so the same heavy-drinking measure is used and the result adds the falls and medicine advice of ACT-ALC-01 [S069]. **18–64:** no age difference found [S061]. Same pregnancy-unknown wording as ACT-ALC-01 [S070] |
| Follow-up | — |
| Organ links | the same as ACT-ALC-01, rising with the amount [S062]. Most harm from alcohol comes from heavy drinking on one occasion or heavy drinking over time [S061] |
| What it can lead to | The more a person drinks, the more harmful it is [S062]; most harm comes from heavy episodic or heavy continuous drinking [S061]. In Myanmar, 20.3% of men aged 25–64 had 6 or more drinks on one occasion in the past 30 days (women 0.3%) [S154]. In one Kayin State township, over 30% of recent drinkers had more than 30 standard drinks in two weeks [S067] |
| Warning rule | — |
| Replaces | 187 (alcohol amount, with ACT-ALC-01) |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S061, S062, S063, S066, S067, S068, S069, S070, S154 |

| # | English | Burmese | Counts as | Picture |
|---|---|---|---|---|
| 1 | Beer: can or small bottle (about 330 ml) | ဘီယာ — တစ်ဘူး ဒါမှမဟုတ် ပုလင်းသေး တစ်ပုလင်း (၃၃၀ မီလီလီတာခန့်) | about 1 standard drink [S063, S068] | one beer can and one small beer bottle |
| 2 | Beer: large bottle | ဘီယာ — ပုလင်းကြီး တစ်ပုလင်း | at least 1 standard drink; exact amount needs the bottle size (open question) | one large beer bottle |
| 3 | Whisky, rum or other factory spirits: 1 small shot glass (about 40 ml) | ဝီစကီ၊ ရမ် ဒါမှမဟုတ် တခြား စက်ရုံထွက် အရက်ပြင်း — ခွက်ကလေး တစ်ခွက် (၄၀ မီလီလီတာခန့်) | about 1 standard drink [S063, S068] | small shot glass next to a spirits bottle |
| 4 | Wine: 1 glass (about 140 ml) | ဝိုင် — တစ်ခွက် (၁၄၀ မီလီလီတာခန့်) | about 1 standard drink [S063, S068] | one wine glass, partly filled |
| 5 | Palm toddy (htan yay): 1 glass | ထန်းရည် — တစ်ခွက် | counted, not converted: strength not measured in the opened sources [S067] | glass of cloudy palm toddy next to a toddy pot |
| 6 | Home-made liquor: 1 small glass | အိမ်ချက်အရက် (တောအရက်) — ခွက်ကလေး တစ်ခွက် | counted, not converted: strength unknown [S067] | small glass next to a plain unlabelled bottle |
