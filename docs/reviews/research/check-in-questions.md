# OrganTRACK check-in questions: researched question bank

Status: Task 6 complete and independently re-checked; awaiting clinician and native-speaker sign-off.

**How to read this document:**
1. **Question bank (68 entries)** replaces the 62 old "daily" questions (`IDs 174–235` in `organ-track-be/database/seeders/data/questions.json`) with sourced check-in questions for adults (18+) in Myanmar, grouped into five areas: daily habits (`ACT-*`), mood screens (`MOOD-*`), alarm warning signs (`SIGN-*`), body measurements (`TREND-*`), and profile gaps (`GATE-*`), following `docs/archive/superpowers/specs/2026-12-01-check-in-questions-design.md`.
2. **Old questions mapping** tracks every old daily ID `174–235` (`keep 0, change 31, drop 31`) and pairs 1:1 with each entry's `Replaces` row.
3. **Suggested profile additions** lists profile fields (`P1–P8`) and fixes (`F1–F5`) for `profileSchema.js`.
4. **Open questions** separates recorded owner decisions (`OQ01–OQ07`), remaining evidence gaps (`OQ08–OQ42`, `OQ50`), and organs/systems absent from the 16-organ model (`OQ43–OQ49`, `OQ51`).
5. **Doctor sign-off checklist** lists every whole-bank rule (`Section A`), all `needs a doctor's check` entries (`Section B`), every warning rule (`Section C`), and every bank choice without a direct source (`Section D`) for clinician and native-speaker review before launch.

Bank rules:
- Every question, option, threshold, organ link and warning sign cites a source ID (`S001`, `S002`, …) from `docs/reviews/research/check-in-questions-sources.md`. Anything that could not be sourced is left out or listed under "Open questions".
- Every entry carries a confidence mark: `strong source`, `reasonable`, or `needs a doctor's check`.
- Burmese is Unicode and must be checked by a native speaker. Each entry carries that mark once, after its Burmese wording; the mark covers the Burmese option labels in the entry's option table too.
- The bank is a pool. How often and in what order questions are asked is decided later; each entry only gives its time window and a suggested cadence.
- No clinician has reviewed this document. A doctor should read it before the app goes public (see "Doctor sign-off checklist").

How to read an entry:
- **Organ links** name the organ, the direction (helps / harms), the strength of the evidence (strong / moderate / weak) and the sources. Sources usually name a disease, not an organ; the entry then gives the disease in brackets and places it under the organ it affects (high blood pressure → Blood Vessels; heart disease, heart failure → Heart; stroke → Brain and Blood Vessels; erection problems → Blood Vessels and Heart [SIGN-MEN-01]; type 2 diabetes → Pancreas; depression, anxiety → Brain; bowel cancer, constipation → Intestine; stomach cancer → Stomach; gallstones → Gall Bladder; fried food counted as high-fat → Gall Bladder [ACT-FOOD-03]; fatty liver, liver disease, cirrhosis → Liver; kidney disease, kidney stones → Kidney; osteoporosis → Bone; pregnancy outcomes → Uterus; ovarian cancer signs → Uterus [SIGN-WOMEN-01, SIGN-WOMEN-02]; lung disease, TB, pneumonia → Lungs; colds → Lungs [ACT-HYG-01]; pancreatitis → Pancreas; cervical cancer → Uterus; melanoma → Skin and soft-tissue sarcoma → Muscles and Bone [SIGN-SKIN-01]; fainting → Heart, Brain and Blood Vessels [SIGN-FAINT-01]; a cancer named after one of the 16 organs → that organ; mouth, throat, oesophagus, breast, eye, blood/bone marrow, vulva, testicle, penis and ovaries are not among the 16 organs, so signs affecting only those — including unexplained bruising/bleeding/petechiae as leukaemia signs — get no single organ link). This placement is the bank's own and is on the doctor sign-off checklist.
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
| Applies to | everyone. Healthy amount by age: 18–60 years 7 hours or more; 61–64 years 7–9 hours; 65 and over 7–8 hours [S001]. The NSF gives 7–9 hours for 18–64 and 7–8 for over 65, and says an hour or two either side can suit some people [S003]. More than 9 hours: may suit young adults, people catching up on lost sleep and people who are ill; for others it is uncertain whether it carries any risk [S002], so long sleep gets no warning. Pregnancy: no source found with a different hours target in pregnancy [S007 note]; use the adult range and mark it needs a doctor's check. Night-shift workers (profile): use the "last main sleep" wording |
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
| 4 | Gasping, snorting or choking noises | အသက်ရှူမဝသလို၊ အိပ်နေရင်း နှာခေါင်းက အသံပြင်းပြင်း ထွက်သလို၊ လည်ချောင်းဆို့သလို အသံတွေ ထွက်ပါတယ် | see a doctor soon [S005] | sleeping person with jagged sound marks, hand near throat |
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
| Applies to | women who are pregnant now, 28 weeks or more (profile: pregnant now + weeks or due date). Not asked when pregnancy is unknown; GATE-PREG-01 asks first. If pregnant now with "I don't know" weeks in GATE-PREG-01: show the safe side-sleeping tip without asking [S007]. Age: no age difference found [S007] |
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
| Applies to | everyone, with these versions. **Heart failure** in the profile: never suggest drinking more; the result says "follow your doctor's advice on how much to drink", because some people with heart failure have a doctor-set daily amount [S011]. **Chronic kidney disease** in the profile: same "follow your doctor's advice" wording; no kidney-specific fluid source was opened, so this needs a doctor's check [S011 note]. **Kidney stones** in the profile: the NHS advises 2.5–3 litres of water a day to prevent new stones [S012]. Everyone may need more in hot weather, during long physical activity, in pregnancy or breastfeeding, and when ill [S009]. Age: same guide for all adults; older adults are more at risk of dehydration [S010]. **Pregnancy (profile or GATE-PREG-01):** may need more [S009]; no separate amount given. **Pregnancy unknown** for a woman: same general hydration guide, noting "if you are pregnant or breastfeeding, you may need more fluids" [S009] |
| Follow-up | — |
| Organ links | Kidney: helps, for people who have had kidney stones (fewer new stones; moderate) [S012]. For other people no source links the daily amount to an organ; the result speaks of dehydration only [S010] |
| What it can lead to | Guide for total drinks: 6–8 cups or glasses a day, counting water, lower-fat milk and lower-sugar drinks, including unsweetened tea and coffee [S009]; total = plain water (this question) plus ACT-DRINK-02 rows 3 and 4 only (sweet drinks in ACT-DRINK-02 do not count as progress towards the 6–8 guide [S009]). EFSA gives 2.0 litres a day for women and 2.5 litres for men as adequate [S019] (the press release does not say whether water from food is included). Drinking too little can lead to dehydration: thirst, dark yellow strong-smelling pee, peeing less often, dizziness, tiredness, dry mouth [S010]. Pee that is light yellow or clear usually means enough water [S085] |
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
| Options | rows in the table below. The app derives three values: **sweet drinks** = rows 1, 2, 5, 6, 7, 8 (shown only as their own count, never as progress towards the fluid guide [S009, S014]); **total drinks** for the 6–8 guide = ACT-DRINK-01 (plain water) + rows 3 and 4 only (unsweetened tea and coffee [S009]); **caffeine estimate** in mg from the per-cup amounts in the table [S018] |
| Applies to | everyone. **Caffeine and pregnancy:** pregnant (profile or GATE-PREG-01): limit 200 mg a day [S018, S009]; trying to become pregnant or breastfeeding: no figure found, the result says to ask a health worker [S017]. Pregnancy unknown for a woman (no profile answer and no GATE answer): the result does not assume she is not pregnant; it adds "if you are pregnant, keep caffeine to 200 mg a day or less" [S018]. **Caffeine and age:** no age difference found for adults [S017, S018]; sensitivity varies between people, and some conditions and medicines make people more sensitive [S017]. **Sugar:** no age or pregnancy difference found in S013, S014. Heart failure or kidney disease in the profile: the fluid caution of ACT-DRINK-01 applies to the total [S011] |
| Follow-up | — |
| Organ links | Sweet drinks: Pancreas: harms (type 2 diabetes; moderate) [S014, S015]. Heart: harms (heart disease; moderate) [S014]. Liver: harms indirectly, through weight gain and type 2 diabetes, both risk factors for fatty liver (weak) [S014, S031]. Mouth & Teeth: harms (tooth decay and worn enamel; moderate) [S016]. Eyes: harms indirectly through diabetes and retinal blood-vessel strain (weak). Caffeine above 400 mg a day: Heart: can cause a fast heartbeat (short-term effect; weak) [S017]. Stomach: can cause upset stomach or nausea (short-term effect; weak) [S017]. Brain: can cause sleep problems, anxiety, jitters or headache (short-term effect; weak) [S017]. Caffeine above 200 mg a day in pregnancy: Uterus: harms (miscarriage, stillbirth, low birth weight; moderate) [S018, S009] |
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
| 3 | Plain tea or green tea with no sugar (tea-shop green tea) | သကြား မပါတဲ့ ရေနွေးကြမ်း ဒါမှမဟုတ် လက်ဖက်ရည်ကြမ်း | not sweet (counts in 6–8 fluid guide [S009]); caffeine about 75 mg a cup (black or green tea) [S018] | small teapot and a plain cup |
| 4 | Coffee with no sugar | သကြား မပါတဲ့ ကော်ဖီ | not sweet (counts in 6–8 fluid guide [S009]); caffeine about 100 mg a cup (instant), shop coffee can have more [S018] | cup of black coffee |
| 5 | Cola or other fizzy soft drink with sugar (1 can or 330 ml bottle) | သကြား ပါတဲ့ ကိုလာ ဒါမှမဟုတ် တခြား ဆိုဒါ အချိုရည် (တစ်ဘူး ဒါမှမဟုတ် ၃၃၀ မီလီလီတာ တစ်ပုလင်း) | sweet drink [S014]; caffeine about 40 mg per can-sized cola serving (estimate) [S018]; non-cola sodas may have less or none | one can and one bottle (large bottle shown as 2 cans) |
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
| English | Today, how many portions of fruit and how many portions of vegetables did you eat? One portion is, for example, 1 banana or orange, 1 slice of papaya, a 5 cm slice of melon, 3 heaped big spoons of cooked vegetables, or 1 tomato. |
| Burmese | ဒီနေ့ သစ်သီး ဘယ်နှပုံ၊ ဟင်းသီးဟင်းရွက် ဘယ်နှပုံ စားခဲ့ပါသလဲ။ တစ်ပုံဆိုတာ ဥပမာ — ငှက်ပျောသီး ဒါမှမဟုတ် လိမ္မော်သီး တစ်လုံး၊ သင်္ဘောသီး တစ်ချပ်၊ ဖရဲသီး ဒါမှမဟုတ် သခွားမွှေး ၅ စင်တီမီတာ တစ်စိတ်၊ ချက်ထားတဲ့ ဟင်းသီးဟင်းရွက် ဇွန်းကြီးနဲ့ ပုံပုံ ၃ ဇွန်း၊ ခရမ်းချဉ်သီး တစ်လုံး။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily |
| Answer type | number with unit: two +/− steppers (fruit, vegetables), plus an "I don't know" button |
| Range and unit | fruit 0–10 portions, vegetables 0–10 portions, step 1. One portion = 80 g [S025] |
| Options | portion pictures, from the NHS household examples [S026]: **fruit:** 1 medium fruit such as a banana or orange; 2 or more small fruits; 1 slice of papaya, or a 5 cm slice of melon; **vegetables:** 3 heaped big spoons of cooked vegetables; 2 heaped big spoons of cooked leafy greens such as spinach; 1 medium tomato; a 5 cm piece of cucumber. Potatoes do not count [S025]. Fruit juice is asked in ACT-DRINK-02 and counts at most once a day [S025] |
| Applies to | everyone. No age or pregnancy difference found (WHO's 400 g applies to everyone older than 10) [S013] |
| Follow-up | — |
| Organ links | Heart: helps (cardiovascular disease; moderate) [S024]. Blood Vessels: helps (cardiovascular disease; moderate) [S024]. Intestine: helps, through fibre (bowel cancer, constipation; moderate) [S035]. Pancreas: helps (type 2 diabetes; weak: fibre [S035], and more than 3 vegetable servings a day went with lower odds of diabetes in one Yangon case-control study [S034]) |
| What it can lead to | WHO advises at least 400 g of fruit and vegetables a day [S013, S024]; at 80 g a portion [S025] that is 5 portions. Eating little fruit and vegetables raises the risk of noncommunicable diseases; eating more may lower the risk of cardiovascular disease and some cancers [S024]. Plenty of fibre goes with a lower risk of heart disease, stroke, type 2 diabetes and bowel cancer, and helps prevent constipation [S035]. In Myanmar (2014 STEPS survey, adults aged 25–64), adults ate on average 0.7 portions of fruit and 2.1 of vegetables a day, and 86.6% ate fewer than 5 portions [S154]; low intake was even more common in rural Yangon Region [S172] |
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
| What it can lead to | In a 21-country study, eating 3 cups (about 450 g) or more of cooked white rice a day, compared with less than 1 cup, went with a higher risk of type 2 diabetes; the link was strongest in South Asia and also seen in the group of regions that included South-East Asia [S028]. Across all the studies (Asian and Western), each extra daily serving of white rice went with about 11% higher risk; in Asian (Chinese and Japanese) studies, people who ate the most white rice had about 55% higher risk than those who ate the least [S027]. WHO advises getting carbohydrates mainly from whole grains, vegetables, fruits and pulses [S013] |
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
| What it can lead to | Eating more fried food went with more heart disease and heart failure, rising with the amount; the studies varied a lot [S029]. A diet high in fat and low in fibre raises the risk of gallstones [S030]. WHO advises no more than 10% of energy from saturated fat and avoiding industrial trans fat [S013]. In a Myanmar focus-group study, participants said palm oil is everywhere in the food supply and named Burmese fried snacks among the snacks they like [S037] |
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
| Applies to | everyone. High blood pressure or chronic kidney disease in the profile: same question, the result gives salt more weight. Salt substitutes: the result must not suggest potassium salt substitutes to people with kidney disease or on regular medicines without a doctor's advice (the WHO page gives no such warning; needs a doctor's check) [S020 note]. When regular medicines are not known (GATE-MED-01 "I don't know" or "Prefer not to answer"), use the safe wording: "if you have kidney disease or take regular medicines, check with your doctor before using potassium salt substitutes" [S020 note]. No age or pregnancy difference found |
| Follow-up | — |
| Organ links | Blood Vessels: harms (raised blood pressure; strong) [S020, S013]. Heart: harms (cardiovascular disease; strong) [S020, S013]. Kidney: harms (kidney disease; moderate) [S020]. Stomach: harms (stomach cancer; moderate) [S020]. Bone: harms (osteoporosis; moderate) [S020]. Pancreas: harms (type 2 diabetes; weak, one case-control study in Yangon) [S034]. Eyes: harms indirectly through raised blood pressure straining tiny retinal blood vessels (weak). Strengths are for salt itself; how well this question measures salt is not known (see Confidence) |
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
| Applies to | everyone, with these versions. **18–64 years:** 150–300 minutes of moderate activity, or 75–150 minutes of vigorous activity, or a mix, every week [S038]; spread over 4 to 5 days or every day [S040]. **65 and over:** if you are already active, aim for the same weekly amount [S038, S041], plus balance and strength (ACT-MOVE-02); be active every day, and light activity counts [S041]. **Inactive for some time or health condition (profile or recent check-ins):** if the profile lists a long-term condition (heart failure, heart disease, stroke, high blood pressure, diabetes, kidney disease, asthma/lung disease, joint problems, pregnancy complications; list on Doctor checklist) or recent check-ins show little or no activity, any result suggesting more or harder activity adds: "If you have not exercised for some time, or have a health condition or concern, talk to a doctor or health worker first, and build up slowly" [S040, S041]. **Pregnant (profile or GATE-PREG-01):** without a medical reason not to, at least 150 minutes of moderate activity a week; avoid activity in great heat, especially when humid; drink water before, during and after; avoid contact sports and activities with a high risk of falling; after the first 3 months avoid activities done lying on the back [S038]. What counts as a medical reason not to exercise is not listed in the opened source, so the pregnancy result says "if your health worker has not told you to avoid exercise" (needs a doctor's check). **Pregnancy unknown** for a woman: adds "If you might be pregnant, talk to a health worker before starting harder exercise, avoid overheating, high fall-risk activities, and lying on the back to exercise after the first 3 months" [S038] (bank's own). After giving birth the same WHO advice applies [S038], but the profile does not record a recent birth (see Open questions). **Exercise limits "some" or "needs help walking" (profile):** WHO says people with long-term conditions or disability should aim for the same amounts where possible and as able, and that any amount of activity brings benefits at every age and ability [S038]; the result never pushes the 150-minute target on them and counts light activity, which is moving rather than sitting or lying down [S041] |
| Follow-up | If 10 minutes or more: "Was some of it hard, so that you could only say a few words before you had to stop for breath?" / "အဲဒီထဲမှာ စကား နည်းနည်းပြောပြီးတာနဲ့ အသက်ရှူဖို့ ရပ်ရလောက်အောင် ပင်ပန်းတဲ့ လှုပ်ရှားမှု ပါခဲ့ပါသလား။" Options: Yes (ပါခဲ့ပါတယ်) — picture: person running up stairs; No (မပါခဲ့ပါ) — picture: person walking briskly; I don't know (မသိပါ). Meaning of "Yes": vigorous activity, where 75 minutes count like 150 minutes of moderate activity [S038, S040]; GPAQ gives vigorous time double weight [S044]. Not asked in the "needs help walking" version |
| Organ links | Heart: helps (death from heart and blood-vessel disease; strong) [S038]. Blood Vessels: helps (high blood pressure; strong) [S038]. Pancreas: helps (type 2 diabetes; strong) [S038]. Brain: helps (fewer anxiety and depression symptoms, thinking, sleep; strong) [S038]. Breasts: helps (lower breast cancer risk; strong). Bone: helps in adults 65 and over (falls and loss of bone health; strong) [S038] |
| What it can lead to | Being active lowers the risk of early death, death from heart and blood-vessel disease, high blood pressure, type 2 diabetes and some cancers, and reduces anxiety and depression symptoms [S038]. People who are not active enough have a 20–30% higher risk of death than people who are [S039]. Exercising even once or twice a week can lower the risk of heart disease and stroke [S040]. Any amount of activity helps, at every age [S038]. In Myanmar, 15.7% of adults aged 25–64 were not active enough (women 18.8%, men 12.5%), and 74.5% did no vigorous activity [S154] |
| Warning rule | — (no opened source gives a "stop and get help" list for adults who are not pregnant; chest pain belongs to the signs set) |
| Replaces | 194 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S038, S039, S040, S041, S042, S044, S154 |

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
| Applies to | everyone, with these versions. **18–64 years:** muscle-strengthening activity on 2 or more days a week [S038, S040]. **65 and over:** if you are already active [S041], varied activity that works balance and strength on 3 or more days a week, to keep the body able and prevent falls [S038]; the NHS says at least 2 days [S041]; the bank uses WHO's 3 days. **Inactive for some time or health condition (profile or recent check-ins):** same NHS caution as ACT-MOVE-01 ("talk to a doctor or health worker first, and build up slowly" [S040, S041]). **Pregnant (profile or GATE-PREG-01):** a mix of aerobic and muscle-strengthening activities [S038], with no number of days given; the pregnancy safety points of ACT-MOVE-01 apply (no lying on the back after the first 3 months, no high fall-risk activities) [S038]. **Pregnancy unknown** for a woman: same pregnancy-safe reminder (avoid high fall-risk activities and lying on the back after the first 3 months [S038]) (bank's own). **Exercise limits "some" or "needs help walking" (profile):** as able [S038]; for people who have fallen or fear falling, strength and balance exercises help them feel stronger and steadier [S041]; which exercises are safe for them is not in the opened sources (needs a doctor's check) |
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
| Applies to | everyone. WHO advises every age group, including adults 65 and over and pregnant and postpartum women, to limit sitting time and to replace it with activity of any intensity [S038, S039]; no different number of hours was found for any age or for pregnancy (or when pregnancy is unknown) [S038]. **Needs help walking (profile):** sitting time will often be high; the result only suggests breaking up long periods of sitting with some movement when able [S038, S041] and gives no risk message. The profile's kind of work ("mostly sitting") is used only as background, not re-asked |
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
| 2 | 4 hours to under 6 hours | ၄ နာရီကနေ ၆ နာရီအောက် | below the 6–8 hour level where the risk of death was seen to rise; type 2 diabetes risk rises a little with every extra hour [S043] | person on a chair, clock showing a short span |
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
| Burmese | လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း အောက်ပါ တစ်မျိုးချင်းစီကို ဘယ်နှလိပ် (ဒါမှမဟုတ် ဆေးတံ ဘယ်နှကြိမ်) သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။ (needs a native speaker's check) |
| Time window | last 24 hours |
| Suggested cadence | daily or weekly |
| Answer type | number with unit: one +/− stepper per row in the table below, plus an "I don't know" button for the whole question |
| Range and unit | rows 1–2: 0–60 sticks, step 1; row 3 (cigar): 0–60 cigars, step 1; row 4 (pipe): 0–60 sessions (times smoked), step 1 |
| Options | rows in the table below. The count wording follows the Myanmar DHS 2015–16 questions ("In the last 24 h, how many cigarettes did you smoke?") [S046]. Cheroots have their own row because in Myanmar only 28.1% of daily smokers smoke factory-made cigarettes [S154] and most smokers use cigarettes and/or cheroots [S046] (note: S046 reports smokeless tobacco under 5% and does not count tobacco chewed in betel quid; STEPS 2014 found 43.2% used smokeless tobacco [S154] — captured in ACT-BETEL-01, while chewing tobacco/snuff without betel is in OQ50). Burmese cigar/cheroot wording (`ဆေးပြင်းလိပ်` vs `စီးကား`) is flagged for native-speaker alignment with GATE-TOB-01 (so cigars are not double-counted in row 2) |
| Applies to | profile smoking = "now". Profile smoking not answered or "not sure": ask GATE-TOB-01 first. "Never" or "used to": not asked (note OQ06: "used to" is re-confirmed occasionally; cadence left to later design). **Overlap with profile:** the profile holds the usual cigarettes per day; this asks the actual count in the last 24 hours, to show change (stepper can start at the profile's value). **Age:** no age difference in the question; quitting helps at any age, however long or much a person has smoked [S052]; nicotine is especially harmful for young adults, whose brains are still developing [S049]. **Pregnant (profile or GATE-PREG-01):** smoking in pregnancy raises the risk of bleeding, placenta problems, stillbirth, slow growth of the baby and early birth [S058]; among pregnant women from Myanmar on the Thai-Myanmar border, cheroot smoking raised the risk of miscarriage, more with more smoking [S060]; quitting at any time in pregnancy helps mother and baby [S052]. **Pregnancy unknown** for a woman: adds "if you are pregnant, any smoking harms the baby and quitting at any time helps" [S052, S058]. **Diabetes (profile):** smoking makes diabetes harder to manage and raises the risk of its complications [S053]. **TB now or in the past (profile):** smoking harms TB at every stage, including treatment [S054] |
| Follow-up | — |
| Organ links | Lungs: harms (lung disease, lung cancer; strong) [S049, S052]; TB: smokers are almost twice as likely to get active TB and to die from it (strong) [S054]. Heart: harms (heart disease; strong) [S049]. Brain: harms (stroke; strong) [S049]. Blood Vessels: harms (stroke; strong) [S049]; cheroot and cigarette smokers in Myanmar both showed early narrowing of the leg arteries (weak, one small study) [S055]. Pancreas: harms (type 2 diabetes, 30–40% more likely; strong) [S053]. Mouth & Teeth: harms (gum disease, tooth loss, mouth cancer; strong). Eyes: harms (cataracts and retinal damage; strong). Breasts: harms modestly (weak). Stomach, Liver, Kidney, Bladder, Intestine, Uterus: harms (cancers of the stomach, liver, pancreas, kidney, bladder, bowel and cervix are among the 12 cancers whose risk falls after quitting; strong) [S052]. Uterus, in pregnancy: harms (stillbirth, early birth, slow growth, miscarriage; strong) [S058, S060] |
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
| 3 | Cigars | စီးကား (ဆေးပြင်းလိပ်ကြီး) | tobacco smoking [S046, S049] | a cigar |
| 4 | Pipe (times smoked) | ဆေးတံ (သောက်တဲ့ အကြိမ်) | tobacco smoking [S046, S049] | a pipe |

### ACT-TOB-02 — Vaping (optional)
| Field | Value |
|---|---|
| Area | Tobacco and nicotine |
| Purpose | actions |
| English | This question is optional. In the past 7 days, on how many days did you use an e-cigarette or vape? |
| Burmese | ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အီလက်ထရောနစ် ဆေးလိပ် (ဗေ့ပ်) ကို ဘယ်နှရက် သုံးခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | monthly |
| Answer type | single choice; can be skipped |
| Range and unit | — |
| Options | see table below. The bands are the bank's own; no source gives a number of days. Using, possessing or selling vapes has been banned in Myanmar since 18 February 2026 [S051]: owner decision OQ03 keeps this optional and non-shaming with "Prefer not to answer", and says nothing about the law. Until private, encrypted storage and non-sharing UI are verified in production, the prompt states "This question is optional." rather than promising "stays private" (a second wording adding privacy assurance may be enabled once private storage is built) |
| Applies to | everyone (the profile has no vape item), optional. **Age:** nicotine is especially harmful for young adults, whose brains are still developing [S049]. **Pregnant (profile or GATE-PREG-01):** nicotine can harm the baby's development [S050]. **Pregnancy unknown** for a woman: adds "if you are pregnant, avoid nicotine and vapes — nicotine can harm the baby's development" [S050] |
| Follow-up | — |
| Organ links | Lungs: harms (lung disorders, possible lung injury; weak, long-term effects not fully known) [S050]. Heart: harms (heart disorders; weak, long-term effects not fully known) [S050]. Mouth & Teeth: harms (gum and mouth irritation, dry mouth; weak). Uterus, in pregnancy: harms (baby's development; moderate) [S050] |
| What it can lead to | The vapour cloud breathed in from a vape contains nicotine and other toxic substances that harm users and people nearby; some of them cause cancer and some raise the risk of heart and lung disorders; the long-term effects are not fully known [S050]. WHO says e-cigarettes are harmful and not safe, and nicotine is highly addictive [S049, S050]. The result gives health information only, never mentions the law or punishment, and shows no message for "prefer not to answer" |
| Warning rule | — |
| Replaces | 186, 187 (nicotine part) |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S049, S050, S051 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မသုံးခဲ့ပါ | no exposure | plain hand, no device |
| 2 | 1–2 days | ၁ ရက်ကနေ ၂ ရက် | some vape use (usually with nicotine) [S050] | small calendar with 2 days marked |
| 3 | 3–6 days | ၃ ရက်ကနေ ၆ ရက် | frequent vape use (usually with nicotine) [S050] | small calendar with 5 days marked |
| 4 | Every day | နေ့တိုင်း | daily vape use (usually with nicotine) [S050] | small calendar with all 7 days marked |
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
| Applies to | everyone; it matters most for people who do not smoke, because this is a risk that is not their own doing. **Pregnant (profile or GATE-PREG-01):** other people's smoke in pregnancy causes lower birth weight and may cause early birth [S058]. **Pregnancy unknown** for a woman: adds "if you are pregnant, avoid other people's smoke — it can cause lower birth weight and early birth" [S058]. **Age:** no age difference found [S049] |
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
| Applies to | profile betel quid = "now". Profile betel not answered or "not sure": ask GATE-BETEL-01 first. "Never" or "used to": not asked (note OQ06: "used to" is re-confirmed occasionally). **Overlap with profile:** the profile holds the usual quids per day; this asks the actual count in the last 24 hours, to show change (stepper can start at the profile's value). **Age:** no age difference found [S046, S048]. **Pregnant (profile or GATE-PREG-01): needs a doctor's check.** The evidence conflicts: a review of 8 Asia-Pacific studies linked betel nut use in pregnancy with low birth weight [S059], while a large study of pregnant women from Myanmar on the Thai-Myanmar border found no harm from areca nut alone but clear harm from cheroot smoking [S060]. Until a doctor decides, the pregnancy result says only "talk to your health worker about betel chewing", with no claim about the baby; the mouth-cancer risk applies whether pregnant or not [S048], and tobacco in the quid is tobacco use, which is harmful in every form [S049]. **Pregnancy unknown** for a woman: uses the same safe phrasing: "if you are pregnant, talk to your health worker about betel chewing" [S059, S060] |
| Follow-up | If 1 or more: "Did your quids have tobacco in them?" (table below) |
| Organ links | Mouth & Teeth: harms (oral cancer, oral submucous fibrosis, gum disease; strong) [S056]. Pancreas: harms (diabetes; weak, observational, chewers 1.47 times as likely) [S056]. Heart: harms (heart and blood-vessel disease; weak, observational) [S056]. Blood Vessels: harms (heart and blood-vessel disease; weak, observational; no blood-pressure link is claimed, because that result was not statistically clear) [S056]. With tobacco in the quid: tobacco harms nearly every organ [S049]. |
| What it can lead to | WHO's cancer agency found that betel quid with tobacco causes cancer of the mouth, throat and food pipe, and that betel quid **without** tobacco also causes mouth cancer; areca nut itself causes cancer and causes oral submucous fibrosis, a pre-cancer condition of the mouth that can turn into cancer [S048]. In a Yangon township, early pre-cancer changes in the mouth were found in 8.5% of chewers and 0.4% of non-chewers [S047]. Chewers also had more obesity, diabetes, heart disease and early death in Asian studies [S056]. In Myanmar, 58.9% of men and 18.2% of women chewed betel quid [S046], and in one Yangon township 85% of chewers added tobacco [S047]. Mouth warning signs are asked in the signs set |
| Warning rule | — (mouth warning signs belong to the signs set) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S046, S047, S048, S049, S056, S059, S060 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None of them had tobacco | ဘယ်ကွမ်းယာမှာမှ ဆေးရွက်ကြီး (ဆေး) မထည့်ခဲ့ပါ | no tobacco, but betel quid and areca nut still cause mouth cancer [S048] | betel leaf with areca nut and lime only |
| 2 | Some had tobacco | တချို့ ကွမ်းယာမှာ ဆေးရွက်ကြီး (ဆေး) ထည့်ခဲ့ပါတယ် | tobacco use [S049] plus betel risks [S048] | two quids, one with tobacco leaf showing |
| 3 | All had tobacco | ကွမ်းယာ အားလုံးမှာ ဆေးရွက်ကြီး (ဆေး) ထည့်ခဲ့ပါတယ် | tobacco use [S049] plus betel risks [S048] | quid with tobacco leaf showing |
| 4 | I don't know | မသိပါ | no information | question mark over a betel quid |

## Alcohol

Alcohol status (never / used to / now, with days per week) is already in the health profile. These questions ask about the past 7 days only, and only when the profile says "now". When the profile does not know, GATE-ALC-01 is asked first. The wording is the bank's own: per owner decision OQ01 (commercial use possible), the validated AUDIT-C items are not copied, because WHO's AUDIT manual may not be used "in conjunction with commercial purposes" without permission [S063]. Results never blame; WHO's message is that less is safer [S062].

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
| Applies to | profile alcohol = "now". Profile alcohol not answered or "not sure": ask GATE-ALC-01 first. "Never" or "used to": not asked (note OQ06: "used to" is re-confirmed occasionally). **Overlap with profile:** the profile holds usual drinking days per week; this asks actual drinking days in the past 7 days, to show change (stepper can start at the profile's value). **Pregnant (profile or GATE-PREG-01):** there is no known safe amount, safe time or safe type of alcohol in pregnancy or when trying to become pregnant [S070]; WHO advises not drinking when pregnant or planning a pregnancy [S063]. Any drinking day gives a calm "talk to your health worker; it is never too late to stop" [S070]. A woman whose pregnancy status is unknown (no profile answer and no GATE answer) is never assumed not pregnant: her result adds "if you are pregnant or trying to become pregnant, there is no known safe amount of alcohol" [S070]. Breastfeeding: no source opened (see Open questions). **65 and over:** the same amount gives a higher blood alcohol level than in younger people, and older adults are more sensitive to its effects on balance and attention, so they can have problems at lower amounts and are at higher risk of falls and injuries [S069]; no separate number of drinks for older adults was found [S069]. **18–24 years:** no separate advice found; WHO says the risk depends on amount, frequency, health, age and sex [S061]. **Medicines (profile):** aspirin with alcohol raises the risk of stomach or bowel bleeding [S069]; while taking blood thinners (anticoagulants such as warfarin), do not drink large amounts of alcohol because it can affect how the medicine works and raises bleeding risk [S190] (note: the profile groups blood thinners/aspirin in one field, so both cautions are shown together); painkillers containing paracetamol can damage the liver in people who drink regularly [S069]; alcohol changes how some blood-pressure medicines work [S069]; sleep and mental-health medicines add to its sleepiness [S069]. **Long-term conditions (profile):** WHO advises not drinking when a medical condition makes it unsafe [S063]; which conditions is not listed in the opened sources (needs a doctor's check) |
| Follow-up | If 1 or more: ACT-ALC-02 |
| Organ links | Liver: harms (liver disease, fatty liver, cirrhosis, liver cancer; strong) [S061, S071, S066]. Heart: harms (heart disease; long-term heavy drinking weakens the heart muscle and can cause an irregular heartbeat; strong) [S061, S071]. Blood Vessels: harms (high blood pressure; moderate) [S071]. Brain: harms (stroke, depression, anxiety; strong) [S061, S071]; in older adults, faster decline in memory and thinking (moderate) [S069]. Mouth & Teeth: harms (mouth and throat cancer; strong). Breasts: harms (breast cancer; strong). Pancreas: harms (pancreatitis, which raises the risk of diabetes and pancreatic cancer; moderate) [S071]. Stomach: harms (bleeding from the gut lining, acid reflux; moderate) [S071]. Intestine: harms (bowel cancer; strong) [S061, S062]. Lungs: harms (TB, pneumonia; moderate) [S061, S071]. Uterus, in pregnancy: harms (miscarriage, stillbirth, early birth, lifelong disabilities in the child; strong) [S061, S070] |
| What it can lead to | No kind of drinking is free of risk; even small amounts carry some risk, and the less a person drinks, the safer it is [S061, S062]. The type of drink does not matter: any drink with alcohol, whatever its price or quality, raises the risk of cancer [S062]. Drinking raises the risk of liver disease, heart disease, several cancers (breast, liver, head and neck, food pipe, bowel), depression and anxiety, and affects TB [S061]. In Myanmar, alcohol caused an estimated 57.7% of deaths from liver cirrhosis in men and 31.2% in women [S066]. Among adults aged 25–64, 38.1% of men and 1.5% of women had drunk in the past 30 days [S154] |
| Warning rule | — |
| Replaces | 186, 187 (alcohol part, with ACT-ALC-02) |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S061, S062, S063, S066, S067, S069, S070, S071, S154, S190 |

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
| Options | rows in the table below, each with a household picture. The app adds rows 1, 3 and 4 as **about 13 g of pure alcohol each** (`330 ml` 5% beer, `40 ml` 40% spirits, `140 ml` 12% wine [S063]; the CDC gives the same three drink equivalents [S068]). Row 2 (`large beer bottle`) counts as **at least 13 g** (a lower bound). Rows 5 and 6 are counted but not converted: no opened source gives the alcohol strength of Myanmar palm toddy or home-made liquor, or the size of local glasses and large beer bottles [S067, S068 note] (see Open questions). **Heavy drinking on one occasion:** **60 g or more of pure alcohol** on one occasion [S066], which is **5 or more** of rows 1, 3 or 4 (`5 × 13 g ≈ 65 g`, adjusted per WHO AUDIT guidance from 6 × 10 g = 60 g [S063, S066]). Note: if row 2 (`large bottle`), row 5 (`palm toddy`) or row 6 (`home-made liquor`) is non-zero alongside `< 5` counted drinks, total alcohol can still reach 60 g — the result must **never** say "not heavy drinking" when rows 2, 5 or 6 are used. Myanmar's STEPS 2014 survey figure ("6 or more drinks" [S154]) is cited only for survey comparison (the fact sheet does not define drink size). No amount is shown as "safe" [S062] |
| Applies to | asked only after ACT-ALC-01 is 1 or more. **Pregnant (profile or GATE-PREG-01):** any amount: no known safe amount [S070]; the result is the calm pregnancy message of ACT-ALC-01. **65 and over:** problems can start at lower amounts than in younger adults [S069]; no separate number found, so the same heavy-drinking measure is used and the result adds the falls and medicine advice of ACT-ALC-01 [S069]. **18–64:** no age difference found [S061]. Same pregnancy-unknown wording as ACT-ALC-01 [S070] |
| Follow-up | — |
| Organ links | the same as ACT-ALC-01, rising with the amount [S062]. Most harm from alcohol comes from heavy drinking on one occasion or heavy drinking over time [S061] |
| What it can lead to | The more a person drinks, the more harmful it is [S062]; most harm comes from heavy episodic (at least 60 g of pure alcohol on an occasion [S066]) or heavy continuous drinking [S061]. In Myanmar, 20.3% of men aged 25–64 reported 6 or more drinks (survey's own count) on one occasion in the past 30 days (women 0.3%) [S154]. In one Kayin State township, over 30% of recent drinkers had more than 30 standard drinks in two weeks [S067] |
| Warning rule | — |
| Replaces | 187 (alcohol amount, with ACT-ALC-01) |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S061, S062, S063, S066, S067, S068, S069, S070, S154 |

| # | English | Burmese | Counts as | Picture |
|---|---|---|---|---|
| 1 | Beer: can or small bottle (about 330 ml) | ဘီယာ — တစ်ဘူး ဒါမှမဟုတ် ပုလင်းသေး တစ်ပုလင်း (၃၃၀ မီလီလီတာခန့်) | about 13 g pure alcohol (1 WHO/S063 beer serving) [S063, S068] | one beer can and one small beer bottle |
| 2 | Beer: large bottle | ဘီယာ — ပုလင်းကြီး တစ်ပုလင်း | at least 13 g alcohol; never classed "not heavy"; exact amount needs bottle size (open question) | one large beer bottle |
| 3 | Whisky, rum or other factory spirits: 1 small shot glass (about 40 ml) | ဝီစကီ၊ ရမ် ဒါမှမဟုတ် တခြား စက်ရုံထွက် အရက်ပြင်း — ခွက်ကလေး တစ်ခွက် (၄၀ မီလီလီတာခန့်) | about 13 g pure alcohol (1 S063 spirits serving) [S063, S068] | small shot glass next to a spirits bottle |
| 4 | Wine: 1 glass (about 140 ml) | ဝိုင် — တစ်ခွက် (၁၄၀ မီလီလီတာခန့်) | about 13 g pure alcohol (1 S063 wine serving) [S063, S068] | one wine glass, partly filled |
| 5 | Palm toddy (htan yay): 1 glass | ထန်းရည် — တစ်ခွက် | counted, not converted: strength not measured in the opened sources [S067] | glass of cloudy palm toddy next to a toddy pot |
| 6 | Home-made liquor: 1 small glass | အိမ်ချက်အရက် (တောအရက်) — ခွက်ကလေး တစ်ခွက် | counted, not converted: strength unknown [S067] | small glass next to a plain unlabelled bottle |

## Medicines and painkillers

The health profile already records which groups of regular medicines a person takes. ACT-MED-01 does not ask that again: it is asked only when the profile lists at least one regular medicine (excluding vitamins, traditional/herbal, and painkillers alone), and when the medicines step is unanswered GATE-MED-01 comes first. The painkiller questions are asked of everyone, because the profile records only painkillers taken "most days". Results never tell anyone to start, stop or change a prescribed medicine; they suggest talking to the doctor, health worker or pharmacist.

### ACT-MED-01 — Regular medicines taken as directed
| Field | Value |
|---|---|
| Area | Medicines |
| Purpose | actions, trend |
| English | In the past 7 days, did you take your regular medicines as your doctor or health worker told you? Count tablets, injections such as insulin, and inhalers. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ပုံမှန် သုံးရတဲ့ ဆေးတွေကို ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်း ပြောထားတဲ့အတိုင်း သုံးခဲ့ပါသလား။ ဆေးပြား၊ အင်ဆူလင်လို ထိုးဆေး၊ ရှူဆေး အားလုံး ထည့်တွက်ပါ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly |
| Answer type | single choice, then follow-ups |
| Range and unit | — |
| Options | see table below. The bands are the bank's own; no opened source gives a number of missed days that matters [S073, S074] |
| Applies to | profile lists at least one regular medicine group other than "none", "vitamins" and "traditional or herbal" ("painkillers most days" is covered by ACT-PAIN-01 and -02). Medicines step not answered: GATE-MED-01 first. **TB medicines or "TB now" (profile):** TB medicines must be taken every day for 4–6 months to work [S072]. **Blood-pressure medicines (profile):** not taking them as prescribed is a leading reason for poorly controlled blood pressure [S073]. **Age:** no different advice by age found; in a US study of people 65 and over taking blood-pressure medicines, about 1 in 4 did not have enough medicine on hand [S073]. **Pregnant (profile or GATE-PREG-01):** no pregnancy-specific source on prescribed medicines was opened; the result never suggests stopping or changing a medicine and asks her to talk to her health worker (needs a doctor's check). **Pregnancy unknown** for a woman: uses the same safe wording ("if you are pregnant, never stop or change prescribed medicine on your own — talk to your doctor or health worker" [S072, S074]). **Depression or anxiety (profile), or a MOOD score of 3 or more:** anxiety and depression make missing medicines more likely [S094]; the result stays especially gentle |
| Follow-up | (a) If option 2, 3 or 4: "Which medicines did you miss? Tick all that apply." / "ဘယ်ဆေးတွေ လွတ်သွားခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။" The list shows only the medicine groups the profile records, plus "I don't know" (မသိပါ). Needed because the organ links differ by medicine [S072, S073]. (b) If option 4: "Did a doctor or health worker tell you to stop?" / "ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်းက ရပ်ခိုင်းခဲ့တာလား။" Options: Yes (ဟုတ်ကဲ့၊ ရပ်ခိုင်းခဲ့ပါတယ်) — picture: doctor talking with a patient; No (မရပ်ခိုင်းပါ) — picture: pill box with a closed lid; I don't remember (မမှတ်မိပါ). Needed because stopping without medical advice is the case the source calls dangerous [S072] |
| Organ links | Depend on the medicine missed (follow-up a). Blood-pressure medicines: Heart and Blood Vessels: missing them harms (poor blood-pressure control; people who take them as prescribed have up to 38% fewer heart and blood-vessel events; moderate) [S073, S074]. TB medicines: Lungs: missing or stopping them harms (the treatment may not work; drug-resistant TB; strong) [S072]. Other medicines: no organ link in the opened sources; the result speaks of the general effect only [S074] |
| What it can lead to | Not taking long-term medicines as directed is common in every disease: in richer countries only about half of people with long-term diseases take them as directed, and fewer in poorer countries [S074]. It is the main reason people do not get the full benefit of their medicines; it causes complications and raises the chance of drug resistance [S074]. In Sudan, 18% of people who did not take their blood-pressure medicines reached good blood-pressure control, against 96% of those who did [S074]. For TB, stopping the medicines early or without medical advice is dangerous because the TB germs can become resistant [S072] |
| Warning rule | Option 4 with follow-up (b) "No" or "I don't remember": see a doctor soon: talk to the doctor or health worker who gave the medicine [S072, S074]. For TB medicines the source calls stopping without medical advice dangerous [S072]; for other medicines the level is the bank's own (needs a doctor's check) |
| Replaces | — |
| Overlaps tracker | 87 |
| Confidence | reasonable |
| Sources | S072, S073, S074, S094 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes, every day as I was told | ဟုတ်ကဲ့၊ ပြောထားတဲ့အတိုင်း နေ့တိုင်း သုံးခဲ့ပါတယ် | taken as directed [S074] | calendar with all 7 days ticked next to a pill box |
| 2 | I missed 1 or 2 days | ၁ ရက် ဒါမှမဟုတ် ၂ ရက် လွတ်သွားခဲ့ပါတယ် | some doses missed [S074] | calendar with 1–2 empty days |
| 3 | I missed 3 days or more | ၃ ရက် ဒါမှမဟုတ် အဲဒီထက် ပိုပြီး လွတ်သွားခဲ့ပါတယ် | many doses missed [S073, S074] | calendar with many empty days |
| 4 | I have stopped one or more of them | ဆေးတစ်မျိုး ဒါမှမဟုတ် တစ်မျိုးထက် ပိုပြီး ရပ်လိုက်ပါပြီ | stopped; see follow-up (b) [S072] | pill box with its lid closed and a small stop sign |
| 5 | I don't remember | မမှတ်မိပါ | no information | question mark over a pill box |

### ACT-PAIN-01 — Ibuprofen-type painkillers (NSAIDs)
| Field | Value |
|---|---|
| Area | Painkillers |
| Purpose | actions, trend |
| English | In the past 7 days, on how many days did you take an ibuprofen-type painkiller? For example: ibuprofen, diclofenac, naproxen, mefenamic acid, or aspirin for pain or fever. Do not count paracetamol (asked next), and do not count a low-dose aspirin your doctor gave you for your heart. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အိုင်ဗျူပရိုဖင် အမျိုးအစား အကိုက်အခဲပျောက်ဆေးကို ဘယ်နှရက် သောက်ခဲ့ပါသလဲ။ ဥပမာ — အိုင်ဗျူပရိုဖင်၊ ဒိုင်ကလိုဖီနက်၊ နာပရိုဆင်၊ မက်ဖနမစ်အက်ဆစ်၊ ဒါမှမဟုတ် နာကျင်တာ၊ ဖျားတာအတွက် သောက်တဲ့ အက်စ်ပရင်။ ပါရာစီတမောကို မထည့်ပါနဲ့ (နောက်မေးခွန်းမှာ မေးပါမယ်)။ ဆရာဝန်က နှလုံးအတွက် ပေးထားတဲ့ ပမာဏနည်း အက်စ်ပရင်ကိုလည်း မထည့်ပါနဲ့။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly |
| Answer type | number with unit (+/− stepper), plus an "I don't know" button |
| Range and unit | 0–7 days, step 1. Picture: a row of 7 day boxes beside plain blister packs (no brand names). "I don't know" (မသိပါ) stores no number |
| Options | — (the medicine names are the NSAIDs listed by the NHS [S075 note]). No opened source gives a number of days a week at which harm starts [S076 note], so the app sets no cut-off: more days means longer use, and the risk of serious side effects is higher with long use or high doses [S075, S076] |
| Applies to | everyone; the profile's "painkillers most days" is background, not re-asked. **Profile conditions:** stomach ulcer or gastritis, a heart condition, a liver condition, a kidney condition, a bleeding problem, a past stroke, or asthma: these painkillers may not be suitable [S075]; people with low kidney function, heart disease or high blood pressure should avoid them unless a doctor advises [S076]. For them any day above 0 gives a calm "ask your doctor or pharmacist whether this painkiller is right for you" [S075, S076]. **Pregnant (profile or GATE-PREG-01):** avoid ibuprofen unless a doctor or pharmacist advises it [S075]; **from 20 weeks** (and whenever pregnant with "I don't know" weeks in GATE-PREG-01), avoid all NSAIDs (they can cause rare but serious kidney problems in the unborn baby), except low-dose aspirin that a health professional directs for a pregnancy condition [S078]; paracetamol is usually the best painkiller in pregnancy [S077]. **Breastfeeding (profile):** NSAIDs are not usually recommended [S075 note]; paracetamol is usually the best painkiller [S077]. **Pregnancy unknown** for a woman (no profile answer and no GATE answer): the result adds "if you are pregnant, talk to a health worker before taking these; paracetamol is usually the best painkiller in pregnancy" [S075, S077, S078]. **Age:** the risk to the kidneys can rise with age [S076]; no age number is given. **Fever:** with dengue, ibuprofen and aspirin are avoided because they raise the risk of bleeding, and paracetamol is used [S166]; a result for anyone who took them for fever mentions this. **Alcohol "now" (profile or GATE-ALC-01):** aspirin with alcohol raises the risk of stomach or bowel bleeding [S069]. **Alcohol status unknown (GATE-ALC-01 "Not sure" or "Prefer not to answer"):** include the general note "if you drink alcohol regularly, avoid mixing it with aspirin because that raises stomach-bleeding risk" [S069] |
| Follow-up | — |
| Organ links | Stomach: harms (stomach ulcers and bleeding; moderate, more likely at high doses or with long use) [S075]. Kidney: harms (kidney damage at high doses or with long use, even with healthy kidneys; moderate) [S075, S076]. Uterus, in pregnancy from 20 weeks: harms (rare but serious kidney problems in the unborn baby; strong) [S078] |
| What it can lead to | Serious side effects are more likely at a high dose or when the medicine is taken for a long time; they include bleeding in the stomach and kidney problems [S075]. Use pain medicines only as directed, at the lowest dose for the shortest time, and drink enough while taking them [S076]. The warning signs of these side effects (vomiting blood, black sticky poo, blood in the pee, swollen ankles, feet or hands) [S075] are asked in the signs set |
| Warning rule | — (warning signs belong to the signs set) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S069, S075, S076, S077, S078, S166 |

### ACT-PAIN-02 — Paracetamol on the heaviest day
| Field | Value |
|---|---|
| Area | Painkillers |
| Purpose | actions |
| English | Think of the day in the past 7 days when you took the most paracetamol. How many 500 mg paracetamol tablets did you take that day? |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ပါရာစီတမော အများဆုံး သောက်ခဲ့တဲ့ နေ့ကို စဉ်းစားပါ။ အဲဒီနေ့က ပါရာစီတမော ၅၀၀ မီလီဂရမ် ဆေးပြား စုစုပေါင်း ဘယ်နှပြား သောက်ခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | the day with the most paracetamol in the past 7 days |
| Suggested cadence | weekly |
| Answer type | single choice, then a follow-up single choice |
| Range and unit | — (bands in 500 mg tablets) |
| Options | see table below. The limit is the NHS adult dose: 1 or 2 tablets of 500 mg at a time, at least 4 hours apart, no more than 8 tablets in 24 hours; for **1 g (1000 mg) tablets**, 1 tablet at a time and no more than 4 tablets in 24 hours [S077]. The source's figures are for 500 mg and 1 g tablets; whether other strengths are common in Myanmar is not known, hence option 4 [S077 note] |
| Applies to | everyone. **Weight under 50 kg (profile):** a lower dose may be needed; the result for option 2 adds "ask a pharmacist about the right dose for your weight" [S077]. **Liver or kidney condition (profile):** paracetamol may not be suitable [S077]; for occasional use in kidney disease it is a common and safer choice than NSAIDs when taken as directed [S076]; the result says "ask your doctor which painkiller is right for you". **Alcohol (profile "now", or heavy drinking `60 g or more` / 5 or more of the 13 g drinks on a day in ACT-ALC-02 [S063, S066]):** paracetamol may not be suitable for people who depend on alcohol or binge drink [S077], and painkillers containing paracetamol can damage the liver in people who drink regularly [S069]. **Pregnant or breastfeeding (profile or GATE-PREG-01):** paracetamol is usually the best painkiller to use [S077]; the opened source gives no separate dose for pregnancy. **Pregnancy unknown** for a woman: uses the same general line ("paracetamol is usually the best painkiller in pregnancy and when breastfeeding, at the lowest dose for the shortest time" [S077]). **Age:** no age difference given for adults [S077] |
| Follow-up | If option 2, 3 or 4: "That day, did you also take a cold or flu medicine, or another medicine with paracetamol in it?" / "အဲဒီနေ့က အအေးမိ၊ တုပ်ကွေး ဆေး ဒါမှမဟုတ် ပါရာစီတမော ပါတဲ့ တခြားဆေး ထပ်သောက်ခဲ့ပါသလား။" Options: No (မသောက်ခဲ့ပါ) — picture: one paracetamol packet alone; Yes (သောက်ခဲ့ပါတယ်) — picture: paracetamol packet next to a cold-medicine sachet; I don't know (မသိပါ). Meaning of "Yes": the day's total may be higher than counted; avoid taking paracetamol with other medicines that contain it [S077] |
| Organ links | Liver: harms above the daily limit (liver damage; strong) [S077]; also with regular drinking (moderate) [S069] |
| What it can lead to | Taking one extra dose by mistake is unlikely to cause problems, but taking too much can damage the liver, so medical advice is needed [S077]. Do not take paracetamol together with other medicines that contain it, such as cold and flu remedies [S077]. Paracetamol is usually the best painkiller in pregnancy and when breastfeeding [S077] |
| Warning rule | Option 3 (more than 8 tablets of 500 mg in 24 hours), or option 2 when more than 2 tablets were taken at once or doses were less than 4 hours apart: **urgent, today** — "get medical help today, even if you feel well" (NHS Urgent advice: get help from NHS 111 if you have taken more paracetamol than it says on the packet or leaflet; if told to go to hospital/A&E, do not drive — call 192 and ask for an ambulance) [S077]. Still kept on the Doctor checklist to confirm Myanmar 111-equivalent / hospital pathway |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S063, S066, S069, S076, S077 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | None in the past 7 days | ဒီ ၇ ရက်အတွင်း မသောက်ခဲ့ပါ | no paracetamol | paracetamol packet with a cross |
| 2 | 1 to 8 tablets | ၁ ပြားကနေ ၈ ပြားအထိ | within the 24-hour adult limit of 8 tablets only if at most 2 at a time and at least 4 hours apart; if more than 2 at once or under 4 hours apart, that is over the limit: urgent, today — get medical help today [S077] | a row of up to 8 white tablets |
| 3 | More than 8 tablets | ၈ ပြားထက် ပိုပါတယ် | above the limit; liver-damage risk — **urgent, today**: get medical help today, even if you feel well [S077] | a row of more than 8 tablets |
| 4 | I took another strength, or I don't know the strength | တခြား ပမာဏရှိတဲ့ ဆေးပြား သောက်ခဲ့တာ ဒါမှမဟုတ် ပမာဏ မသိပါ | check the packet or ask a pharmacist (for 1 g / 1000 mg tablets, the limit is 1 at a time and no more than 4 in 24 hours [S077]) | packet with a question mark on the label |
| 5 | I don't remember | မမှတ်မိပါ | no information | question mark |

## Hygiene and oral care

The old questions on showers, clean clothes, how clean the bed, room and toilet were, face washing, rinsing the mouth, and women's intimate hygiene (195, 196, 198, 201–203, 206, 208, 214–216) have no source in the sources file and are not carried over; Task 4 records them in the mapping.

### ACT-HYG-01 — Handwashing with soap
| Field | Value |
|---|---|
| Area | Hygiene |
| Purpose | actions |
| English | Today, did you wash your hands with soap and water before eating and after using the toilet? |
| Burmese | ဒီနေ့ ထမင်းမစားခင်နဲ့ အိမ်သာသုံးပြီးတိုင်း ဆပ်ပြာနဲ့ ရေနဲ့ လက်ဆေးခဲ့ပါသလား။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily or weekly |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below. Key times and steps from the CDC [S079] |
| Applies to | everyone. No age or pregnancy difference found [S079, S080] |
| Follow-up | — |
| Organ links | Intestine: helps (diarrhoeal infections; moderate: handwashing teaching cut diarrhoea by 23–40% in community studies) [S079, S080]. Lungs: helps (respiratory infections such as colds; moderate: cut by 16–21%; colds placed under Lungs by the bank) [S079, S080] |
| What it can lead to | Washing hands helps prevent the spread of diarrhoeal and respiratory infections [S079]. Teaching handwashing cut the number of people who got diarrhoea by 23–40% and colds and other respiratory illness by 16–21% [S080]. Other key times: before, during and after preparing food, after cleaning up a child who used the toilet, and after blowing the nose, coughing or sneezing [S079]. Steps for the tip pictures: wet the hands with clean running water, soap, scrub for at least 20 seconds, rinse, dry with a clean towel [S079] |
| Warning rule | — |
| Replaces | 200 |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S079, S080 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes, with soap every time | ဟုတ်ကဲ့၊ အကြိမ်တိုင်း ဆပ်ပြာနဲ့ ဆေးခဲ့ပါတယ် | the advised habit [S079] | soapy hands under running water, with a rice plate and a toilet icon, both ticked |
| 2 | I used hand gel because there was no soap and water | ဆပ်ပြာနဲ့ ရေ မရှိလို့ လက်သန့်စင်ဆေး (အရက်ပျံပါတဲ့ ဂျယ်) သုံးခဲ့ပါတယ် | acceptable when soap and water are not available; the gel needs at least 60% alcohol [S079] | small bottle of hand gel |
| 3 | With soap some of the times | တချို့ အကြိမ်တွေမှာပဲ ဆပ်ပြာနဲ့ ဆေးခဲ့ပါတယ် | some key times missed [S079] | soapy hands, one icon ticked and one not |
| 4 | With water only, no soap | ဆပ်ပြာ မပါဘဲ ရေနဲ့ပဲ ဆေးခဲ့ပါတယ် | the advised steps include soap [S079] | hands under water, no soap |
| 5 | I did not wash my hands at those times | အဲဒီအချိန်တွေမှာ လက် မဆေးခဲ့ပါ | key times missed [S079] | rice plate and toilet icon with no water tap |
| 6 | I don't remember | မမှတ်မိပါ | no information | question mark |

### ACT-HYG-02 — Toothbrushing
| Field | Value |
|---|---|
| Area | Oral care |
| Purpose | actions |
| English | Yesterday, how many times did you brush your teeth with toothpaste? |
| Burmese | မနေ့က သွားတိုက်ဆေးနဲ့ သွား ဘယ်နှကြိမ် တိုက်ခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | yesterday (a whole day, so the evening brushing is included) |
| Suggested cadence | weekly |
| Answer type | single choice, then a follow-up single choice |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. **Diabetes or prediabetes (profile):** diabetes and gum disease affect each other [S081]; the result gives gum care more weight. **Smoking or betel quid "now" (profile):** tobacco is a main risk factor for gum disease [S081], and tobacco and areca nut (betel quid) are among the leading causes of mouth cancer [S081, S048]. No age or pregnancy difference found in S081 |
| Follow-up | If option 1 or 2: "Does your toothpaste have fluoride? Look for the word 'fluoride' on the tube." / "သင့် သွားတိုက်ဆေးမှာ ဖလိုရိုက် ပါပါသလား။ သွားတိုက်ဆေးဘူးပေါ်မှာ 'fluoride' ဆိုတဲ့ စာလုံးကို ရှာကြည့်ပါ။" Options: Yes (ပါပါတယ်); No (မပါပါ); I don't know (မသိပါ). Picture: a toothpaste tube with the word "fluoride" circled. WHO advises toothpaste with 1000–1500 ppm fluoride [S081]. The answer rarely changes, so the later design may ask it once |
| Organ links | Mouth & Teeth: harms when brushing less than twice a day (tooth decay and gum disease; strong). Pancreas: gum disease and diabetes affect each other in both directions [S081]; that better brushing helps diabetes is the bank's inference (weak). Heart and Blood Vessels: severe gum disease is linked with heart and blood-vessel disease (weak; an association only — no opened source shows that brushing lowers that risk) [S082]. |
| What it can lead to | Gum disease shows as bleeding or swollen gums, pain and sometimes bad breath; when severe, teeth can become loose and fall out [S081]. Poor oral hygiene and tobacco use are its main risk factors [S081]. Severe gum disease affects about 11% of the world's people and is linked with heart and blood-vessel disease [S082]. Bleeding or swollen gums are asked in the signs set |
| Warning rule | — |
| Replaces | 197 |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S048, S081, S082 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | 2 times or more | ၂ ကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | twice a day, as WHO advises [S081] | toothbrush with a sun and a moon |
| 2 | 1 time | ၁ ကြိမ် | less than advised [S081] | toothbrush with a sun only |
| 3 | Not at all | လုံးဝ မတိုက်ခဲ့ပါ | poor oral hygiene is a main risk factor for gum disease [S081] | toothbrush with a cross |
| 4 | I have no natural teeth (full dentures or no teeth) | ကိုယ်ပိုင်သွား မရှိတော့ပါ (သွားတုအပြည့် တပ်ထားတာ ဒါမှမဟုတ် သွားမရှိတာ) | not scored; no source on denture care was opened | denture in a glass of water |
| 5 | I don't remember | မမှတ်မိပါ | no information | question mark |

## Sun and heat

### ACT-HEAT-01 — Time in the heat today
| Field | Value |
|---|---|
| Area | Sun and heat |
| Purpose | actions, background |
| English | Today, about how long were you out in the hot sun, or working or exercising in a hot place? |
| Burmese | ဒီနေ့ ပူပြင်းတဲ့ နေပူထဲမှာ ဒါမှမဟုတ် ပူတဲ့နေရာမှာ အလုပ်လုပ်တာ၊ လေ့ကျင့်ခန်းလုပ်တာ စုစုပေါင်း ဘယ်လောက်ကြာ ရှိခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | daily on hot days (when, and in which season, is decided later) |
| Answer type | single choice, then two follow-up single choices |
| Range and unit | — (bands in hours) |
| Options | see table below. No opened source gives a number of hours in the heat; the bands are the bank's own |
| Applies to | everyone. **Higher-risk groups**, for whom options 3–4 give a calm "drink water, rest in the shade, ask someone to check on you": 65 and over [S083, S085]; pregnant (profile or GATE-PREG-01) [S085]; heart, lung or kidney conditions, asthma, diabetes or a mental-health condition (profile) [S083, S085]; people who work or exercise outside in the heat [S085]. **Pregnant (profile or GATE-PREG-01):** WHO advises avoiding physical activity in great heat, especially when humid [S038]. **Pregnancy unknown** for a woman: includes the higher-risk reminder "if you are pregnant, avoid heavy activity in great heat, drink water, rest in the shade, and ask someone to check on you" [S038, S085]. **Regular medicines (profile):** many medicines can cause dehydration or overheating on hot days [S085]; the opened source does not say which, so the result says "ask your pharmacist whether your medicines matter in the heat". When regular medicines are unknown (GATE-MED-01 "I don't know" or "Prefer not to answer"), show the general wording: "if you take any regular medicine, ask your doctor, health worker or pharmacist whether it matters in the heat" [S085]. **Heart failure or chronic kidney disease (profile):** never suggest drinking more; the result says "follow your doctor's advice on how much to drink" [S011] |
| Follow-up | If option 2, 3 or 4: (a) "Did you carry water and drink it through the day?" / "ရေဗူး ယူသွားပြီး တစ်နေကုန် သောက်ခဲ့ပါသလား။" Options: Yes (ဟုတ်ကဲ့၊ သောက်ခဲ့ပါတယ်) — picture: person drinking from a water bottle in the shade; No (မသောက်ခဲ့ပါ) — picture: empty water bottle; I don't remember (မမှတ်မိပါ). Meaning: carrying a bottle and drinking from it through the day is the advised hot-day habit [S085]. (b) "What colour was your pee today? Look at the pictures." / "ဒီနေ့ ဆီးအရောင် ဘယ်လို ရှိခဲ့ပါသလဲ။ ပုံတွေကို ကြည့်ပါ။" Options: Clear or light yellow (ကြည်ကြည် ဒါမှမဟုတ် အဝါဖျော့ဖျော့) — usually means enough water [S085]; Dark yellow (အဝါရင့်) — a sign of not drinking enough [S010]; I didn't notice (သတိမထားမိပါ). Picture: three small cups, clear, light yellow and dark yellow |
| Organ links | Heart: harms (cooling the body strains the heart; heat worsens heart conditions; moderate) [S083]. Kidney: harms (strain on the kidneys; acute kidney injury; moderate) [S083] |
| What it can lead to | When the body cannot get rid of heat, the risk of heat exhaustion and heatstroke rises; heatstroke is a medical emergency [S083]. Heat can worsen heart, lung, mental-health and diabetes conditions and cause acute kidney injury [S083]. Habits that help on hot days: drink plenty of fluids whether active or not, carry and refill a water bottle, stay in the shade as much as possible, and limit drinks high in sugar, caffeine and alcohol [S085]; wear loose, light, light-coloured clothes [S085 note]. Dark yellow, strong-smelling pee is a sign of dehydration [S010] |
| Warning rule | — (the signs of heat exhaustion and heatstroke [S084] belong to the signs set) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S010, S011, S038, S083, S084, S085 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မရှိခဲ့ပါ | no time in the heat | person indoors under a fan |
| 2 | Less than 1 hour | ၁ နာရီ မပြည့်ပါ | short time in the heat | sun next to a clock with a small slice filled |
| 3 | 1 hour to under 3 hours | ၁ နာရီကနေ ၃ နာရီအောက် | longer time in the heat; working outside in the heat raises the risk [S085] | person working in a field under the sun, clock half filled |
| 4 | 3 hours or more | ၃ နာရီ ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | long time in the heat [S085] | person carrying a load under a strong sun, clock full |
| 5 | I don't know | မသိပါ | no information | question mark |

### ACT-HEAT-02 — Sun protection
| Field | Value |
|---|---|
| Area | Sun and heat |
| Purpose | actions |
| English | Today, when you were out in the sun, what did you do to protect yourself from it? Tick all that apply. |
| Burmese | ဒီနေ့ နေပူထဲ ထွက်ခဲ့တဲ့အခါ နေရောင်က ကာကွယ်ဖို့ ဘာတွေ လုပ်ခဲ့ပါသလဲ။ လုပ်ခဲ့တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | today |
| Suggested cadence | weekly, on a day with ACT-HEAT-01 option 2, 3 or 4 |
| Answer type | multiple choice (tick several); options 7 and 8 each clear the others |
| Range and unit | — |
| Options | see table below. Protection steps from WHO [S086] |
| Applies to | asked only after ACT-HEAT-01 option 2, 3 or 4. Everyone, including people with darker skin, who also get skin cancer [S086]. No age or pregnancy difference found [S086] |
| Follow-up | — |
| Organ links | Skin: protection helps (skin cancer; moderate) [S086]. Eyes: shade and wearing a wide-brimmed hat or umbrella help lower UV cataract risk (moderate). |
| What it can lead to | Too much sunlight (ultraviolet light) caused about 1.2 million new skin cancers (non-melanoma) in 2020 and adds to cataracts; eyes are not among the 16 organs [S086]. Darker-skinned people also get skin cancer [S086]. WHO advises protection when the UV index is 3 or more [S086]; no Myanmar UV-index data was opened, and how much of the risk applies to Myanmar skin types needs a doctor's check [S086 note] |
| Warning rule | — (new spots on sun-exposed skin are in the symptom tracker) |
| Replaces | 205 |
| Overlaps tracker | 126 |
| PConfidence | reasonable |
| Sources | S086 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Stayed in the shade as much as I could | တတ်နိုင်သမျှ အရိပ်ထဲမှာ နေခဲ့ပါတယ် | protection [S086] | person resting under a tree |
| 2 | Kept out of the midday sun | နေ့လယ် နေပူချိန်မှာ နေပူထဲ မထွက်ခဲ့ပါ | protection [S086] | sun high overhead, person inside a house |
| 3 | Wore a wide-brimmed hat or used an umbrella | အနားကျယ် ဦးထုပ် ဆောင်းခဲ့တာ ဒါမှမဟုတ် ထီး ဆောင်းခဲ့ပါတယ် | protection: WHO names the hat [S086]; the umbrella is counted by the bank as shade you carry | person with a wide hat; person with an umbrella |
| 4 | Wore clothes that covered my arms and legs | လက်နဲ့ ခြေထောက်ကို ဖုံးတဲ့ အဝတ် ဝတ်ခဲ့ပါတယ် | protection [S086] | person in long sleeves and a longyi |
| 5 | Put sunscreen on skin not covered by clothes | အဝတ်နဲ့ မဖုံးထားတဲ့ အသားအရေမှာ နေလောင်ကာ ခရင်မ် လိမ်းခဲ့ပါတယ် | protection [S086] | sunscreen tube |
| 6 | Put on thanaka | သနပ်ခါး လိမ်းခဲ့ပါတယ် | not scored: no opened source says how well thanaka protects from the sun (open question); can be ticked with others | face with thanaka on the cheeks |
| 7 | None of these | ဒါတွေ တစ်ခုမှ မလုပ်ခဲ့ပါ | no protection [S086] | person in the open sun with no hat |
| 8 | I don't remember | မမှတ်မိပါ | no information | question mark |

## Mood

Mood is asked with two short validated screens: the **PHQ-2** (low mood) and the **GAD-2** (anxiety). Both are in the public domain: "No permission is required to reproduce, translate, display or distribute" them [S087, S088, S089]. Their English wording, answer options, points and the "over the last 2 weeks" window are quoted exactly and must not be changed. The two opening lines differ slightly and are kept as printed: the PHQ-2 says "any of the following problems", the GAD-2 says "the following problems" [S088, S089].

- **A score of 3 or more is a reason to follow up, never a diagnosis.** The manual says it "should prompt administration of the full PHQ-9 and/or GAD-7, as well as a clinical interview" [S087]. The app has no clinician, so it only suggests talking to a doctor or health worker. It never steps up to the full PHQ-9 on its own, because PHQ-9 item 9 asks about self-harm; the bank asks no question about self-harm or suicide (spec §4.3).
- **Burmese:** no validated Burmese PHQ-2 or GAD-2 exists. A Burmese translation was piloted, not validated, in a 2021 nationwide Myanmar survey; its reliability was acceptable for the PHQ-2 (alpha 0.71) but poor for the GAD-2 (alpha 0.36) [S092]. The Burmese below is the bank's own translation (that survey's appendix was not opened). Both entries are therefore marked "needs a doctor's check" as well as needing a native speaker's check; Burmese scores should not be read with the same trust as English ones until a validation study exists.
- **Support link:** the app shows a support/helpline link next to every mood result, whatever the score, so nobody has to say they are at risk to see it. Per **owner decision OQ02**, show the 24/7 helpline of **Jue Jue's Safe Space** (`[S096, S097]`, reached through Facebook Messenger, after which a volunteer calls back on Telegram), marked **"owner to confirm"**; do **not** show the MOH-NUG TeleKyanmar helpline (removed from user-facing options due to safety/legal risk inside Myanmar; see OQ02). The link also says "If you are in danger now, go to the nearest hospital or call 192" (per **owner decision OQ04**, 192 [S114] stays marked **"verify locally"**; needs a doctor's check).

### MOOD-PHQ-01 — Low mood (PHQ-2)
| Field | Value |
|---|---|
| Area | Mood |
| Purpose | signs, trend |
| English | Over the last 2 weeks, how often have you been bothered by any of the following problems? 1. Little interest or pleasure in doing things. 2. Feeling down, depressed, or hopeless. |
| Burmese | လွန်ခဲ့တဲ့ ၂ ပတ်အတွင်း အောက်ပါ ပြဿနာတွေထဲက တစ်ခုခုကြောင့် ဘယ်လောက် မကြာခဏ စိတ်အနှောင့်အယှက် ဖြစ်ခဲ့ပါသလဲ။ ၁။ ဘာလုပ်လုပ် စိတ်မဝင်စားတာ ဒါမှမဟုတ် ဘာလုပ်ရလည်း မပျော်တာ။ ၂။ စိတ်ဓာတ်ကျတာ၊ စိတ်ညစ်တာ ဒါမှမဟုတ် မျှော်လင့်ချက် မရှိသလို ခံစားရတာ။ (needs a native speaker's check) |
| Time window | over the last 2 weeks (the validated window; never changed) [S088] |
| Suggested cadence | every 2 weeks (works only at a cadence of 2 weeks or longer, because of its window) |
| Answer type | single choice for each of the 2 items, with the same 4 options; one "Prefer not to answer" button skips the whole question |
| Range and unit | score 0–6: item 1 + item 2, each 0–3 [S087, S088] |
| Options | items and options in the tables below. English quoted exactly from the PHQ-9 form, items 1 and 2 [S088]; points from the manual [S087]. The English wording itself is a strong source; the Burmese is not validated [S092] and must be compared with the piloted wording in S092's appendix (OQ26). "Prefer not to answer" is not part of the validated screen: it stores no score and shows no message, and the support link still appears |
| Applies to | everyone. No different items or cut-off by age or for pregnancy were found in the opened sources; the same items and cut-off are used for all adults (needs a doctor's check). **Depression in the profile:** still asked, to follow how the person is doing; a score of 3 or more gives "tell the doctor or health worker who looks after you" instead of a first suggestion to get checked (the bank's own wording) |
| Follow-up | — (no step-up to the PHQ-9; see the notes above this entry) |
| Organ links | Brain: a score of 3 or more is a sign worth following up (depression, placed under Brain by the bank) [S087, S090]. Heart: long-lasting depression harms (raised heart rate and blood pressure, less blood flow to the heart; over time heart disease; weak, mostly observational) [S094]. Blood Vessels: harms (raised blood pressure, calcium build-up in the arteries; weak, mostly observational) [S094] |
| What it can lead to | Over time, long-lasting depression, anxiety or stress can raise heart rate, blood pressure and stress hormones and lower blood flow to the heart, which can lead to calcium build-up in the arteries and heart disease [S094]. It also makes smoking, inactivity and missed medicines more likely [S094]. Depression and physical health affect each other: things that raise the risk of depression, such as inactivity and harmful drinking, also raise the risk of heart disease, cancer, diabetes and lung disease [S093]. Depression is common and effective treatment exists [S093]. Things that help: keep doing things you enjoy, stay in touch with people, move regularly, even a short walk, keep regular meal and sleep times, avoid or cut down alcohol, talk to someone you trust, and see a health worker [S093]. In a 2021 nationwide Myanmar survey, 14.3% of adults scored 3 or more [S092] |
| Warning rule | Score 3 or more: see a doctor soon (non-urgent): a calm "it may help to talk about how you have been feeling with a doctor or health worker" [S087, S090]. Never "you have depression": a score of 3 or more found 92% of people without major depression correctly, so about 8% of them still score 3 or more [S090]. The support link [S096, S097] and 192 guidance (verify locally [S114]) are shown with every result. This screen asks nothing about danger, so it has no emergency level |
| Replaces | 217, 219, 220, 225 |
| Overlaps tracker | 169 |
| Confidence | needs a doctor's check |
| Sources | S087, S088, S090, S092, S093, S094, S096, S097, S114 |

| Item | English (exact) | Burmese | Picture |
|---|---|---|---|
| 1 | Little interest or pleasure in doing things | ဘာလုပ်လုပ် စိတ်မဝင်စားတာ ဒါမှမဟုတ် ဘာလုပ်ရလည်း မပျော်တာ | person sitting next to a favourite pastime (radio, garden) without looking at it |
| 2 | Feeling down, depressed, or hopeless | စိတ်ဓာတ်ကျတာ၊ စိတ်ညစ်တာ ဒါမှမဟုတ် မျှော်လင့်ချက် မရှိသလို ခံစားရတာ | person sitting with head lowered under a small grey cloud |

| # | English (exact) | Burmese | Points | Picture |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မဖြစ်ပါ | 0 [S087] | 14-day calendar with no day shaded |
| 2 | Several days | ရက်အနည်းငယ် | 1 [S087] | 14-day calendar with 3 days shaded |
| 3 | More than half the days | ရက်ဝက်ကျော် | 2 [S087] | 14-day calendar with 9 days shaded |
| 4 | Nearly every day | နေ့တိုင်းလိုလို | 3 [S087] | 14-day calendar with almost every day shaded |
| — | Prefer not to answer (one button for the whole question) | မဖြေလိုပါ | no score | closed lock |

### MOOD-GAD-01 — Anxiety (GAD-2)
| Field | Value |
|---|---|
| Area | Mood |
| Purpose | signs, trend |
| English | Over the last 2 weeks, how often have you been bothered by the following problems? 1. Feeling nervous, anxious or on edge. 2. Not being able to stop or control worrying. |
| Burmese | လွန်ခဲ့တဲ့ ၂ ပတ်အတွင်း အောက်ပါ ပြဿနာတွေကြောင့် ဘယ်လောက် မကြာခဏ စိတ်အနှောင့်အယှက် ဖြစ်ခဲ့ပါသလဲ။ ၁။ စိတ်ပူပြီး ရင်တုန်တာ၊ စိုးရိမ်ပူပန်တာ ဒါမှမဟုတ် စိတ်မတည်မငြိမ် ဖြစ်တာ။ ၂။ စိုးရိမ်ပူပန်တာကို ရပ်လို့ မရတာ ဒါမှမဟုတ် ထိန်းလို့ မရတာ။ (needs a native speaker's check) |
| Time window | over the last 2 weeks (the validated window; never changed) [S089] |
| Suggested cadence | every 2 weeks, together with MOOD-PHQ-01 (works only at a cadence of 2 weeks or longer, because of its window) |
| Answer type | single choice for each of the 2 items, with the same 4 options; one "Prefer not to answer" button skips the whole question |
| Range and unit | score 0–6: item 1 + item 2, each 0–3 [S087, S089] |
| Options | items and options in the tables below. English quoted exactly from the GAD-7 form, items 1 and 2 [S089]; points and the cut-point of 3 from the manual [S087]; the GAD-2 worked well as a screen in US primary care [S091]. The English wording itself is a strong source; the Burmese is not validated, and in Myanmar the piloted Burmese GAD-2 was not reliable in the full survey (alpha 0.36) [S092] (compare with S092's appendix in OQ26). "Prefer not to answer" is not part of the validated screen: it stores no score and shows no message, and the support link still appears |
| Applies to | everyone. No different items or cut-off by age or for pregnancy were found in the opened sources; the same items and cut-off are used for all adults (needs a doctor's check). **Anxiety in the profile:** still asked; a score of 3 or more gives "tell the doctor or health worker who looks after you" (the bank's own wording) |
| Follow-up | — (no step-up to the GAD-7 or PHQ-9 in the app; see the notes above MOOD-PHQ-01) |
| Organ links | Brain: a score of 3 or more is a sign worth following up (anxiety, placed under Brain by the bank) [S087, S091]. Heart: long-lasting anxiety harms (raised heart rate and blood pressure, less blood flow to the heart; over time heart disease; weak, mostly observational) [S094]. Blood Vessels: harms (raised blood pressure, calcium build-up in the arteries; weak, mostly observational) [S094] |
| What it can lead to | Over time, long-lasting anxiety, depression or stress can raise heart rate, blood pressure and stress hormones and lower blood flow to the heart, which can lead to calcium build-up in the arteries and heart disease [S094]. Anxiety makes smoking, inactivity and missed medicines more likely [S094]. Long-lasting stress can make existing health problems worse and can increase the use of alcohol and tobacco; it can also bring headaches, an upset stomach and trouble sleeping [S095]. Things that help: a daily routine, enough sleep, staying in touch with people, regular healthy meals, daily activity such as walking, and asking a trusted health worker or another trusted person for help when coping is hard [S095]. In a 2021 nationwide Myanmar survey, 22.2% of adults scored 3 or more [S092] |
| Warning rule | Score 3 or more: see a doctor soon (non-urgent): a calm "it may help to talk about how you have been feeling with a doctor or health worker" [S087]. Never "you have an anxiety disorder": the screen only shows who may benefit from a closer look [S087, S091]. The support link [S096, S097] and 192 guidance (verify locally [S114]) are shown with every result. This screen asks nothing about danger, so it has no emergency level |
| Replaces | 218, 222 |
| Overlaps tracker | — |
| Confidence | needs a doctor's check |
| Sources | S087, S089, S091, S092, S094, S095, S096, S097, S114 |

| Item | English (exact) | Burmese | Picture |
|---|---|---|---|
| 1 | Feeling nervous, anxious or on edge | စိတ်ပူပြီး ရင်တုန်တာ၊ စိုးရိမ်ပူပန်တာ ဒါမှမဟုတ် စိတ်မတည်မငြိမ် ဖြစ်တာ | person sitting stiffly with tense shoulders, small zigzag lines around them |
| 2 | Not being able to stop or control worrying | စိုးရိမ်ပူပန်တာကို ရပ်လို့ မရတာ ဒါမှမဟုတ် ထိန်းလို့ မရတာ | person with a thought bubble full of circling arrows |

| # | English (exact) | Burmese | Points | Picture |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မဖြစ်ပါ | 0 [S087] | 14-day calendar with no day shaded |
| 2 | Several days | ရက်အနည်းငယ် | 1 [S087] | 14-day calendar with 3 days shaded |
| 3 | More than half the days | ရက်ဝက်ကျော် | 2 [S087] | 14-day calendar with 9 days shaded |
| 4 | Nearly every day | နေ့တိုင်းလိုလို | 3 [S087] | 14-day calendar with almost every day shaded |
| — | Prefer not to answer (one button for the whole question) | မဖြေလိုပါ | no score | closed lock |

## Warning signs

This is a **short alarm screen**, not a per-organ list of symptoms (spec §4.7). One entry question, SIGN-SCREEN-01, shows the signs grouped by body area with a picture for each. Each ticked sign opens its follow-up entry (SIGN-STROKE-01, SIGN-CHEST-01, …), which asks only what the source needs to set the level: how long, how old the person is, whether it keeps coming back. The symptom-tracker questions (IDs 1–173) stay as they are; each entry lists the tracker questions it overlaps.

**Levels.** Every `Warning rule` uses one of these levels, and the level is the one the cited source gives:

- **Emergency now.** Shown at once, before the rest of the check-in, and before any follow-up question: "Call 192 for an ambulance now, or go to the nearest hospital now. Do not drive yourself." Burmese (the bank's own, to be checked like all Burmese here): "၁၉၂ ကို အခုချက်ချင်း ဖုန်းဆက်ပြီး လူနာတင်ယာဉ် ခေါ်ပါ၊ ဒါမှမဟုတ် အနီးဆုံး ဆေးရုံကို အခုပဲ သွားပါ။ ကိုယ်တိုင် ကား ဒါမှမဟုတ် ဆိုင်ကယ် မမောင်းပါနဲ့။" **The number 192** comes only from a Government of Canada travel page (medical assistance 192, police 199, fire 191) [S114], not from a Myanmar source: **verify it locally; needs a doctor's check.** Medical services are limited outside Yangon [S114], so the message always adds "or go to the nearest hospital now" (the bank's own wording). The NHS's "do not drive yourself" is from S099 and S103.
- **Urgent, today.** The NHS "ask for an urgent GP appointment or get help from NHS 111" level → "See a doctor, or go to a clinic or hospital, today."
- **Very urgent, within 2 days.** NICE NG12 "very urgent" (within 48 hours [S111]) → "See a doctor within 2 days, so they can arrange urgent blood tests." Self-report mapping of NG12's primary-care timeframe (needs a doctor's check).
- **Urgent, within 2 weeks.** The NICE NG12 suspected-cancer signs → "See a doctor within 2 weeks, so they can arrange tests." In NG12, "urgent" means "before 2 weeks", and a suspected cancer pathway referral means a diagnosis or ruling out within 28 days [S111]. NG12 is written for doctors and its clock starts after a doctor's referral, so "see a doctor within 2 weeks" is the bank's translation for a self-report (needs a doctor's check). NG12 signs are never an emergency [S110, S111].
- **See a doctor soon.** The NHS "see a GP" (non-urgent) level → "Book a visit with a doctor or health worker soon." The sources give no number of days.
- **Keep watching.** No visit yet; the sign is asked again at the next check-in, and the person is told which change would raise the level.

**Mapping to Myanmar.** Where the NHS says "see a pharmacist" or "go to a sexual health clinic", the bank says "a doctor or health worker", because Myanmar has no exact equivalent (bank's own, needs a doctor's check) [S124 note]. Ages come from the profile's birth year. **Age only raises a level, it never lowers it:** a sign below an NG12 age threshold is never called harmless, because the NHS pages give "see a GP" at any age (for example mouth signs [S112], blood in pee [S123], breast changes [S134]).

**Wording.** Results say what a sign *can* mean and what to do: "this can be a sign of …; see a doctor …". Never "you have X", and never "this is nothing". The "What it can lead to" lines below are for the result screen and must keep that calm wording.

**Silent conditions.** "No, all fine" is never shown as "you are healthy". Several serious conditions give no signs early, so this screen cannot find them: early chronic kidney disease [S119, S120], hepatitis B [S117] and early cirrhosis [S116], most sexually transmitted infections [S139, S140], the early signs of pre-eclampsia (high blood pressure and protein in the pee) [S150], and silent heart attacks, which are more common in older adults and people with diabetes [S105]. They are found by tests and by the trend measures (TREND entries: blood pressure, blood sugar, weight), and the results should suggest the tests the sources name.

**Private signs.** Bleeding after sex, erection problems, and sores or discharge on the private parts are optional body signs, calmly worded, each with "Prefer not to answer" (spec §4.3, owner's decision). They ask about a sign in the body, never about sexual activity or partners. **Correction to the spec:** the spec cites NICE NG12 for bleeding after sex, but the current NG12 (2026) has no recommendation for bleeding after sex or between periods [S129]; these signs cite the NHS [S130, S131].

### SIGN-SCREEN-01 — Warning signs: did you notice any of these?
| Field | Value |
|---|---|
| Area | Warning signs (all body areas) |
| Purpose | signs |
| English | In the past 7 days, or right now, did you notice any of these? Tick all that apply. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ဒါမှမဟုတ် အခုလောလောဆယ်မှာ အောက်ပါ လက္ခဏာတွေထဲက တစ်ခုခုကို သတိထားမိပါသလား။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days, including right now |
| Suggested cadence | weekly; the later design may also open it any time from an "I feel unwell" button |
| Answer type | multiple choice (tick several), grouped by body area, one picture per option; option 37 clears the others. Options 30–35 sit in a separate, optional "private signs" panel that is closed until opened; option 36 skips that panel |
| Range and unit | — |
| Options | see table below. Each row names its follow-up entry and the level that follows from the tick alone; the follow-up may raise it |
| Applies to | everyone 18+, with these limits from the profile: option 18 men only [S125]; option 28 only people whose profile lists insulin or diabetes tablets [S127]; option 29 women who are pregnant now (any week: most likely from 20 weeks, but it can happen at any point [S150]), and women whose pregnancy is not known (wording "if you are pregnant or gave birth in the last few weeks"; never silently assumed not pregnant, spec §4.6); the profile does not record a recent birth (open question); options 30–32 women; options 33–34 men; option 35 everyone. Option 8 (mouth) gets a "look in a mirror" prompt for people whose profile says they chew betel quid or smoke, now or in the past [S112, S047, S048] |
| Follow-up | each ticked option opens the entry named in its row. Immediate emergency rows (5, 12) show the emergency message at once before follow-ups; options 1, 2, 3 open SIGN-STROKE-01's 1-tap timing check first so signs happening now, within 24 hours, or "not sure" trigger **emergency now** immediately without contradicting past checked episodes [S099, S100]; option 11 opens SIGN-BOWEL-01 at once so active/complicated vomiting blood triggers **emergency now** immediately [S179, S116]; option 26 triggers **emergency now** immediately if confused or not waking up [S084, S182]. Follow-up entries may also trigger emergency now (such as heavy rectal bleeding [S176], cannot pee with belly pain [S177], swelling with chest/breathing signs [S178], fainting with 999 signs [S180], or severe pregnancy bleeding [S183, S184]) |
| Organ links | given in each follow-up entry |
| What it can lead to | Many of these signs are easier to treat when found early: a mini-stroke can be followed by a full stroke soon after [S100]; blood in the pee or bleeding after the menopause can be a sign of cancer, which may be easier to treat when found early [S123, S132]; early TB treatment helps recovery and stops it spreading to others [S107] |
| Warning rule | Options 5, 12: **emergency now** at once (192: verify locally, needs a doctor's check [S114]) [S103, S106, S177]. Options 1, 2, 3: SIGN-STROKE-01's 1-tap timing check gives **emergency now** immediately if now, within 24 hours, or not sure [S099, S100]. Option 11: SIGN-BOWEL-01 gives **emergency now** for active/complicated vomiting blood or cirrhosis [S116, S179], or **urgent, today** for black poo alone or stopped vomiting blood alone [S176, S179]. Options 7 (if coughing blood), 14, 16, 20: **urgent, today** (with emergency follow-up in SIGN-COUGH-01 [S175] and SIGN-URINE-01 [S177]) [S115, S122, S123, S125]. Option 22 (bruising/bleeding/petechiae without fever): **very urgent, within 2 days** (or **urgent, within 2 weeks** for changing mole/growing lump) via SIGN-SKIN-01 [S110, S111]. Option 29: **urgent, get checked immediately** [S150]. Option 34 (testicle change): **urgent, within 2 weeks** via SIGN-GENITAL-01 [S110]. All others: the level is set in the follow-up entry (and follow-ups in options 6, 13, 21, 24, 26, 27, 28, 30 can reach **emergency now**). Option 37: no warning; the result never says "you are healthy" and reminds the person that some conditions give no signs (see "Silent conditions" above) |
| Replaces | 226 (chest-tightness part, now option 4; its headache, muscle tension, stomach discomfort and fatigue options have no alarm-sign source as single symptoms, and sleep problems are in ACT-SLEEP-02), 192 (in part: sudden, severe belly pain now option 12 [S177], and with fever in SIGN-FEVER-01 [S166] or high-sugar signs in SIGN-SUGAR-01 [S128]) |
| Overlaps tracker | 1, 2, 4, 6, 29, 44, 47, 50, 73, 74, 75, 98, 101, 114, 115, 116, 122, 125, 127, 135, 136, 137, 138, 139, 147, 151, 157, 160, 163, 166 |
| Confidence | needs a doctor's check |
| Sources | S047, S048, S075, S081, S084, S099, S100, S101, S102, S103, S104, S106, S107, S108, S110, S111, S112, S113, S114, S115, S116, S119, S121, S122, S123, S124, S125, S126, S127, S128, S129, S130, S131, S132, S133, S134, S135, S136, S139, S140, S150, S151, S166, S175, S176, S177, S178, S179, S180, S181, S182, S183, S184 |

| # | Area | English | Burmese | Meaning, level, follow-up | Picture |
|---|---|---|---|---|---|
| 1 | Head and brain | Suddenly: one side of the face drooping, an arm or leg weak or numb, or speech slurred or confused | ရုတ်တရက် — မျက်နှာ တစ်ခြမ်း ရွဲ့ကျသွားတာ၊ လက် ဒါမှမဟုတ် ခြေထောက် တစ်ဖက် အားမရှိတာ ထုံတာ၊ ဒါမှမဟုတ် စကား ဝါးတာ ရှုပ်ထွေးတာ | stroke signs (FAST); SIGN-STROKE-01 timing check first (emergency now if within 24 h or not sure) [S099, S100, S101] | face with one side drooping; one arm dropping; speech bubble with jumbled letters |
| 2 | Head and brain | Suddenly: lost balance or very dizzy, or trouble seeing with one or both eyes | ရုတ်တရက် — ဟန်ချက် ပျက်တာ ဒါမှမဟုတ် အရမ်း မူးတာ၊ ဒါမှမဟုတ် မျက်စိ တစ်ဖက် ဒါမှမဟုတ် နှစ်ဖက်လုံး မမြင်ရတာ ဝါးတာ | stroke signs (the B and E of BE-FAST); SIGN-STROKE-01 timing check first (emergency now if within 24 h or not sure) [S099, S101, S102] | person swaying, about to fall; an eye with half of it dark |
| 3 | Head and brain | A sudden, very bad headache with no known cause | အကြောင်းရင်း မသိဘဲ ရုတ်တရက် ပြင်းပြင်းထန်ထန် ခေါင်းကိုက်တာ | stroke sign; SIGN-STROKE-01 timing check first [S099, S101]; if pregnant, also SIGN-PREG-01 [S150] | person holding the head, lightning mark |
| 4 | Chest and breathing | Pain, pressure, tightness or discomfort in the chest | ရင်ဘတ် နာတာ၊ ဖိထားသလို ဖြစ်တာ၊ တင်းကျပ်တာ ဒါမှမဟုတ် မသက်မသာ ဖြစ်တာ | possible heart-attack sign; SIGN-CHEST-01 opens at once and its answers decide whether it is an emergency [S103, S104] | person with a hand pressed on the middle of the chest |
| 5 | Chest and breathing | Very hard to breathe now (gasping, choking, cannot get words out), or lips, skin, palms or gums look blue, grey or very pale | အခု အသက်ရှူရ အရမ်းခက်တာ (အသက်ရှူမဝ၊ လည်ချောင်းဆို့သလို၊ စကား မပြောနိုင်)၊ ဒါမှမဟုတ် နှုတ်ခမ်း၊ အသားအရေ၊ လက်ဖဝါး ဒါမှမဟုတ် သွားဖုံး ပြာတာ၊ မီးခိုးရောင် ဖြစ်တာ ဒါမှမဟုတ် အရမ်း ဖြူဖျော့နေတာ | emergency now, then SIGN-BREATH-01 [S103, S106] | person gasping; palm and gums looking pale, blue or grey |
| 6 | Chest and breathing | Out of breath when lying down or with everyday activities, or more out of breath than usual | လှဲလိုက်ရင် ဒါမှမဟုတ် နေ့စဉ် လုပ်ရိုးလုပ်စဉ်တွေ လုပ်ရင် မောတာ၊ ဒါမှမဟုတ် ပုံမှန်ထက် ပိုမောတာ | SIGN-BREATH-01 (urgent, today) [S103, S106] | person propped up on pillows, breathing hard |
| 7 | Chest and breathing | A cough for 2 weeks or more, or coughing up blood | ၂ ပတ် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာတဲ့ ချောင်းဆိုး၊ ဒါမှမဟုတ် ချောင်းဆိုးရင် သွေးပါတာ | SIGN-COUGH-01 (coughing blood is urgent today, or emergency now if heavy/with chest or breathing signs) [S107, S108, S110, S175] | person coughing, a calendar with 2 weeks marked, a drop of blood on a cloth |
| 8 | Mouth, throat and neck | A mouth sore (ulcer), a red or white patch, or a lump in the mouth or on the lip; or the mouth is harder to open | ပါးစပ်ထဲ အနာ၊ အနီကွက် ဒါမှမဟုတ် အဖြူကွက်၊ ပါးစပ်ထဲ ဒါမှမဟုတ် နှုတ်ခမ်းပေါ်မှာ အဖု၊ ဒါမှမဟုတ် ပါးစပ် ဟရ ခက်လာတာ | SIGN-MOUTH-01 [S110, S112, S113] | open mouth with a small red-and-white patch inside the cheek |
| 9 | Mouth, throat and neck | Bleeding or swollen gums | သွားဖုံး သွေးထွက်တာ ဒါမှမဟုတ် ရောင်တာ | SIGN-MOUTH-01 [S081]; if bleeding gums without fever, also SIGN-SKIN-01 [S110] | gums with a red drop |
| 10 | Mouth, throat and neck | Trouble swallowing, a hoarse voice that does not go away, or a lump in the neck | မျိုချရ ခက်တာ၊ မပျောက်တဲ့ အသံဝင်တာ၊ ဒါမှမဟုတ် လည်ပင်းမှာ အဖု | SIGN-THROAT-01 [S110, S112] | throat outline with food stuck; hand on a lump in the neck |
| 11 | Stomach and poo | Vomiting blood, or poo that is black, sticky and like tar | သွေးအန်တာ၊ ဒါမှမဟုတ် မည်းပြီး ကတ္တရာလို စေးကပ်တဲ့ ဝမ်း | SIGN-BOWEL-01 at once (emergency now if active/with danger signs or cirrhosis, else urgent today) [S075, S116, S166, S176, S179] | bowl with red vomit; black stool shape |
| 12 | Stomach and poo | Sudden, severe pain in the belly, vomit that looks green or like coffee grounds, or cannot poo or fart at all | ဗိုက်ထဲ ရုတ်တရက် ပြင်းပြင်းထန်ထန် နာတာ၊ အန်ဖတ်က အစိမ်းရောင် ဒါမှမဟုတ် ကော်ဖီအမှုန့်လို ဖြစ်နေတာ၊ ဒါမှမဟုတ် ဝမ်းလည်း မသွားနိုင် လေလည်း မလည်နိုင်တာ | emergency now, then SIGN-BOWEL-01 [S177] | person holding belly in sudden pain; red phone with 192 |
| 13 | Stomach and poo | Blood in the poo, or poo habits changed and not back to normal | ဝမ်းထဲ သွေးပါတာ၊ ဒါမှမဟုတ် ဝမ်းသွားပုံ ပြောင်းပြီး ပုံမှန် ပြန်မဖြစ်တာ | SIGN-BOWEL-01 (follow-up checks for emergency heavy bleeding) [S110, S176] | toilet with a red drop; calendar with arrows |
| 14 | Pee | Blood in the pee (pink, red or dark brown) | ဆီးထဲ သွေးပါတာ (ပန်းရောင်၊ အနီ ဒါမှမဟုတ် အညိုရင့်) | urgent, today, then SIGN-URINE-01 [S123] | three small cups: pink, red, dark brown |
| 15 | Pee | Pain or burning when peeing | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ | SIGN-URINE-01 [S124] | toilet with a small flame |
| 16 | Pee | Peeing much less than usual, or cannot pee at all | ပုံမှန်ထက် ဆီး အများကြီး နည်းတာ၊ ဒါမှမဟုတ် ဆီး လုံးဝ မသွားနိုင်တာ | urgent, today (emergency now if cannot pee with belly pain), then SIGN-URINE-01 [S122, S125, S177] | an almost empty cup |
| 17 | Pee | Getting up at night to pee more than before | ညဘက် ဆီးသွားဖို့ အရင်ကထက် ပိုခဏခဏ ထရတာ | SIGN-URINE-01 (everyone: kidney, diabetes, prostate) [S119, S125, S126] | bed with a moon and a toilet |
| 18 | Pee | (men) Weak flow, straining, or stopping and starting when peeing | (အမျိုးသားများ) ဆီးထွက်အား ပျော့တာ၊ ညှစ်ပြီး သွားရတာ ဒါမှမဟုတ် ရပ်လိုက် ပြန်ထွက်လိုက် ဖြစ်တာ | SIGN-URINE-01 [S125] | thin, weak stream |
| 19 | Pee | Foamy pee, again and again | ဆီးမှာ အမြှုပ်တွေ ခဏခဏ ထတာ | SIGN-URINE-01 [S121] | cup of pee with foam on top, like a freshly poured soft drink |
| 20 | Eyes, skin and swelling | The whites of the eyes, or the skin, look yellow | မျက်လုံးအဖြူသား ဒါမှမဟုတ် အသားအရေ ဝါနေတာ | urgent, today, then SIGN-LIVER-01 [S115] | eye with a yellow white part |
| 21 | Eyes, skin and swelling | Swelling of the feet, ankles, legs, hands, belly or face | ခြေထောက်၊ ခြေချင်းဝတ်၊ ခြေသလုံး၊ ပေါင်၊ လက်၊ ဗိုက် ဒါမှမဟုတ် မျက်နှာ ရောင်တာ | SIGN-SWELL-01 (follow-up checks blood-clot emergency and urgent signs) [S106, S119, S121, S178] | swollen ankle with a finger dent |
| 22 | Eyes, skin and swelling | Bruises or bleeding (gums, nose) without a reason, tiny red-purple spots on the skin, a mole or skin patch that changed, or a lump anywhere getting bigger | အကြောင်းရင်း မရှိဘဲ အညိုအမည်းစွဲတာ ဒါမှမဟုတ် သွေးထွက်တာ (သွားဖုံး၊ နှာခေါင်း)၊ အရေပြားမှာ အနီရောင် ခရမ်းရောင် အစက်သေးသေးလေးတွေ ထွက်တာ၊ မှဲ့ ဒါမှမဟုတ် အသားအရေအကွက် ပြောင်းလဲတာ၊ ဒါမှမဟုတ် ဘယ်နေရာမဆို အဖု ကြီးလာတာ | SIGN-SKIN-01 (bruising/bleeding/petechiae very urgent within 2 days; changing mole or growing lump urgent within 2 weeks) [S110, S111] | arm with unexplained bruise and tiny spots; magnifying glass over a dark mole |
| 23 | Whole body | Lost weight without trying, or lost appetite | ကြိုးစားတာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျတာ၊ ဒါမှမဟုတ် စားချင်စိတ် မရှိတာ | SIGN-WEIGHT-01 [S107, S110] | loose belt; an untouched plate |
| 24 | Whole body | Very thirsty all the time, peeing a lot, very tired | အမြဲ အရမ်း ရေငတ်တာ၊ ဆီး ခဏခဏ သွားတာ၊ အရမ်း ပင်ပန်းတာ | SIGN-SUGAR-01 [S126, S128] | person drinking a big glass; toilet; tired face |
| 25 | Whole body | A fever (feeling hot and shivery, or a high temperature) | ဖျားတာ (ကိုယ် ပူပြီး ချမ်းတုန်တာ ဒါမှမဟုတ် ကိုယ်အပူချိန် မြင့်တာ) | SIGN-FEVER-01 [S166, S181] | thermometer; person under a blanket |
| 26 | Whole body | After being in the heat: headache, dizziness, feeling sick, very weak, confused, hot skin, or fainting | အပူထဲမှာ နေပြီးနောက် — ခေါင်းကိုက်တာ၊ မူးတာ၊ ပျို့တာ၊ အရမ်း အားမရှိတာ၊ စိတ်ရှုပ်ထွေးတာ၊ ကိုယ် မီးလို ပူနေတာ ဒါမှမဟုတ် သတိလစ်တာ | SIGN-HEAT-01; if confused or not waking up, emergency now at once [S084, S182] | person sitting down under a hot sun, sweating |
| 27 | Whole body | Fainted or passed out | မေ့လဲသွားတာ ဒါမှမဟုတ် သတိလစ်သွားတာ | SIGN-FAINT-01 (follow-up checks 999 signs; otherwise see a doctor soon) [S180] | person lying down, someone checking on them |
| 28 | Whole body | (people on insulin or diabetes tablets) Low blood sugar: shaking, sweating, very hungry or confused | (အင်ဆူလင် ဒါမှမဟုတ် ဆီးချိုဆေးပြား သုံးသူများ) သွေးချို ကျတာ — တုန်တာ၊ ချွေးထွက်တာ၊ အရမ်း ဗိုက်ဆာတာ ဒါမှမဟုတ် စိတ်ရှုပ်ထွေးတာ | SIGN-SUGAR-02 [S127] | shaking hand next to a sugar meter and a sweet |
| 29 | Pregnancy | (pregnant, or gave birth in the last few weeks) A severe headache, trouble seeing, pain below the ribs, or sudden swelling of the face, hands or feet | (ကိုယ်ဝန်ရှိနေသူ ဒါမှမဟုတ် ပြီးခဲ့တဲ့ ရက်သတ္တပတ် အနည်းငယ်အတွင်း မွေးဖွားထားသူ) ပြင်းထန်တဲ့ ခေါင်းကိုက်တာ၊ အမြင် ပြဿနာ၊ နံရိုးအောက်မှာ နာတာ ဒါမှမဟုတ် မျက်နှာ၊ လက်၊ ခြေထောက် ရုတ်တရက် ရောင်တာ | urgent, get checked immediately, then SIGN-PREG-01 [S150, S151] | pregnant woman holding her head; a swollen hand |
| 30 | Private signs (optional) | (women) Unusual bleeding from the vagina: after the menopause, between periods, after sex, or very heavy periods | (အမျိုးသမီးများ) မိန်းမကိုယ်က ပုံမှန်မဟုတ်တဲ့ သွေးဆင်းတာ — သွေးဆုံးပြီးနောက်၊ ရာသီကြားရက်မှာ၊ လိင်ဆက်ဆံပြီးနောက် ဒါမှမဟုတ် ရာသီသွေး အရမ်းများတာ | SIGN-WOMEN-01 [S130, S131, S132, S133, S183, S184] | calendar with a red drop on an unusual day |
| 31 | Private signs (optional) | (women) A lump or other change in a breast or armpit | (အမျိုးသမီးများ) ရင်သား ဒါမှမဟုတ် ချိုင်းမှာ အဖု ဒါမှမဟုတ် တခြား ပြောင်းလဲမှု | SIGN-BREAST-01 [S129, S134] | simple outline of a breast with a small dot |
| 32 | Private signs (optional) | (women) Bloating, feeling full quickly, or lower belly pain often (several times a month) or that does not go away | (အမျိုးသမီးများ) တစ်လအတွင်း အကြိမ်များစွာ ဒါမှမဟုတ် မပျောက်ဘဲ ဗိုက်ပွတာ၊ မြန်မြန် ဗိုက်ပြည့်တာ ဒါမှမဟုတ် ဗိုက်အောက်ပိုင်း နာတာ | SIGN-WOMEN-02 [S129] | belly outline with a round swelling |
| 33 | Private signs (optional) | (men) Trouble getting or keeping an erection, again and again | (အမျိုးသားများ) လိင်တံ မတောင်တာ ဒါမှမဟုတ် ကြာကြာ မတောင်နိုင်တာ ခဏခဏ ဖြစ်တာ | SIGN-MEN-01 [S135, S136] | heart symbol with a blood-vessel line (no body picture) |
| 34 | Private signs (optional) | (men) A painless lump, swelling, or change in shape or feel of a testicle | (အမျိုးသားများ) ဝှေးစေ့မှာ နာကျင်မှု မရှိဘဲ အဖုထွက်တာ၊ ရောင်တာ ဒါမှမဟုတ် ပုံသဏ္ဌာန်၊ အထိအတွေ့ ပြောင်းလဲတာ | urgent, within 2 weeks, then SIGN-GENITAL-01 [S110] | simple shield icon (no body picture) |
| 35 | Private signs (optional) | Sores, blisters, warts or lumps on or around the private parts, or unusual discharge | လိင်အင်္ဂါ တစ်ဝိုက်မှာ အနာ၊ အရည်ကြည်ဖု၊ ကြွက်နို့ ဒါမှမဟုတ် အဖု၊ ဒါမှမဟုတ် ပုံမှန်မဟုတ်တဲ့ အရည်ထွက်တာ | SIGN-GENITAL-01 [S139, S140] | simple shield icon (no body picture) |
| 36 | Private signs (optional) | Prefer not to answer the private questions | ကိုယ်ရေးကိုယ်တာ မေးခွန်းတွေကို မဖြေလိုပါ | skips options 30–35; stores nothing | closed lock |
| 37 | — | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | no sign noticed; never read as "healthy" (see "Silent conditions") | green tick |

### SIGN-STROKE-01 — Stroke signs: when did they start
| Field | Value |
|---|---|
| Area | Warning signs: head and brain (stroke) |
| Purpose | signs |
| English | When did this start? Please answer even if it has already gone away. |
| Burmese | ဒီလက္ခဏာ ဘယ်တုန်းက စဖြစ်ခဲ့ပါသလဲ။ အခု ပျောက်သွားပြီ ဆိုရင်တောင် ဖြေပေးပါ။ (needs a native speaker's check) |
| Time window | from right now back to the past 7 days |
| Suggested cadence | opens immediately as a 1-tap timing check after SIGN-SCREEN-01 option 1, 2 or 3 |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. No age threshold: a stroke "is more likely to happen if you're older, but it can happen at any age" [S099]. Profile "stroke or mini-stroke": the same rule, never a lower level |
| Follow-up | — |
| Organ links | Brain: these are signs of a stroke or mini-stroke (TIA) (strong) [S099, S100, S101]. Blood Vessels: a TIA is caused by a short break in the blood supply to part of the brain (strong) [S100] |
| What it can lead to | A mini-stroke (TIA) gets better by itself within 24 hours, but it is a warning sign that a full stroke may follow soon [S100]. Stroke signs can stop after a short time, so people may think they are fine; they still need medical help straight away [S099]. In one US hospital study, adding the balance and eye signs to FAST cut the share of strokes missed from 14.1% to 4.4% [S102] |
| Warning rule | Options 1, 2 and 5: **emergency now**: call 192 or go to the nearest hospital now, do not drive yourself, and note the time the signs started (192: verify locally, needs a doctor's check [S114]) [S099, S100, S101]. Option 3: **urgent, today** ("make an urgent appointment with a GP") [S100]. Option 4: keep watching; any new sign is an emergency again [S099]. Option 5 is the bank's own safe choice: the sources give no level for an unknown time, but a TIA cannot be told apart from a stroke in the early stages [S100] (needs a doctor's check) |
| Replaces | — |
| Overlaps tracker | 20, 22, 23, 135, 136, 137, 138, 139 |
| Confidence | strong source |
| Sources | S099, S100, S101, S102, S114 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | It is happening now | အခု ဖြစ်နေတုန်းပါ | emergency now [S099, S101] | clock showing "now", red phone with 192 |
| 2 | It started in the last 24 hours, even if it has gone now | လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း စဖြစ်ခဲ့ပါတယ် (အခု ပျောက်သွားပြီ ဆိုရင်တောင်) | emergency now: signs in the last 24 hours, "even if they've now stopped" [S099, S100] | 24-hour clock, red phone with 192 |
| 3 | More than 24 hours ago; it went away and I did not see a doctor | ၂၄ နာရီထက် ပိုကြာခဲ့ပြီ၊ ပျောက်သွားပေမယ့် ဆရာဝန် မပြရသေးပါ | urgent, today [S100] | calendar, doctor with a clock |
| 4 | More than 24 hours ago, and a doctor has checked me | ၂၄ နာရီထက် ပိုကြာခဲ့ပြီ၊ ဆရာဝန် ပြပြီးပါပြီ | keep watching; follow the doctor's advice [S099] | doctor with a tick |
| 5 | I'm not sure | မသေချာပါ | treated as option 2 (bank's own safe choice) | question mark, red phone with 192 |

### SIGN-CHEST-01 — Chest pain or discomfort
| Field | Value |
|---|---|
| Area | Warning signs: chest (heart attack) |
| Purpose | signs |
| English | Is the chest pain or discomfort happening now, or did it happen in the last few hours? Then tick everything that is true about it. |
| Burmese | ရင်ဘတ် နာတာ ဒါမှမဟုတ် မသက်မသာ ဖြစ်တာ အခု ဖြစ်နေတုန်းလား၊ ဒါမှမဟုတ် လွန်ခဲ့တဲ့ နာရီအနည်းငယ်အတွင်း ဖြစ်ခဲ့တာလား။ ပြီးရင် ဒီနာကျင်မှုနဲ့ ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | now or the last few hours (part A); earlier in the past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 4 |
| Answer type | single choice (part A), then multiple choice (part B); option B9 clears the others |
| Range and unit | — |
| Options | see tables below |
| Applies to | everyone; no age threshold in the sources. **Women, older adults and people with diabetes (profile):** heart-attack signs can be different or mild; women more often have unusual tiredness and nausea or vomiting [S104], older adults more often breathlessness at rest or with little activity [S105], and silent or very mild heart attacks are more common in older adults and in people with diabetes [S105] (no numeric age is given). For these users the result adds: "Heart-attack signs can be mild and come and go. If you feel unusually tired, short of breath or sick and something feels wrong, call 192 even if you are not sure" [S105] |
| Follow-up | — |
| Organ links | Heart: these are signs of a heart attack (strong) [S103, S104, S105] |
| What it can lead to | A heart attack is an emergency [S103, S104]. Its symptoms can start slowly, be mild, and come and go over several hours [S105]. Things that raise the risk: smoking, high blood pressure, high cholesterol, a close relative who had a heart attack, diabetes and being overweight [S103] |
| Warning rule | **Emergency now** (192: verify locally, needs a doctor's check [S114]) when part A is option A1 and part B includes B1, B2, B3, B4 or B5 [S103, S104, S105]. **Urgent, today** when A1 with B6 or B7 only [S103]. A1 with only B8 or B9: **urgent, today**, plus "call 192 if it gets worse or if you are not sure": NHLBI says to call "even if you are not sure that you're having a heart attack" [S105] (this level is the bank's own mapping, needs a doctor's check). A2 (pain earlier in the week, now gone): **urgent, today**, and emergency now if it comes back (CDC: discomfort "that goes away and comes back" [S104]); no source gives a level for chest pain that has fully gone, so this is the bank's own (needs a doctor's check). The NHS also says to take a 300 mg aspirin while waiting if not allergic [S103]; the app does not show this until a doctor approves it (bleeding and allergy risk; open question) |
| Replaces | 226 (chest-tightness option) |
| Overlaps tracker | 1, 3, 6, 7, 11, 132, 134, 156 |
| Confidence | strong source |
| Sources | S103, S104, S105, S114 |

Part A: when

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | Now, or in the last few hours | အခု ဒါမှမဟုတ် လွန်ခဲ့တဲ့ နာရီအနည်းငယ်အတွင်း | part B decides the level | clock showing "now" |
| A2 | Earlier this week, and it has gone | ဒီအပတ်ထဲ စောစောက ဖြစ်ခဲ့ပြီး အခု ပျောက်သွားပါပြီ | urgent, today (bank's own) | calendar with a past day circled |

Part B: what is true about it

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | It feels tight, heavy, squeezing, or like pressure | တင်းကျပ်တာ၊ လေးလံတာ၊ ညှစ်ထားသလို ဒါမှမဟုတ် ဖိထားသလို ခံစားရပါတယ် | heart-attack sign; emergency now [S103, S104] | chest with a squeezing hand |
| B2 | The pain spreads to the arm, shoulder, neck, jaw or back | နာတာက လက်မောင်း၊ ပခုံး၊ လည်ပင်း၊ မေးရိုး ဒါမှမဟုတ် ကျောဘက်ကို ပျံ့သွားပါတယ် | emergency now [S103, S104] | body outline with arrows from the chest to the arm and jaw |
| B3 | It lasts more than a few minutes, or goes away and comes back | မိနစ်အနည်းငယ်ထက် ပိုကြာပါတယ်၊ ဒါမှမဟုတ် ပျောက်သွားပြီး ပြန်ဖြစ်ပါတယ် | emergency now [S104] | clock with a loop arrow |
| B4 | Very hard to breathe, gasping, or cannot get words out | အသက်ရှူရ အရမ်းခက်တယ်၊ အသက်ရှူမဝ ဖြစ်တယ်၊ ဒါမှမဟုတ် စကား မပြောနိုင်ဘူး | emergency now [S103] | person gasping |
| B5 | Cold sweat, feeling weak, light-headed or faint | ချွေးအေးတွေ ထွက်တယ်၊ အားမရှိဘူး၊ မူးဝေတယ် ဒါမှမဟုတ် မေ့လဲမလို ဖြစ်တယ် | heart-attack sign with chest discomfort; emergency now [S104, S105] | person sweating, about to faint |
| B6 | Feeling sick or vomiting | ပျို့တယ် ဒါမှမဟုတ် အန်တယ် | urgent, today [S103]; more common in women [S104] | person feeling sick |
| B7 | Heart racing, very slow, skipping or fluttering | နှလုံးခုန်တာ အရမ်းမြန်တာ၊ အရမ်းနှေးတာ၊ ကျော်သွားသလို ဒါမှမဟုတ် တဖျပ်ဖျပ် ဖြစ်တာ | urgent, today [S103] | heart with jagged lines |
| B8 | Burning, full or bloated, like indigestion | အစာမကြေသလို ရင်ပူတာ၊ ပြည့်တင်းတာ ဒါမှမဟုတ် ဗိုက်ပွတာ | can also be a heart-attack symptom [S103]; see the warning rule | chest with a small flame |
| B9 | None of these | ဒါတွေ တစ်ခုမှ မဟုတ်ပါ | see the warning rule | — |

### SIGN-BREATH-01 — Breathlessness and heart-failure signs
| Field | Value |
|---|---|
| Area | Warning signs: chest and breathing (heart failure) |
| Purpose | signs |
| English | About your breathing: tick everything that is true. |
| Burmese | သင့်ရဲ့ အသက်ရှူပုံနဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | right now and the past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 5 or 6 |
| Answer type | multiple choice (tick several); option 8 clears the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone; no age threshold in S106. **Heart failure in the profile:** the same levels; the NHS also lists sudden weight gain as urgent [S106], which the TREND weight entry should flag, but no source gives a number of kilograms (open question). **Older adults:** breathlessness at rest or with little activity can also be a heart-attack sign [S105]; if any chest discomfort, sweating or sickness comes with it, SIGN-CHEST-01 opens. **Asthma or COPD in the profile:** the same levels (no source gives different ones) |
| Follow-up | — |
| Organ links | Heart: these are signs of heart failure (strong) [S106] |
| What it can lead to | Heart-failure symptoms include being out of breath with everyday activities or when lying down, feeling very tired or light-headed, swelling of the feet, ankles, legs or belly, sudden weight gain, coughing at night and frothy pink phlegm [S106] |
| Warning rule | Options 1, 2: **emergency now** (192: verify locally, needs a doctor's check [S114]) [S103, S106]. Options 3, 4, 5, 6: **urgent, today** [S103, S106]. Option 7: **see a doctor soon** (any heart-failure symptom) [S106]; a cough of 2 weeks or more also opens SIGN-COUGH-01. Option 8 after ticking SIGN-SCREEN-01 option 6: **see a doctor soon** [S106] |
| Replaces | — |
| Overlaps tracker | 2, 12, 32, 33, 34, 42, 133 |
| Confidence | strong source |
| Sources | S103, S105, S106, S114 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Very hard to breathe now: gasping, choking, or cannot get words out | အခု အသက်ရှူရ အရမ်းခက်နေတယ် — အသက်ရှူမဝ၊ လည်ချောင်းဆို့သလို ဒါမှမဟုတ် စကား မပြောနိုင်ဘူး | emergency now [S103, S106] | person gasping, hand at the throat |
| 2 | Lips, skin, palms or gums look blue, grey or very pale | နှုတ်ခမ်း၊ အသားအရေ၊ လက်ဖဝါး ဒါမှမဟုတ် သွားဖုံး ပြာနေတာ၊ မီးခိုးရောင် ဒါမှမဟုတ် အရမ်း ဖြူဖျော့နေတာ | emergency now (on brown skin, check palms, soles or gums [S103, S106]) | face with blue-grey lips; palm and gums |
| 3 | Out of breath when lying down | လှဲလိုက်ရင် အသက်ရှူ ကျပ်တယ် | urgent, today [S106] | person propped up on several pillows |
| 4 | Out of breath with everyday activities, such as walking around the house or getting dressed | အိမ်ထဲ လမ်းလျှောက်တာ၊ အဝတ်လဲတာလို နေ့စဉ် လုပ်ရိုးလုပ်စဉ်တွေမှာတောင် မောတယ် | urgent, today [S106] | person stopping to breathe while getting dressed |
| 5 | Suddenly more out of breath than usual | ပုံမှန်ထက် ရုတ်တရက် ပိုမောလာတယ် | urgent, today [S103] | person breathing hard, upward arrow |
| 6 | Coughing up frothy pink phlegm | အမြှုပ်ထနေတဲ့ ပန်းရောင် သလိပ် ချောင်းဆိုးထွက်တယ် | urgent, today [S106] | cloth with pink froth |
| 7 | Coughing at night | ညဘက် ချောင်းဆိုးတယ် | see a doctor soon [S106] | person coughing in bed, moon |
| 8 | None of these | ဒါတွေ တစ်ခုမှ မဟုတ်ပါ | see the warning rule | — |

### SIGN-COUGH-01 — Long cough or coughing up blood (TB and lung signs)
| Field | Value |
|---|---|
| Area | Warning signs: chest and breathing (TB, lung) |
| Purpose | signs |
| English | How long have you had this cough? Then: do you also have any of these? Tick all that apply. |
| Burmese | ဒီချောင်းဆိုးတာ ဘယ်လောက် ကြာပြီလဲ။ ပြီးရင် — အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိသေးလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | since the cough started (part A); the past 7 days (part B) |
| Suggested cadence | only after SIGN-SCREEN-01 option 7; asked again the next week while a cough under 2 weeks goes on |
| Answer type | single choice (part A), then multiple choice (part B), plus a 1-tap emergency follow-up if B1 is ticked; option B9 clears the others |
| Range and unit | — |
| Options | see tables below |
| Applies to | everyone 18+ (the Myanmar TB programme screens people over 15 [S108]). **Higher TB risk in the profile** (diabetes, HIV, tobacco use, harmful drinking) [S107]; smoking about doubles the chance of TB [S054]: the same levels, but the result names the risk. **Age 40 and over:** the NICE lung rules below apply; "ever smoked" comes from the profile (smoking now or in the past) [S110] |
| Follow-up | If B1 (`Coughing up blood`) is ticked: "Did you cough up more than a few spots or streaks of blood, OR do you also have trouble breathing, a very fast heartbeat, or pain in your chest or upper back?" / "သွေး အစက်အနည်းငယ်ထက် ပိုများများ ချောင်းဆိုးထွက်တာလား၊ ဒါမှမဟုတ် အသက်ရှူ ခက်တာ၊ နှလုံးခုန် အရမ်းမြန်တာ၊ ရင်ဘတ် ဒါမှမဟုတ် ကျောအပေါ်ပိုင်း နာတာ ရှိပါသလား။" Options: Yes (ရှိပါတယ်) → **emergency now** [S175]; No (မရှိပါ) → **urgent, today** [S175]; I'm not sure (မသေချာပါ) → **emergency now** (bank's safe choice, needs a doctor's check). Picture: cloth with bright blood next to red phone with 192 |
| Organ links | Lungs: a long cough, coughing blood, fever, night sweats and weight loss are signs of TB (strong) [S107]; coughing blood and the other chest signs at 40+ are lung-cancer referral signs (strong) [S110]; coughing blood can also be a blood clot in the lungs or airway infection [S175] |
| What it can lead to | Coughing up blood can be a sign of an airway infection, TB, a blood clot in the lungs, or lung cancer, and needs prompt checking [S175]. TB symptoms can be mild for many months, so it is easy to pass TB to others without knowing [S107]. Early treatment helps recovery and stops the spread [S107]. Myanmar has one of the highest TB burdens: 558 new cases per 100,000 people in 2023 [S109] |
| Warning rule | B1 (coughing up blood): follow-up "Yes" or "I'm not sure" (more than a few spots/streaks, or trouble breathing, very fast heartbeat, chest or upper-back pain): **emergency now** (192: verify locally, needs a doctor's check [S114]) [S175]. B1 follow-up "No" (a few small spots, flecks or streaks only): **urgent, today** at any adult age [S175]; age 40+ also gets the NICE lung-cancer check layer [S110]. A2 (2 weeks or more): **see a doctor soon** and ask for a TB check: the Myanmar TB programme uses "cough more than two weeks" to pick people for chest X-ray and sputum tests [S108] (a programme study, reasonable); WHO says to seek medical attention for a prolonged cough, fever and unexplained weight loss, without giving a number of weeks [S107]. Age 40+: NICE offers an urgent chest X-ray for 2 or more unexplained symptoms from cough, tiredness, shortness of breath, chest pain, weight loss and loss of appetite, or 1 or more if the person has ever smoked [S110]. The cough itself counts as one, so: cough with 1 or more of B4, B5, B6, B7 or loss of appetite (SIGN-WEIGHT-01) → **urgent, within 2 weeks**; ever smoked (profile) with A2 or A3 → **urgent, within 2 weeks** even with nothing in part B [S110]. Applying the smoker rule only to a cough of 2 weeks or more when the cough is the only symptom is the bank's own reading of "unexplained" (a short cough with a cold has an explanation) and needs a doctor's check. B2 with B4, or B3, with any cough: **see a doctor soon** [S107]. B8 with any cough: **see a doctor soon**: people living with someone who has TB are checked first [S108]. A1 with nothing in part B: keep watching; asked again next week. A3: as A1, but any part-B sign gives "see a doctor soon". Frothy pink phlegm belongs to SIGN-BREATH-01 (urgent) [S106] |
| Replaces | — |
| Overlaps tracker | 29, 30, 36 |
| Confidence | reasonable |
| Sources | S054, S106, S107, S108, S109, S110, S114, S175 |

Part A: how long

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | Less than 2 weeks | ၂ ပတ် မပြည့်သေးပါ | keep watching unless part B says otherwise | calendar with under 2 weeks shaded |
| A2 | 2 weeks or more | ၂ ပတ် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာပါပြီ | see a doctor soon, ask for a TB check [S107, S108] | calendar with 2 full weeks shaded |
| A3 | I'm not sure | မသေချာပါ | see the warning rule | question mark |

Part B: other signs

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | Coughing up blood | ချောင်းဆိုးရင် သွေးပါလာတယ် | urgent, today (or emergency now via follow-up) [S175, S110] | cloth with a drop of blood |
| B2 | Fever | ဖျားတယ် | TB sign [S107] | thermometer |
| B3 | Sweating a lot at night | ညဘက် ချွေး အများကြီး ထွက်တယ် | TB sign [S107] | wet pillow, moon |
| B4 | Losing weight without trying | ကြိုးစားတာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျတယ် | TB sign [S107]; lung sign at 40+ [S110] | loose belt |
| B5 | Chest pain | ရင်ဘတ် နာတယ် | TB sign [S107]; lung sign at 40+ [S110]; if tight or squeezing, SIGN-CHEST-01 | hand on the chest |
| B6 | Very tired or weak | အရမ်း ပင်ပန်းတယ်၊ အားမရှိဘူး | TB sign [S107]; lung sign at 40+ [S110] | person slumped in a chair |
| B7 | Short of breath | အသက်ရှူ မဝဘူး | lung sign at 40+ [S110]; also opens SIGN-BREATH-01 | person breathing hard |
| B8 | Someone I live with has TB | အတူနေတဲ့သူ တစ်ယောက်ယောက်မှာ တီဘီ ရှိပါတယ် | TB contacts are checked first [S108] | house with two people, one coughing |
| B9 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | see the warning rule | — |

### SIGN-MOUTH-01 — Mouth and gum signs
| Field | Value |
|---|---|
| Area | Warning signs: mouth (mouth cancer, oral submucous fibrosis, gum disease) |
| Purpose | signs |
| English | What did you notice in your mouth? Tick all that apply. If you can, look inside your mouth with a mirror in good light. |
| Burmese | ပါးစပ်ထဲမှာ ဘာတွေ သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ ဖြစ်နိုင်ရင် အလင်းကောင်းကောင်းမှာ မှန်နဲ့ ပါးစပ်ထဲကို ကြည့်ပါ။ (needs a native speaker's check) |
| Time window | past 7 days, and how long each sign has been there |
| Suggested cadence | only after SIGN-SCREEN-01 option 8 or 9; the later design may prompt betel chewers and smokers to look in a mirror monthly |
| Answer type | multiple choice (tick several), with a follow-up single choice for option 1; option 9 clears the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. **Betel quid or smoking, now or in the past (profile):** shown with more prominence: smoking, chewing tobacco, betel nut and paan raise the risk of mouth cancer [S112]; betel quid without tobacco also causes mouth cancer [S048]; in one Yangon township, pre-cancer changes in the mouth were found in 8.5% of chewers against 0.4% of non-chewers [S047]. Options 6 and 7 (signs of oral submucous fibrosis) are shown only to people who chew or chewed betel quid [S113]. No age threshold in S110 or S112 for mouth signs |
| Follow-up | If option 1: "How long has the sore been there?" / "ဒီအနာ ဘယ်လောက် ကြာပြီလဲ။" Options: Less than 3 weeks (၃ ပတ် မပြည့်သေးပါ) — keep watching, asked again next week; 3 weeks or more (၃ ပတ် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာပါပြီ) — urgent, within 2 weeks [S110, S112]; I don't know (မသိပါ) — see a doctor or dentist soon (bank's own safe choice). Picture: calendar with 3 weeks marked |
| Organ links | Mouth, gums and teeth are not among the 16 organs, so mouth cancer and oral submucous fibrosis have no organ link (open question). Pancreas: gum disease and diabetes affect each other (weak) [S081] |
| What it can lead to | Mouth cancer can affect the gums, tongue, inside of the cheeks and lips [S112]; white patches may be early symptoms [S112]. Oral submucous fibrosis is a scarring of the inside of the mouth, mainly caused by chewing betel nut in Asia, and it can turn into cancer [S113]. Gum disease shows as bleeding or swollen gums; when severe, teeth can become loose and fall out; poor oral hygiene and tobacco are its main risk factors [S081] |
| Warning rule | Option 1 for 3 weeks or more: **urgent, within 2 weeks** (any age) [S110, S112]. Options 2 and 4: **urgent, within 2 weeks**: NICE advises an urgent check by a dentist for a red or red-and-white patch or a lump in the mouth or on the lip [S110]; the result says "see a dentist or doctor". Options 3 and 5: **see a doctor soon** (a dentist can also help) [S112]. Options 6 and 7: **see a doctor soon** (the review gives no level; the bank's own, needs a doctor's check) [S113]. Option 8: keep watching; brush twice a day with fluoride toothpaste [S081], and see a dentist if it goes on (the source gives no level; bank's own). After a fever in the past week, option 8 opens SIGN-FEVER-01, because bleeding gums after dengue fever need care right away [S166]. If bleeding gums occur without fever and with unexplained bruises or bleeding, SIGN-SKIN-01 opens (**very urgent, within 2 days** [S110]) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S047, S048, S081, S110, S112, S113, S166 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | A sore (ulcer) in the mouth | ပါးစပ်ထဲမှာ အနာပေါက်တာ | see the follow-up; 3 weeks or more → urgent, within 2 weeks [S110, S112] | open mouth with a small round sore |
| 2 | A red patch, or a patch that is red and white | အနီကွက်၊ ဒါမှမဟုတ် အနီနဲ့ အဖြူ ရောနေတဲ့ အကွက် | urgent, within 2 weeks [S110] | inside of the cheek with a red-and-white patch |
| 3 | A white patch | အဖြူကွက် | see a doctor soon [S112] | tongue with a white patch |
| 4 | A lump inside the mouth or on the lip | ပါးစပ်ထဲ ဒါမှမဟုတ် နှုတ်ခမ်းပေါ်မှာ အဖု | urgent, within 2 weeks [S110] | lip with a small lump |
| 5 | Pain in the mouth that is not going away | မပျောက်တဲ့ ပါးစပ်ထဲ နာကျင်မှု | see a doctor soon [S112] | face with a hand on the cheek |
| 6 | Strong burning in the mouth when eating spicy food | အစပ်စားရင် ပါးစပ်ထဲ အရမ်း ပူစပ်ပူလောင် ဖြစ်တယ် | see a doctor soon (bank's level) [S113] | chilli next to a mouth with small flames |
| 7 | I cannot open my mouth as wide as before | ပါးစပ်ကို အရင်လောက် ကျယ်ကျယ် မဟနိုင်တော့ဘူး | see a doctor soon (bank's level) [S113] | mouth opening only a little, a finger-width marker |
| 8 | Bleeding or swollen gums | သွားဖုံး သွေးထွက်တာ ဒါမှမဟုတ် ရောင်တာ | gum-disease sign; keep watching [S081] | gums with a red drop |
| 9 | I'm not sure | မသေချာပါ | asked again next week | question mark |

### SIGN-THROAT-01 — Swallowing, hoarse voice, lump in the neck
| Field | Value |
|---|---|
| Area | Warning signs: throat and neck |
| Purpose | signs |
| English | Which of these did you notice? Tick all that apply. |
| Burmese | အောက်ပါအရာတွေထဲက ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days, for signs that have not gone away |
| Suggested cadence | only after SIGN-SCREEN-01 option 10 |
| Answer type | multiple choice (tick several); option 5 clears the others |
| Range and unit | — |
| Options | see table below. NICE uses "persistent" without a fixed number of days ("beyond a period that would normally be associated with self-limiting problems") [S111]; the wording "does not go away" follows the NHS [S112] |
| Applies to | everyone; age thresholds from the profile: 45+ for a hoarse voice [S110], 55+ for weight loss with heartburn, indigestion or upper belly pain [S110]. Trouble swallowing and a lump in the neck have no age threshold [S110] |
| Follow-up | — |
| Organ links | Stomach: weight loss with upper belly pain, reflux or indigestion at 55+ is a referral sign for cancer of the oesophagus and stomach (moderate; the oesophagus is not among the 16 organs) [S110]. The throat, voice box and neck are not among the 16 organs (open question) |
| What it can lead to | Trouble swallowing, a hoarse voice that does not go away and a lump in the neck can be signs of cancers of the mouth, throat, voice box or food pipe [S110, S112]. These signs have many other causes; a doctor can check them |
| Warning rule | Option 1: **urgent, within 2 weeks** at any age (NICE suspected cancer pathway referral for trouble swallowing) [S110]. Option 3: **urgent, within 2 weeks** at any age (a lump in the neck that does not go away) [S110]. Option 2: age 45+ **urgent, within 2 weeks** [S110]; under 45 **see a doctor soon** [S112]. Option 4: age 55+ **urgent, within 2 weeks** [S110]; under 55 opens SIGN-WEIGHT-01 |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S110, S111, S112 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Food gets stuck, or it is hard to swallow | အစာ တစ်နေတာ၊ ဒါမှမဟုတ် မျိုချရ ခက်တာ | urgent, within 2 weeks [S110] | throat outline with food stuck halfway |
| 2 | A hoarse or croaky voice that does not go away | မပျောက်တဲ့ အသံဝင်တာ ဒါမှမဟုတ် အသံ အက်ကွဲတာ | 45+ urgent within 2 weeks; under 45 see a doctor soon [S110, S112] | person speaking with a broken sound line |
| 3 | A lump in the neck that does not go away | မပျောက်တဲ့ လည်ပင်းက အဖု | urgent, within 2 weeks [S110] | hand on a lump at the side of the neck |
| 4 | Losing weight, with heartburn, indigestion or pain in the upper belly | ရင်ပူတာ၊ အစာမကြေတာ ဒါမှမဟုတ် ဗိုက်အပေါ်ပိုင်း နာတာနဲ့အတူ ကိုယ်အလေးချိန် ကျတာ | 55+ urgent within 2 weeks [S110] | loose belt and a hand on the upper belly |
| 5 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-BOWEL-01 — Blood in vomit or poo, change in poo
| Field | Value |
|---|---|
| Area | Warning signs: stomach and bowel |
| Purpose | signs |
| English | What did you notice? Tick all that apply. |
| Burmese | ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days; option 4 asks about a change that has not gone back to normal |
| Suggested cadence | only after SIGN-SCREEN-01 option 11, 12 or 13 |
| Answer type | multiple choice (tick several), with short 1-tap follow-ups for options 1 and 3; option 9 clears the others |
| Range and unit | — |
| Options | see tables below |
| Applies to | everyone; age thresholds from the profile: 40+, under 50 and 50+ for the NICE bowel rules [S110]. **Profile cirrhosis:** vomiting blood and black poo are emergencies in the NHS's own words [S116]. **Profile painkillers most days, stomach ulcer, or blood thinner:** NSAIDs can cause bleeding in the stomach [S075]; the same level. **Pregnant (profile or GATE-PREG-01):** see warning rule for belly pain (option 6) [S177]. **Pregnancy unknown** for a woman: if option 6 (`belly pain`) is ticked with non-emergency options (such as option 4), add "if you are pregnant with belly pain, get checked urgently today [S177]" (bank's own) |
| Follow-up | (a) If option 1 (`Vomiting blood`): "Are you still vomiting blood, OR do you feel unwell, confused, faint or dizzy, breathing fast, cold/clammy, or have belly pain or black poo?" / "အခုထိ သွေးအန်နေတုန်းလား၊ ဒါမှမဟုတ် နေမကောင်းသလို၊ စိတ်ရှုပ်ထွေးတာ၊ မူးဝေတာ၊ အသက်ရှူ မြန်တာ၊ ချွေးအေးထွက် ဖြူဖျော့တာ၊ ဗိုက်နာတာ ဒါမှမဟုတ် ဝမ်းမည်းသွားတာ ရှိပါသလား။" Yes / No / I'm not sure [S179]. (b) If option 3 (`Red blood in or on the poo`): "How much blood, or does it look dark red or with diarrhoea?" / "သွေး ဘယ်လောက် များပါသလဲ၊ ဒါမှမဟုတ် အနီရင့်ရောင်လား၊ ဝမ်းလျှောတာနဲ့ တွဲနေတာလား။" Choices: (1) A lot of blood, large clots, or bleeding that does not stop (သွေး အများကြီး၊ သွေးခဲကြီးတွေ ဒါမှမဟုတ် သွေးမတိတ်တာ) → **emergency now** [S176]; (2) Dark red blood, or blood with diarrhoea (အနီရင့်ရောင် သွေး၊ ဒါမှမဟုတ် ဝမ်းလျှောတာနဲ့ သွေးပါတာ) → **urgent, today** [S176]; (3) Small spots or streaks only (အစက်အနည်းငယ် ဒါမှမဟုတ် အစင်းလေးတွေပဲ) → age/FIT rules [S110, S176]; (4) I'm not sure (မသေချာပါ) → **urgent, today** (bank's safe choice, needs a doctor's check). Picture: toilet with spots vs heavy clots |
| Organ links | Stomach: vomiting blood, green/coffee-ground vomit, and black tar-like poo are signs of bleeding or emergency stomach problems, for example from NSAID painkillers (strong) [S075, S177, S179]. Liver: in cirrhosis, vomiting blood or black poo are emergencies (strong) [S116]. Intestine: blood in the poo, a change in bowel habit, and being unable to poo or fart with belly pain are bowel emergency or referral signs (strong) [S110, S176, S177] |
| What it can lead to | Sudden severe belly pain, green or coffee-ground vomit, or not being able to poo or fart can be a serious emergency [S177]. Bleeding in the stomach is a serious side effect of NSAID painkillers, more likely at high doses or with long use [S075]. Blood in the poo, or a change in bowel habit, can be a sign of bowel cancer; it has many other causes, and a doctor can arrange a simple stool test (FIT) to guide next steps [S110, S176] |
| Warning rule | Option 7 (`Sudden, severe pain in the belly, green or coffee-ground vomit, or cannot poo or fart at all`): **emergency now** (192: verify locally, needs a doctor's check [S114]) [S177]. Option 1 (`Vomiting blood`): **emergency now** if follow-up (a) is "Yes" or "I'm not sure", or with cirrhosis [S116], dengue fever [S166], or belly pain [S177] [S179]; if stopped vomiting blood and no other symptoms (follow-up a = "No"): **urgent, today** [S179]. Option 2 (`Black, sticky tar-like poo`): **emergency now** if with cirrhosis in the profile [S116], belly pain (option 6 or 7) [S177], or vomiting blood [S179]; otherwise **urgent, today** [S075, S176]. Option 3 (`Red blood in or on the poo`): follow-up (b1) heavy/non-stop/large clots → **emergency now** [S176]; (b2) dark red or bloody diarrhoea, or (b4) not sure → **urgent, today** [S176]; (b3) small spots/streaks → **see a doctor soon** and ask for a FIT stool test (NICE NG12 `1.3.1` applies to 50+ rectal bleeding and under-50 rectal bleeding with belly pain or weight loss; NHS `S176` advises seeing a GP for blood in poo for 3 weeks or any ongoing bleeding — giving all branches of `1.3.1` the same FIT stool-test pathway at **see a doctor soon**) [S110, S176]; after a fever in the past week, opens SIGN-FEVER-01 [S166]. Option 4 (`Change in poo`): **see a doctor soon** and ask for a FIT stool test (`1.3.1` at any adult age, plus `40+` weight loss + belly pain [S110]; 60+ weight loss + diarrhoea/vomiting/pain also opens SIGN-WEIGHT-01 for `1.2.5` [S110]). Option 8 (`Unexplained lump or unhealed sore around the bottom/anus`): **urgent, within 2 weeks** (NICE `1.3.6` [S110]; bank's mapping). Option 5: opens SIGN-LIVER-01 [S115]. Option 6 (`belly pain`) with non-emergency options (such as option 4) when **pregnant** (profile or GATE-PREG-01): **urgent, today** (NHS stomach ache: `"You have a stomach ache and: ... you're pregnant"` → urgent advice [S177]; pregnancy unknown adds urgent check guidance) |
| Replaces | 192 (in part: sudden, severe belly pain [S177]) |
| Overlaps tracker | 73, 74, 94, 98, 99 |
| Confidence | needs a doctor's check |
| Sources | S075, S110, S114, S115, S116, S166, S176, S177, S179 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Vomiting blood | သွေးအန်တာ | emergency now if active/with danger signs or cirrhosis; urgent today if stopped alone [S116, S166, S179] | bowl with red vomit |
| 2 | Poo that is black, sticky and like tar | မည်းပြီး ကတ္တရာလို စေးကပ်နေတဲ့ ဝမ်း | urgent today; emergency now with cirrhosis, belly pain or vomiting blood [S075, S116, S176, S177, S179] | black, shiny stool shape |
| 3 | Red blood in or on the poo | ဝမ်းထဲမှာ ဒါမှမဟုတ် ဝမ်းပေါ်မှာ သွေးနီ ပါတာ | follow-up checks emergency heavy bleeding / urgent dark-red / FIT stool test [S110, S176] | toilet with a red drop |
| 4 | My poo has changed and has not gone back to normal (looser, harder, more often or less often) | ဝမ်းသွားပုံ ပြောင်းလဲသွားပြီး ပုံမှန် ပြန်မဖြစ်တော့ပါ (ပိုပျော့တာ၊ ပိုမာတာ၊ ပိုခဏခဏ သွားရတာ ဒါမှမဟုတ် ပိုနည်းတာ) | see a doctor soon, FIT stool test [S110] | calendar with arrows up and down next to a toilet |
| 5 | Pale, clay-coloured poo | ဖျော့ဖျော့ မြေစေးရောင် ဝမ်း | opens SIGN-LIVER-01 [S115] | pale grey stool shape |
| 6 | Belly pain together with any of the above | အပေါ်က တစ်ခုခုနဲ့အတူ ဗိုက်နာတာ | raises bleeding/black-poo urgency, urgent today in pregnancy, and triggers FIT testing [S110, S177, S179] | hand on the belly |
| 7 | Sudden, severe belly pain, green or coffee-ground vomit, or cannot poo or fart at all | ဗိုက်ထဲ ရုတ်တရက် ပြင်းပြင်းထန်ထန် နာတာ၊ အန်ဖတ် အစိမ်းရောင် ဒါမှမဟုတ် ကော်ဖီအမှုန့်လို ဖြစ်တာ၊ ဒါမှမဟုတ် ဝမ်းလည်း မသွားနိုင် လေလည်း မလည်နိုင်တာ | emergency now [S177] | person holding belly in sudden pain; red phone with 192 |
| 8 | A lump or sore around the bottom (anus) that does not go away | စအိုတစ်ဝိုက်မှာ မပျောက်တဲ့ အဖု ဒါမှမဟုတ် အနာ | urgent, within 2 weeks [S110] | simple shield icon (no body picture) |
| 9 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-URINE-01 — Pee signs
| Field | Value |
|---|---|
| Area | Warning signs: pee (bladder, kidney, prostate) |
| Purpose | signs |
| English | About your pee: tick everything that is true. |
| Burmese | သင့်ရဲ့ ဆီးနဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days, including now |
| Suggested cadence | only after SIGN-SCREEN-01 option 14, 15, 16, 17, 18 or 19, or SIGN-FEVER-01 B10, or SIGN-GENITAL-01 option 7 |
| Answer type | multiple choice (tick several), with a 1-tap follow-up if option 4 is ticked; option 10 clears the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone, with these versions. Option 1 for women carries "not during a period" (it may not be blood when it happens during a period, after eating beetroot, with some new medicines, or when the bleeding is from the bottom or the vagina [S123]). Option 5 men only (enlarged prostate, common over 50 [S125]). Option 6: everyone as a kidney [S119] and diabetes [S126] sign, plus prostate in men [S125]; the profile's night-urination answer (0/1/2+) for men is the baseline, so the app compares, never re-asks. **Pain or burning (option 2):** the level depends on age, sex, pregnancy, breastfeeding, diabetes, weakened immunity (HIV in the profile) and repeated infections, all known from the profile [S124]; **pregnancy unknown or "prefer not to answer":** never assume not pregnant — option 2 uses the safer **urgent, today** level (bank's safe choice, needs a doctor's check [S124]). **65 and over:** acute kidney injury (option 3) is more common [S122] |
| Follow-up | If option 4 (`I cannot pee at all`) is ticked: "Do you also have stomach or lower belly pain?" / "ဗိုက်နာတာ ဒါမှမဟုတ် ဆီးစပ်နာတာ ရှိပါသလား။" Yes / I'm not sure → **emergency now** [S177]; No → **urgent, today** [S125]. Picture: hand on lower belly |
| Organ links | Bladder: blood in the pee and repeated urine infections at 60+ are bladder-cancer referral signs; burning is a urine-infection sign (strong) [S110, S123, S124]. Kidney: blood in the pee can come from the kidney (cancer, stones); back pain under the ribs with fever can be a kidney infection; peeing much less can be acute kidney injury; foamy pee can be an early sign of protein leaking from the kidneys (strong for the NHS signs; moderate for foamy pee) [S110, S121, S122, S123, S124]. Prostate: weak flow, straining and getting up at night are signs of an enlarged prostate (strong) [S125] |
| What it can lead to | Blood in the pee must be checked because it can be a sign of cancer, which may be easier to treat when found early; common causes are urine infections, kidney stones and an enlarged prostate [S123]. A urine infection can spread to the kidneys and lead to sepsis if not treated [S124]. Acute kidney injury is serious and can be life-threatening if not treated [S122]. An enlarged prostate is very common, is not caused by prostate cancer and does not raise its risk [S125] |
| Warning rule | Option 9: **emergency now** (192: verify locally, needs a doctor's check [S124, S114]). Option 4 with stomach/belly pain (follow-up Yes or I'm not sure): **emergency now** [S177]; Option 4 without belly pain: **urgent, today** [S125]. Option 1: **urgent, today**, at any age, "even if there's only a small amount or you're not sure it's blood" [S123] (NICE adds a cancer referral at 45+ [S110]; the level is already urgent). Option 3: **urgent, today** [S122]. Option 2: **urgent, today** if 65+, a man, diabetes, pregnant, pregnancy unknown/"prefer not to answer" (safe fallback), weakened immune system (such as HIV), using a catheter, symptoms getting worse quickly or not better within 2 days, pain in the lower tummy, very low temperature below 36°C, or with option 1 or 8, or repeated urine infections (2 within 6 months or 3 within 12 months, from the profile or repeated check-ins) [S124]; **see a doctor soon** if breastfeeding (18–64, NHS "See a GP" rather than pharmacist [S124]); women 18–64 who are not pregnant or breastfeeding and have none of these: **see a doctor or health worker soon** (the NHS says "see a pharmacist"; the bank maps this to a doctor or health worker in Myanmar, needs a doctor's check) [S124]; 60+ with urine infections that keep coming back: also **see a doctor soon** for a bladder check (NICE non-urgent referral) [S110]. Options 5 and 6: **see a doctor soon** [S125]. Option 7: **see a doctor soon** and ask for a urine test (a patient organisation, not a guideline: reasonable) [S121]. Option 8 (fever/shivering + back pain under the ribs together, or entered from SIGN-FEVER-01 B10 with a fever): **urgent, today** (possible kidney infection [S124]; avoids looping back without urgency); fever alone opens SIGN-FEVER-01; back pain alone has no level in the opened sources (keep watching; open question) |
| Replaces | — |
| Overlaps tracker | 49, 50, 51, 54, 127, 128, 130, 150 |
| Confidence | strong source |
| Sources | S110, S114, S119, S121, S122, S123, S124, S125, S126, S177 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Blood in my pee: pink, red or dark brown | ဆီးထဲ သွေးပါတာ — ပန်းရောင်၊ အနီ ဒါမှမဟုတ် အညိုရင့် | urgent, today [S123] | three small cups: pink, red, dark brown |
| 2 | Pain or burning when I pee | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ | possible urine infection; level by group [S124] | toilet with a small flame |
| 3 | Peeing much less than usual | ပုံမှန်ထက် ဆီး အများကြီး နည်းသွားတာ | urgent, today [S122] | almost empty cup |
| 4 | I cannot pee at all | ဆီး လုံးဝ မသွားနိုင်တာ | urgent, today; emergency now with belly pain [S125, S177] | empty cup with a cross |
| 5 | (men) Weak flow, straining, or stopping and starting | (အမျိုးသားများ) ဆီးထွက်အား ပျော့တာ၊ ညှစ်ပြီး သွားရတာ ဒါမှမဟုတ် ရပ်လိုက် ပြန်ထွက်လိုက် ဖြစ်တာ | see a doctor soon [S125] | thin, broken stream |
| 6 | Getting up at night to pee more often than before | ညဘက် ဆီးသွားဖို့ အရင်ကထက် ပိုခဏခဏ ထရတာ | see a doctor soon [S125, S119, S126] | bed with a moon and a toilet |
| 7 | Foamy pee (lots of bubbles), again and again | ဆီးမှာ အမြှုပ်တွေ အများကြီး ထတာ၊ ခဏခဏ ဖြစ်တာ | see a doctor soon, urine test [S121] | cup with foam on top |
| 8 | Fever, shivering, pain in the lower belly, or pain in the back just under the ribs | ဖျားတာ၊ ချမ်းတုန်တာ၊ ဗိုက်အောက်ပိုင်း နာတာ ဒါမှမဟုတ် နံရိုးအောက် ကျောဘက်မှာ နာတာ | with option 2, or fever + back pain under ribs: urgent, today [S124] | thermometer; hand on the lower back |
| 9 | Confused, very drowsy, or finding it hard to speak | စိတ်ရှုပ်ထွေးတာ၊ အရမ်း အိပ်ငိုက်တာ ဒါမှမဟုတ် စကားပြောရ ခက်တာ | emergency now [S124] | person looking dazed, red phone with 192 |
| 10 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-LIVER-01 — Yellow eyes or skin (jaundice)
| Field | Value |
|---|---|
| Area | Warning signs: eyes and skin (liver) |
| Purpose | signs |
| English | Look at the white part of your eyes in daylight. Tick everything that is true. |
| Burmese | နေ့အလင်းရောင်မှာ မျက်လုံးအဖြူသားကို ကြည့်ပါ။ ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | right now and the past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 20, or SIGN-BOWEL-01 option 5 |
| Answer type | multiple choice (tick several); option 8 clears the others |
| Range and unit | — |
| Options | see table below. On brown skin, yellow skin is harder to see, but the whites of the eyes look yellow [S115], hence the eye picture first |
| Applies to | everyone; no age threshold for the urgent level [S115]. Age 40+: NICE also lists jaundice as a pancreatic-cancer referral sign [S110] (the level is already urgent). **Profile cirrhosis, fatty liver, or hepatitis B or C:** the NHS lists for people with cirrhosis: yellow eyes or skin, more breathless, swollen belly or legs → urgent; vomiting blood, very dark or black poo, sudden confusion or slurred speech → emergency [S116] |
| Follow-up | — |
| Organ links | Liver: yellow eyes or skin can be a sign of liver disease (strong) [S115, S116, S117]. Pancreas: at 40+, jaundice is a pancreatic-cancer referral sign (strong) [S110] |
| What it can lead to | Yellow eyes or skin can be a sign of something serious, such as liver disease, and need urgent medical help [S115]. **Liver damage is often silent:** many people with cirrhosis have no symptoms early on [S116], and most people newly infected with hepatitis B have no symptoms [S117]; hepatitis B can become long-lasting and lead to cirrhosis and liver cancer [S117]. In Myanmar's 2015 national survey, 6.5% of the general population had hepatitis B [S118]. So a "no" here says nothing about liver health: the result suggests a hepatitis B blood test for anyone whose profile does not show one (the profile records hepatitis B status and vaccine) |
| Warning rule | Options 1 and 2: **urgent, today** [S115]. Option 7: **emergency now** (sudden confusion or slurred speech is an emergency in cirrhosis [S116] and a stroke sign [S099]) (192: verify locally, needs a doctor's check [S114]). Options 3, 4, 5 without yellow eyes or skin: keep watching and look at the eyes again tomorrow (no opened source gives a level for these signs alone; needs a doctor's check); dark pee can also mean not drinking enough [S010]. Option 6 opens SIGN-SWELL-01 |
| Replaces | 182 (pale, clay-coloured poo, now a companion sign of jaundice) |
| Overlaps tracker | 43, 44, 116 |
| Confidence | strong source |
| Sources | S010, S099, S110, S114, S115, S116, S117, S118 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | The white part of my eyes looks yellow | မျက်လုံးအဖြူသား ဝါနေတယ် | urgent, today [S115] | eye with a yellow white part, next to a normal eye |
| 2 | My skin looks yellow | အသားအရေ ဝါနေတယ် | urgent, today [S115] | hand with yellow-tinted skin |
| 3 | My pee is darker than usual | ဆီး ပုံမှန်ထက် ပိုရင့်တယ် | companion sign [S115, S117] | cup of dark brown pee |
| 4 | My poo is paler than usual | ဝမ်း ပုံမှန်ထက် ပိုဖျော့တယ် | companion sign [S115] | pale grey stool shape |
| 5 | Itchy skin | အရေပြား ယားတယ် | companion sign [S115] | hand scratching an arm |
| 6 | My belly is getting bigger or swollen | ဗိုက် ကြီးလာတာ ဒါမှမဟုတ် ရောင်လာတာ | opens SIGN-SWELL-01 [S116] | swollen belly outline |
| 7 | Sudden confusion or slurred speech | ရုတ်တရက် စိတ်ရှုပ်ထွေးတာ ဒါမှမဟုတ် စကား ဝါးတာ | emergency now [S116, S099] | person looking dazed, red phone with 192 |
| 8 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-SWELL-01 — Swelling
| Field | Value |
|---|---|
| Area | Warning signs: swelling (kidney, heart, liver, pregnancy) |
| Purpose | signs |
| English | Where is the swelling? Tick all that apply. |
| Burmese | ဘယ်နေရာတွေမှာ ရောင်နေပါသလဲ။ ရောင်နေတဲ့ နေရာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 21, or SIGN-LIVER-01 option 6 |
| Answer type | multiple choice (tick several), with short follow-ups for leg swelling and sudden weight gain; option 6 clears the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. Option 5 only for women who are pregnant (profile), whose pregnancy is unknown, or who gave birth in the last few weeks [S150]. **Profile heart failure:** sudden weight gain is urgent [S106]. **Profile cirrhosis:** a swollen belly, legs, ankles or feet is urgent [S116]. **Profile diabetes:** swollen feet, ankles or legs are urgent [S178]. **Profile chronic kidney disease or high blood pressure:** the result adds the kidney-test suggestion below [S119, S121] |
| Follow-up | (a) If option 1 (`Feet, ankles or legs`) is ticked: "Tick all that apply:" / "ကိုက်ညီတာ အားလုံးကို ရွေးပါ။" Choices: `Swelling in one ankle, foot or leg only` (`ခြေချင်းဝတ်၊ ခြေဖဝါး ဒါမှမဟုတ် ခြေထောက် တစ်ဖက်တည်းသာ ရောင်တာ`); `Started very suddenly, severe, painful, red, or feels hot` (`ရုတ်တရက် အရမ်း ရောင်လာတာ၊ နာတာ၊ နီတာ ဒါမှမဟုတ် ပူနေတာ`); `With shortness of breath, chest pain/tightness, coughing blood, fast/pounding heartbeat, or feeling faint, confused, sick or clammy` (`အသက်ရှူမဝတာ၊ ရင်ဘတ်နာတာ တင်းတာ၊ သွေးချောင်းဆိုးတာ၊ ရင်တုန်တာ ဒါမှမဟုတ် မူးဝေ စိတ်ရှုပ် ချွေးအေးထွက်တာ`); `None of these` (`ဒါတွေ တစ်ခုမှ မရှိပါ`) [S178]. (b) If option 1, 2 or 4 is ticked (`Profile heart failure` or general): "Have you put on weight quickly in the last few days?" / "ပြီးခဲ့တဲ့ ရက်အနည်းငယ်အတွင်း ကိုယ်အလေးချိန် မြန်မြန် တက်လာပါသလား။" Options: Yes (တက်လာပါတယ်); No (မတက်ပါ); I don't know (မသိပါ). "Yes" → urgent, today [S106]. No source gives a number of kilograms (open question); the TREND weight entry can show the change. Picture: one swollen leg vs two; scale with an up arrow |
| Organ links | Kidney: swollen ankles, feet or hands and puffy eyes on waking can be signs of kidney disease (moderate) [S119, S121]. Heart: swelling of the feet, ankles, legs or belly can be a sign of heart failure (strong) [S106]. Blood Vessels and Lungs: swelling in one leg, or swelling with breathlessness, chest pain, coughing blood, palpitations or feeling faint can be a blood clot in the leg or lungs (strong) [S178]. Liver: a swollen belly, legs or ankles can be a sign of cirrhosis (moderate) [S116, S121]. Uterus and Blood Vessels: sudden swelling of the face, hands or feet in pregnancy or after birth can be a sign of pre-eclampsia (strong) [S150] |
| What it can lead to | Swelling in one leg, or swelling that is painful, red, hot or sudden, or comes with breathing or chest symptoms, can be a blood clot and needs immediate or urgent care [S178]. Swelling in the legs can also be caused by heart, liver or kidney problems [S121, S178]. NSAID painkillers can cause kidney problems with swelling of the ankles, feet or hands [S075]. **Kidney disease is often silent:** it usually causes no symptoms early and is often found only by a routine blood or urine test [S119]; in the US as many as 9 in 10 adults with it don't know [S120]. People with high blood pressure or diabetes may be advised to have regular tests [S119]; the result suggests a blood and urine test to them, and the TREND blood-pressure and blood-sugar entries carry this risk |
| Warning rule | **Emergency now** (192: verify locally, needs a doctor's check [S114]) if swelling comes with shortness of breath or struggling to breathe, chest pain/tightness, coughing up blood, palpitations (noticeable heartbeat), or feeling lightheaded, faint, confused, sick or clammy (follow-up a item 3, or SIGN-BREATH-01 options 1–2 / SIGN-CHEST-01 / SIGN-COUGH-01 B1 ticked) [S178]. Option 5: **urgent, get checked immediately**; opens SIGN-PREG-01 [S150]. **Urgent, today** if: one leg only (`a1`), sudden/severe/painful/red/hot (`a2`), fever/shivering (`SIGN-FEVER-01`), diabetes in the profile with swollen feet/ankles/legs [S178], swelling in several body areas such as legs plus face or belly [S178], quick weight gain (`b` = Yes) [S106], breathless lying down or with everyday activities (`SIGN-BREATH-01` options 3–4) [S106], swollen belly with cirrhosis [S116], or with SIGN-URINE-01 option 3 (`peeing much less than usual` [S122]). Options 1 (both legs, no urgent flags), 2, 3, 4 otherwise: **see a doctor soon** [S106, S119, S121, S178]; for option 3 the result adds "ask for a urine test" [S121]. Option 4 without cirrhosis in the profile: see a doctor soon is the bank's own level (needs a doctor's check) |
| Replaces | — |
| Overlaps tracker | 4, 52, 53, 100, 123 |
| Confidence | reasonable |
| Sources | S075, S106, S114, S116, S119, S120, S121, S122, S150, S178 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Feet, ankles or legs | ခြေထောက်၊ ခြေချင်းဝတ်၊ ခြေသလုံး ဒါမှမဟုတ် ပေါင် | follow-up checks emergency blood clot / urgent signs; otherwise see a doctor soon [S106, S119, S121, S178] | swollen ankle with a finger dent |
| 2 | Hands | လက် | see a doctor soon [S119] | puffy hand with a tight ring |
| 3 | Around the eyes when I wake up | မနက် နိုးလာရင် မျက်လုံးတစ်ဝိုက် ဖောင်းနေတာ | see a doctor soon, urine test [S121] | face with puffy eyes, sunrise |
| 4 | My belly is getting bigger or swollen | ဗိုက် ကြီးလာတာ ဒါမှမဟုတ် ရောင်လာတာ | see a doctor soon; urgent with cirrhosis or leg swelling [S116, S178] | swollen belly outline |
| 5 | (pregnant or recently gave birth) Face, hands or feet swelled up suddenly | (ကိုယ်ဝန်ရှိနေသူ ဒါမှမဟုတ် မကြာသေးခင်က မွေးဖွားထားသူ) မျက်နှာ၊ လက် ဒါမှမဟုတ် ခြေထောက် ရုတ်တရက် ရောင်လာတာ | urgent, get checked immediately [S150] | pregnant woman with a swollen face and hands |
| 6 | I'm not sure | မသေချာပါ | asked again next week | question mark |

### SIGN-SKIN-01 — Skin changes, growing lumps, or unexplained bruising or bleeding
| Field | Value |
|---|---|
| Area | Warning signs: skin, lumps and unexplained bleeding |
| Purpose | signs |
| English | What did you notice? Tick all that apply. |
| Burmese | ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days, or a changing mole/growing lump over time |
| Suggested cadence | only after SIGN-SCREEN-01 option 22, SIGN-SCREEN-01 option 9 without fever, or SIGN-MOUTH-01 option 8 without fever |
| Answer type | multiple choice (tick several); option 5 clears the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone 18+; no age threshold in NG12 `1.7.1`, `1.10.1` or `1.11.4` [S110]. **Profile bleeding problem or blood thinner:** same level (ask your doctor urgently about unexplained bruises or bleeding). **If fever in the past week:** also opens SIGN-FEVER-01 (bleeding gums/nose or spots can be dengue danger signs [S166]) |
| Follow-up | — |
| Organ links | Skin: a mole or pigmented patch changing in size, shape or colour is a melanoma referral sign (strong) [S110]. Muscles and Bone (soft tissue): an unexplained lump increasing in size is a soft-tissue sarcoma referral sign (moderate) [S110]. Blood/bone marrow are not among the 16 organs, so unexplained bruising, bleeding and petechiae (leukaemia referral signs) have no single organ link (open question) [S110] |
| What it can lead to | Unexplained bruises, bleeding from the gums or nose, or tiny red-purple spots under the skin need an urgent blood test within 2 days to check blood cells [S110, S111]. A mole or dark patch that changes in size, shape or colour, or an unexplained lump that keeps getting bigger, can sometimes be a sign of skin or soft-tissue cancer and is easier to treat when checked early [S110]. Most lumps and bruises have simpler causes; a doctor can check |
| Warning rule | Options 1 and 2 (unexplained bruising, unexplained bleeding from gums/nose, or tiny red-purple spots/petechiae without fever): **very urgent, within 2 days** (NICE `1.10.1` consider very urgent full blood count within 48 hours [S110, S111]; self-report mapping, needs a doctor's check); if with fever in the past week, opens SIGN-FEVER-01 immediately (**emergency now** for dengue bleeding [S166]). Options 3 and 4 (changing mole/skin patch; unexplained lump getting bigger): **urgent, within 2 weeks** (NICE `1.7.1` pathway referral; `1.11.4` urgent ultrasound [S110, S111]; bank's mapping, needs a doctor's check) |
| Replaces | — |
| Overlaps tracker | 47, 122, 125 |
| Confidence | needs a doctor's check |
| Sources | S110, S111, S166 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Unexplained bruises or bleeding (from gums or nose) without a knock or fever | ထိခိုက်မိတာ ဒါမှမဟုတ် ဖျားတာ မရှိဘဲ အညိုအမည်းစွဲတာ ဒါမှမဟုတ် သွားဖုံး၊ နှာခေါင်းက သွေးထွက်တာ | very urgent, within 2 days [S110, S111] | arm with bruise; nose with blood drop |
| 2 | Tiny red or purple spots on the skin that do not fade when pressed | ဖိကြည့်ရင် မပျောက်တဲ့ အရေပြားပေါ်က အနီ ဒါမှမဟုတ် ခရမ်းရောင် အစက်သေးသေးလေးတွေ | very urgent, within 2 days [S110, S111] | skin patch with tiny dark red spots |
| 3 | A mole or dark skin patch that changed in size, shape or colour, or is oozing or itching | မှဲ့ ဒါမှမဟုတ် အသားအရေ အမည်းကွက် အရွယ်အစား၊ ပုံသဏ္ဌာန် ဒါမှမဟုတ် အရောင် ပြောင်းလဲတာ၊ အရည်ထွက်တာ ဒါမှမဟုတ် ယားတာ | urgent, within 2 weeks [S110] | magnifying glass over an uneven dark mole |
| 4 | An unexplained lump anywhere on the body that is getting bigger | ခန္ဓာကိုယ် ဘယ်နေရာမဆို အကြောင်းရင်း မသိဘဲ တဖြည်းဖြည်း ကြီးလာတဲ့ အဖု | urgent, within 2 weeks [S110] | outline showing a lump with upward size arrows |
| 5 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-WEIGHT-01 — Weight loss or loss of appetite without trying
| Field | Value |
|---|---|
| Area | Warning signs: whole body |
| Purpose | signs, trend |
| English | About your weight and appetite: tick everything that is true. |
| Burmese | သင့်ရဲ့ ကိုယ်အလေးချိန်နဲ့ စားချင်စိတ်နဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | the past 6 months (the NICE window [S110]) |
| Suggested cadence | only after SIGN-SCREEN-01 option 23; the TREND weight entry can also open it when it sees a fall |
| Answer type | multiple choice (tick several), then a number follow-up for option 1; option 4 clears the others |
| Range and unit | follow-up: weight lost in kg (0–30 kg, step 0.5, plus "More than 30 kg") or lb (0–66 lb, step 1, plus "More than 66 lb"), as in the profile; and over how many months: "Less than 1 month" (counted as within 6 months) or 1–6 months, step 1; each with an "I don't know" button |
| Options | see table below |
| Applies to | everyone, by age and smoking history from the profile. **40 and over:** NICE `1.1.2` lung rule if ever smoked (1+ symptom) or 2+ symptoms incl. cough/tiredness/breathlessness/chest pain/weight loss/appetite loss [S110], and `1.3.1` weight loss + belly pain [S110]. **50 and over:** NICE `1.3.1` rectal bleeding + weight loss [S110]. **55 and over:** NICE `1.2.1`/`1.2.7` weight loss with heartburn, reflux, indigestion or upper belly pain [S110]. **60 and over:** NICE `1.13.2` (>5% weight loss in 6 months [S110]) and `1.2.5` weight loss + diarrhoea/back pain/belly pain/nausea/vomiting/constipation/new diabetes [S110]. **Any adult age:** NICE `1.13.3` unexplained appetite loss [S110]. **Pregnant (profile):** no source on weight loss in pregnancy was opened; the result says "tell the health worker who looks after your pregnancy" (bank's own). **Pregnancy unknown** for a woman: if weight loss is reported, add "if you are pregnant, tell your midwife or health worker" (bank's own) |
| Follow-up | If option 1: "About how much weight have you lost, and over how many months?" / "ကိုယ်အလေးချိန် ဘယ်လောက် ကျသွားပြီး ဘယ်နှလအတွင်း ကျသွားတာလဲ။" The app works out the percentage lost by dividing `weight lost` by the **starting weight** (an earlier TREND-WEIGHT-01 weight from ~6 months ago, or `current profile weight + weight lost` if only the newer weight is stored). Picture: scale with a down arrow, calendar |
| Organ links | Unexplained weight loss can be a sign of several cancers (colorectal, gastro-oesophageal, lung, prostate, pancreatic and urological) [S110]: Intestine, Stomach, Lungs, Prostate, Pancreas, Bladder, Kidney (weak: the sign points to no single organ). Unexplained appetite loss (`1.13.3`) names lung, oesophageal, stomach, colorectal, pancreatic, bladder and kidney cancers (omits prostate) [S110]. Lungs: weight loss is a TB sign (strong) [S107]. Pancreas: losing weight without trying is a diabetes sign (strong) [S126] |
| What it can lead to | Losing weight or losing appetite without trying can be a sign of TB [S107], diabetes [S126], mouth cancer [S112] and, at the ages and symptom combinations above (40+ ever-smoked lung check, 55+ upper-belly/indigestion, 40+/50+ bowel, 60+ >5% weight loss or pancreas check, and unexplained appetite loss at any adult age), several cancers [S110]. It has many other causes; a doctor can find out why |
| Warning rule | Option 1, age 60+, more than 5% of starting weight in 6 months or less (`1.13.2`): **urgent, within 2 weeks** [S110]. Option 1 + age 40+ who ever smoked in the profile (`1.1.2`), or age 40+ with Option 1 plus cough, tiredness, shortness of breath, chest pain or appetite loss (`2+` symptoms, `1.1.2` [S110]), or + age 55+ with option 3 (heartburn/indigestion/upper belly pain, `1.2.1`/`1.2.7`), or + age 60+ with diarrhoea/back pain/belly pain/nausea/vomiting/constipation/new diabetes (`1.2.5`, via SIGN-BOWEL-01/profile): **urgent, within 2 weeks** [S110]. Option 1 + age 40+ with belly pain (`1.3.1`), or under 50 with rectal bleeding (`1.3.1`), or age 50+ (`1.3.1`): opens SIGN-BOWEL-01 for FIT stool testing (**see a doctor soon** [S110]). Option 2 (unexplained appetite loss, `1.13.3`, verified word for word in S110), any adult age: **urgent, within 2 weeks** (bank's self-report mapping, needs a doctor's check) [S110]. Option 1 in all other cases (under 40, 40–59 without the combinations above, 60+ with 5% or less, or amount unknown): **see a doctor soon** [S107, S126]; the result also points to SIGN-COUGH-01 and SIGN-SUGAR-01 if those signs were ticked |
| Replaces | — |
| Overlaps tracker | 26, 60, 113, 114 |
| Confidence | needs a doctor's check |
| Sources | S107, S110, S112, S126 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | I lost weight without trying (clothes got looser, or the scale shows less) | ကြိုးစားလျှော့တာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျသွားတယ် (အဝတ်အစား ချောင်လာတာ ဒါမှမဟုတ် ချိန်ခွင်မှာ လျော့ပြနေတာ) | see the follow-up and the warning rule [S110, S107, S126] | loose belt; scale with a down arrow |
| 2 | I lost my appetite, and I don't know why | ဘာကြောင့်လဲ မသိဘဲ စားချင်စိတ် ပျောက်သွားတယ် | urgent, within 2 weeks (needs a doctor's check) [S110] | plate of rice left untouched |
| 3 | Together with weight loss: heartburn, indigestion, or pain in the upper belly | ကိုယ်အလေးချိန် ကျတာနဲ့အတူ ရင်ပူတာ၊ အစာမကြေတာ ဒါမှမဟုတ် ဗိုက်အပေါ်ပိုင်း နာတာ | 55+ urgent within 2 weeks [S110] | loose belt and a hand on the upper belly |
| 4 | I'm not sure | မသေချာပါ | asked again next month | question mark |

### SIGN-SUGAR-01 — Signs of high blood sugar
| Field | Value |
|---|---|
| Area | Warning signs: whole body (blood sugar) |
| Purpose | signs |
| English | In the past 7 days, which of these did you have? Tick all that apply. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | past 7 days, including now |
| Suggested cadence | only after SIGN-SCREEN-01 option 24; people with diabetes in the profile may see it weekly |
| Answer type | multiple choice (tick several); option 13 clears the others. Option 6 has a separate per-item "Prefer not to answer" toggle beside it (storing nothing) |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone. **Without a diabetes diagnosis:** options 1–7 lead to a blood-sugar test [S126, S128]. **With diabetes (profile):** symptoms or readings that stay high after trying to lower them → "speak to your care team or doctor" [S128]. **Risk without symptoms:** not everyone with type 2 diabetes has symptoms [S126]; the NHS names higher risk from age 25 in people of South Asian or Chinese background [S126]. Myanmar is not named, so using age 25 for Myanmar users is an inference (needs a doctor's check); that check belongs to the TREND blood-sugar entry, not this screen. Pregnancy: no source on diabetes signs in pregnancy was opened (open question) |
| Follow-up | — |
| Organ links | Pancreas: these are signs of diabetes or high blood sugar (strong) [S126, S128] |
| What it can lead to | High blood sugar symptoms usually come on slowly and may only start when the level is very high [S128]. Not everyone with type 2 diabetes has symptoms, so getting checked matters [S126]. In Myanmar's 2014 national survey, 10.5% of adults aged 25–64 had raised blood sugar [S154] |
| Warning rule | **Emergency now** (192: verify locally, needs a doctor's check [S114]) [S128]: Option 11 (`fruity breath`) at any time; OR any of Options 8, 9, 10 or 12 whenever the user has diabetes in the profile (or from GATE-DIAB-01), entered via SIGN-SCREEN-01 option 24, ticked any of Options 1–4, or has a high home reading (plus note: "if you test ketones and have high ketones in your blood or pee with high blood sugar: emergency now" [S128]). The NHS rule starts from "you think you have high blood sugar"; treating those triggers as that sign is the bank's mapping (needs a doctor's check). Options 1–7 without emergency signs: **see a doctor soon** — for undiagnosed users, ask for a blood-sugar test [S126, S128]; for users already diagnosed with diabetes, speak to your care team or doctor because blood sugar may still be high [S128]. Option 6 also opens SIGN-GENITAL-01 if other private-part signs are present. Option 7 also opens SIGN-WEIGHT-01 |
| Replaces | 192 (in part: stomach pain with high-sugar signs, option 8) |
| Overlaps tracker | 115 |
| Confidence | needs a doctor's check |
| Sources | S114, S126, S128, S154 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Very thirsty all the time | အမြဲတမ်း အရမ်း ရေငတ်တယ် | high-sugar sign [S126, S128] | person drinking a big glass of water |
| 2 | Peeing more than usual | ပုံမှန်ထက် ဆီး ပိုသွားတယ် | high-sugar sign [S126, S128] | toilet with an up arrow |
| 3 | Very tired or weak | အရမ်း ပင်ပန်းတယ်၊ အားမရှိဘူး | high-sugar sign [S126, S128] | person slumped in a chair |
| 4 | Blurred vision | အမြင် ဝါးတယ် | high-sugar sign [S126, S128] | blurred eye chart |
| 5 | Cuts or wounds take longer to heal | ရှနာ ဒါမှမဟုတ် ဒဏ်ရာ ကျက်ဖို့ ပုံမှန်ထက် ကြာတယ် | diabetes sign [S126] | small cut with a slow clock |
| 6 | Itching around the private parts, or thrush that keeps coming back | လိင်အင်္ဂါ တစ်ဝိုက် ယားတာ၊ ဒါမှမဟုတ် မှိုပိုး ခဏခဏ ပြန်ဖြစ်တာ | diabetes sign [S126]; optional, with "prefer not to answer" | simple shield icon (no body picture) |
| 7 | Losing weight without trying | ကြိုးစားတာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျတယ် | diabetes sign [S126, S128]; opens SIGN-WEIGHT-01 | loose belt |
| 8 | Feeling sick, vomiting, or stomach pain | ပျို့တာ၊ အန်တာ ဒါမှမဟုတ် ဗိုက်နာတာ | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] | person holding the belly, feeling sick |
| 9 | Breathing faster, or heart beating faster, than usual | ပုံမှန်ထက် အသက်ရှူ မြန်တာ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] | person breathing fast, heart with lines |
| 10 | Very drowsy, struggling to stay awake | အရမ်း အိပ်ငိုက်ပြီး နိုးနိုးကြားကြား နေရ ခက်တာ | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] | person nodding off |
| 11 | Breath smells fruity, like sweets | အသက်ရှူရင် သကြားလုံးလို သစ်သီးနံ့ ချိုချို ထွက်တာ | emergency now [S128] | mouth with a small fruit symbol |
| 12 | Confused, or hard to concentrate | စိတ်ရှုပ်ထွေးတာ ဒါမှမဟုတ် အာရုံ မစူးစိုက်နိုင်တာ | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] | person looking dazed |
| 13 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-SUGAR-02 — Low blood sugar (people on insulin or diabetes tablets)
| Field | Value |
|---|---|
| Area | Warning signs: whole body (blood sugar) |
| Purpose | signs, trend |
| English | In the past 7 days, did you have a low blood sugar (a "hypo")? The signs are shaking, sweating, feeling very hungry, dizzy or confused. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးချို ကျတာ ဖြစ်ခဲ့ပါသလား။ လက္ခဏာတွေက တုန်တာ၊ ချွေးထွက်တာ၊ အရမ်း ဗိုက်ဆာတာ၊ မူးတာ ဒါမှမဟုတ် စိတ်ရှုပ်ထွေးတာ ဖြစ်ပါတယ်။ (needs a native speaker's check) |
| Time window | past 7 days |
| Suggested cadence | weekly, only while it applies; also after SIGN-SCREEN-01 option 28 |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below |
| Applies to | only people whose profile lists insulin or diabetes tablets: low blood sugar "usually affects people with diabetes who take insulin or some other diabetes medicines" and is rare without diabetes [S127]. The source does not say which tablets cause it, so the bank asks everyone on diabetes tablets (needs a doctor's check). People without diabetes who get these signs (shaking, sweating, fast heartbeat, confusion) should see a doctor soon [S127]; they are not asked this question (open question). **Profile alcohol "now":** drinking alcohol is one of the NHS's reasons to call an ambulance for a severe hypo [S127] |
| Follow-up | — |
| Organ links | Pancreas: hypos come from diabetes treatment (strong) [S127]. Brain: severe low blood sugar can cause confusion, fits and loss of consciousness (strong) [S127] |
| What it can lead to | Severe low blood sugar can cause a fit or loss of consciousness [S127]. What to do (self-care tip card for every answer except option 1): if you can, check your blood sugar; if it is below 4 mmol/L (about 72 mg/dL, a ÷18/×18 conversion; the NHS gives only mmol/L), have a sugary drink or sweets, check again after **10 to 15 minutes**, and repeat after 10 minutes if still below 4; **once symptoms improve and blood sugar is above 4 mmol/L, eat something that keeps it up for longer, such as biscuits, a sandwich, or your next meal if due** [S127] |
| Warning rule | Tip card for family members, shown with every answer: someone with very low blood sugar who is not responding normally, or is unconscious → **do not give them any food or drink** (they cannot swallow safely), **put them into the recovery position**, and **emergency now** (192: verify locally, needs a doctor's check [S114]) [S127]. The NHS gives this when glucagon is not available or did not work within 10 minutes, or after alcohol [S127]; the bank assumes most Myanmar homes have no glucagon (not sourced; needs a doctor's check). Options 3, 4, 5, 6: **see a doctor soon** (hypos often, severe hypos, hypos at night, or not always recognising them) [S127]. Option 2: keep watching, with the tip card. Option 5 is a severe hypo; the bank keeps the source's level (see a doctor soon) because the event is over |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | strong source |
| Sources | S114, S127 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | No | မဖြစ်ခဲ့ပါ | no hypo reported | green tick |
| 2 | Yes, once, and I treated it myself | တစ်ကြိမ် ဖြစ်ခဲ့ပြီး ကိုယ်တိုင် သကြားစားသောက် ထိန်းနိုင်ခဲ့ပါတယ် | keep watching, tip card [S127] | glass of sweet drink |
| 3 | Yes, more than once | တစ်ကြိမ်ထက် ပို ဖြစ်ခဲ့ပါတယ် | see a doctor soon [S127] | calendar with several marks |
| 4 | Yes, at night | ညဘက်မှာ ဖြစ်ခဲ့ပါတယ် | see a doctor soon [S127] | bed with a moon |
| 5 | Yes, and someone had to help me, or I passed out or had a fit | ဖြစ်ခဲ့ပြီး တခြားသူ ကူညီပေးရတယ်၊ ဒါမှမဟုတ် သတိလစ်သွားတာ ဒါမှမဟုတ် တက်တာ ဖြစ်ခဲ့ပါတယ် | severe hypo; see a doctor soon [S127] | person lying down, another person helping |
| 6 | I'm not sure, or I don't always notice them | မသေချာပါ၊ ဒါမှမဟုတ် ဖြစ်တာကို အမြဲ သတိမထားမိပါ | see a doctor soon [S127] | question mark |

### SIGN-FEVER-01 — Fever, and the danger signs of dengue
| Field | Value |
|---|---|
| Area | Warning signs: whole body (fever, dengue) |
| Purpose | signs |
| English | Do you still have the fever, and for how long? Then: do you have any of these now, or since the fever went down? Tick all that apply. |
| Burmese | အခုထိ ဖျားနေတုန်းလား၊ ဘယ်လောက် ကြာပြီလဲ။ ပြီးရင် — အခု ဒါမှမဟုတ် အဖျား ကျသွားပြီးနောက်ပိုင်း အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | right now and the past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 25, or after SIGN-MOUTH-01 option 8 or SIGN-BOWEL-01 option 3 or SIGN-SKIN-01 when there was a fever in the past week; asked again each day while the fever lasts and for a few days after it goes down (bank's own suggestion: WHO says the severe signs often come after the fever has gone [S166]) |
| Answer type | single choice (part A), then multiple choice (part B); option B11 clears the others |
| Range and unit | — |
| Options | see tables below |
| Applies to | everyone; no age threshold in S166 or S181. **Had dengue before:** a second infection carries a higher risk of severe dengue [S166]; the app cannot know this, so the result says it. **Pregnant (profile, or not known):** when a mother has dengue during pregnancy, babies may suffer pre-term birth, low birthweight and fetal distress [S166]; no opened source gives a general fever triage rule in pregnancy, so the result adds "tell the health worker who looks after your pregnancy today" (bank's own, needs a doctor's check). **Profile heart failure or a doctor-set fluid limit:** no "drink more" advice; follow the doctor's fluid advice [S011]. **Profile blood thinner or aspirin:** the "avoid ibuprofen and aspirin" tip below adds "do not stop a medicine your doctor gave you without asking them" (bank's own) |
| Follow-up | — |
| Organ links | Dengue: S166 names no organ, so the dengue signs have no organ link (open question); in pregnancy, dengue can affect the baby (Uterus: pre-term birth, low birthweight, fetal distress; strong) [S166]. Lungs: fever with a cough can be a TB sign (strong) [S107], through SIGN-COUGH-01. Kidney: fever with burning pee or pain in the back under the ribs can be a kidney infection (strong) [S124], through SIGN-URINE-01 |
| What it can lead to | Most dengue infections are mild, but severe dengue can follow; its signs often come after the fever has gone away, and people with them should seek care immediately [S166]. A second dengue infection carries a higher risk of severe dengue, and dengue during pregnancy can lead to pre-term birth, low birthweight and fetal distress [S166]. Tip card for every answer: for fever and pain use paracetamol, not ibuprofen or aspirin, because if it is dengue they can raise the risk of bleeding [S166]; no more than 8 tablets of 500 mg in 24 hours, at least 4 hours apart (lower dose if under 50 kg; do not combine with cold/flu remedies or other paracetamol products; ask a doctor if you have a liver/kidney condition or drink heavily) [S077]. The mosquitoes that spread dengue bite during the day [S166] |
| Warning rule | Any of B1–B8, with any part-A answer: **emergency now**: go to the nearest hospital now, or call 192 (192: verify locally, needs a doctor's check [S114]). WHO says people with these signs "should seek care immediately" [S166]; mapping "seek care immediately" to the bank's emergency level is the bank's own (needs a doctor's check). WHO lists tiredness, weakness and thirst among the severe signs [S166]; they are also common after any fever, and the bank keeps them at the WHO level (doctor to decide whether to narrow them). B10 (`burning pee` or `back pain under the ribs` with a fever): **urgent, today** directly here (possible kidney infection [S124]) and opens SIGN-URINE-01. A2 (`fever 7 days or more`, or `fever treated at home not getting better or getting worse`) with nothing in B1–B8: **urgent, today** (NHS adult fever page: "high temperature and you've been treating it at home but it's not getting better or is getting worse" [S181]; also opens SIGN-COUGH-01 if cough/TB risk). B9: opens SIGN-COUGH-01 [S107]. A1 or A3 with nothing in part B: keep watching, asked again tomorrow; the result lists the part-B signs to watch for. A4: as A1. Malaria and other causes of fever have no source in the bank (open question) |
| Replaces | 192 (in part: severe belly pain, now B1) |
| Overlaps tracker | 68, 73, 74, 98, 99, 104, 117 |
| Confidence | needs a doctor's check |
| Sources | S011, S077, S107, S114, S124, S166, S181 |

Part A: the fever

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | I have a fever now; it started less than 7 days ago and is improving or new | အခု ဖျားနေတယ်၊ စဖျားတာ ၇ ရက် မပြည့်သေးဘူး | keep watching unless part B says otherwise [S166] | thermometer; calendar with under 7 days shaded |
| A2 | I have had a fever for 7 days or more, or treated it at home and it is not getting better or is getting worse | အဖျား ၇ ရက် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာနေပြီ၊ ဒါမှမဟုတ် အိမ်မှာ ဆေးသောက်ပေမယ့် မသက်သာဘဲ ပိုဆိုးလာတယ် | urgent, today [S181]; check TB [S107] | thermometer; calendar with 7 days shaded |
| A3 | I had a fever in the past 7 days, and it has gone now | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ဖျားခဲ့တယ်၊ အခု အဖျား ကျသွားပြီ | watch for the part-B signs: they often come after the fever goes [S166] | thermometer with a down arrow |
| A4 | I'm not sure | မသေချာပါ | as A1 | question mark |

Part B: other signs (now, or since the fever went down)

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | Severe pain in the belly | ဗိုက် အရမ်း ပြင်းပြင်းထန်ထန် နာတယ် | emergency now [S166] | person bent over, holding the belly |
| B2 | Vomiting again and again | ခဏခဏ အန်နေတယ်၊ မရပ်ဘူး | emergency now [S166] | person vomiting, a repeat arrow |
| B3 | Breathing fast | အသက်ရှူ မြန်နေတယ် | emergency now [S166] | person breathing fast |
| B4 | Bleeding from the gums or the nose | သွားဖုံးက ဒါမှမဟုတ် နှာခေါင်းက သွေးထွက်တယ် | emergency now [S166] | nose with a red drop; gums with a red drop |
| B5 | Blood in vomit or in poo | အန်ဖတ်ထဲမှာ ဒါမှမဟုတ် ဝမ်းထဲမှာ သွေးပါတယ် | emergency now [S166] | bowl with red vomit; toilet with a red drop |
| B6 | Very tired, weak, or restless | အရမ်း ပင်ပန်းတယ်၊ အားမရှိဘူး ဒါမှမဟုတ် ဂနာမငြိမ် ဖြစ်တယ် | emergency now [S166] | person slumped, with restless lines |
| B7 | Very thirsty | အရမ်း ရေငတ်တယ် | emergency now [S166] | person drinking from a big glass |
| B8 | Skin pale and cold (on brown skin, check palms, lips or soles) | အသားအရေ ဖြူဖျော့ပြီး အေးစက်နေတယ် (လက်ဖဝါး၊ နှုတ်ခမ်း ဒါမှမဟုတ် ခြေဖဝါးကို ကြည့်ပါ) | emergency now [S166] | pale palm with a snowflake |
| B9 | A cough | ချောင်းဆိုးတယ် | opens SIGN-COUGH-01 [S107] | person coughing |
| B10 | Pain or burning when peeing, or pain in the back just under the ribs | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ၊ ဒါမှမဟုတ် နံရိုးအောက် ကျောဘက်မှာ နာတာ | urgent, today (possible kidney infection) and opens SIGN-URINE-01 [S124] | toilet with a small flame; hand on the lower back |
| B11 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | see the warning rule | — |

### SIGN-HEAT-01 — Signs after being in the heat
| Field | Value |
|---|---|
| Area | Warning signs: whole body (heat illness) |
| Purpose | signs |
| English | Is this happening now or today? Then tick everything that is true. |
| Burmese | ဒီလက္ခဏာတွေ အခု ဒါမှမဟုတ် ဒီနေ့ ဖြစ်နေတာလား။ ပြီးရင် ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | now or today (part A option 1); earlier in the past 7 days (part A option 2) |
| Suggested cadence | only after SIGN-SCREEN-01 option 26; the later design may also offer it from ACT-HEAT-01 on hot days |
| Answer type | single choice (part A), then multiple choice (part B); option B11 clears the others |
| Range and unit | — |
| Options | see tables below. No opened source gives a body-temperature number for heat stroke ("very high body temperature" [S084, S182]), so B4 describes touch, not a thermometer reading |
| Applies to | everyone; no age threshold for the levels. **Higher risk (same levels; the result names the risk):** people over 65, and people with heart, lung, kidney or mental-health conditions or diabetes [S083, S182]; pregnant women, people working or exercising outside in the heat [S085]; many medicines can make people dehydrated or overheated on hot days [S085] (which ones is not listed: open question). **Pregnancy unknown** for a woman: add "if you are pregnant, extreme heat carries extra risk — cool down and get checked quickly [S085]". **Over 65 or living alone:** the result suggests that someone checks on them on hot days [S083]. **Profile heart failure or a doctor-set fluid limit:** "sip cool water" becomes "follow your doctor's advice on how much to drink" [S011] |
| Follow-up | — |
| Organ links | Brain: confusion, slurred speech, fits and loss of consciousness are heat-stroke signs (strong) [S084, S182]. Heart and Kidney: cooling the body strains the heart and kidneys, and extreme heat can cause acute kidney injury (strong) [S083]; fast heartbeat/breathing are NHS heatstroke signs [S182]; peeing less is a heat-exhaustion sign (strong) [S084] |
| What it can lead to | Heatstroke is a medical emergency with a high death rate [S083]; it can be fatal if treatment is delayed [S084, S182]. Extreme heat can make heart, lung, mental-health and kidney disease and diabetes worse, and can cause acute kidney injury [S083]. What to do now (tip card): for **heat exhaustion**, move to a cool place, remove outer clothing, drink plenty of water or oral rehydration drink, and actively cool the skin (spray or sponge with cool water, fan, wrapped cold packs under armpits or on neck); the person should start to improve within **30 minutes** [S182]. For **heatstroke signs**, while waiting for emergency help, wrap the person in a cool, wet sheet, or fan and sponge them with cold water; if they lose consciousness, **do not give fluids and put them in the recovery position** [S182]. Hot-day habits for next time are in ACT-HEAT-01 [S085] |
| Warning rule | A1 with any of B1, B2a (`unconscious/not waking up`), B3, B4, B5 (`fast breathing/fast heartbeat`), or B10 (`still unwell after 30 minutes of cooling and fluids`): **emergency now** (192: verify locally, needs a doctor's check [S114]) [S083, S084, S182]. A1 with B2b (`fainted in heat and woke up quickly`): **urgent, today** (or emergency now if any 999 fainting criterion in SIGN-FAINT-01 [S180]; NIOSH classifies fainting from standing as heat syncope, so treating it as urgent/emergency is the bank's safe choice, needs a doctor's check) [S084]. A1 with only B6–B9: move out of the heat, actively cool and drink now, then **urgent, today** if struggling to treat or needing advice [S084, S182] (the bank's mapping of NIOSH medical evaluation / NHS 111, needs a doctor's check); if still unwell after 30 minutes or any heatstroke sign appears, it becomes **emergency now** [S182]. B9 also opens SIGN-URINE-01 (peeing much less than usual is urgent, today [S122]). A2 with any heatstroke sign: **urgent, today** (bank's own safe choice, needs a doctor's check) [S083, S084]. A2 with only B6–B9, or B11: keep watching, with the hot-day habits [S085] |
| Replaces | — |
| Overlaps tracker | 6, 15, 20, 28, 101 |
| Confidence | needs a doctor's check |
| Sources | S011, S083, S084, S085, S114, S122, S180, S182 |

Part A: when

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | Now, or earlier today | အခု ဒါမှမဟုတ် ဒီနေ့ စောစောက | part B decides the level | sun with a clock showing "today" |
| A2 | Earlier in the past 7 days, and I feel better now | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ဖြစ်ခဲ့ပြီး အခု သက်သာသွားပါပြီ | see the warning rule | calendar with a past day circled; person resting |

Part B: signs

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | Confused, slurred speech, or acting strangely | စိတ်ရှုပ်ထွေးတာ၊ စကား ဝါးတာ ဒါမှမဟုတ် ထူးထူးဆန်းဆန်း ပြုမူတာ | heat-stroke sign; emergency now [S084, S182] | person looking dazed under a hot sun |
| B2a | Not waking up / unconscious | သတိလစ်ပြီး မနိုးလာတာ | heat-stroke sign; emergency now [S084, S182] | person unconscious on ground, red phone with 192 |
| B2b | Fainted and quickly woke up | ခဏ မေ့လဲသွားပြီး ပြန်နိုးလာတာ | urgent today (safe choice, needs a doctor's check; opens SIGN-FAINT-01 [S084, S180]) | person sitting up after fainting under a sun |
| B3 | A fit (seizure) | တက်တာ (အကြောဆွဲတာ) | heat-stroke sign; emergency now [S084, S182] | person lying down with jerking lines |
| B4 | Body burning hot to the touch, with dry hot skin or heavy sweating | ကိုယ်ကို ထိကြည့်ရင် မီးလို ပူနေတာ (အသားအရေ ခြောက်ပြီး ပူနေတာ ဒါမှမဟုတ် ချွေး ရွှဲနေတာ) | heat-stroke sign (very high body temperature); emergency now [S084, S182] | hand on a forehead with heat lines |
| B5 | Fast breathing or shortness of breath, or a fast heartbeat | အသက်ရှူ မြန်တာ ဒါမှမဟုတ် မောတာ၊ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ | heat-stroke sign; emergency now [S182] | person breathing fast, heart with lines |
| B6 | Headache, dizziness, or feeling sick | ခေါင်းကိုက်တာ၊ မူးတာ ဒါမှမဟုတ် ပျို့တာ | heat-exhaustion sign [S084, S182] | person holding the head, spinning lines |
| B7 | Very weak, very thirsty, cramps, or easily annoyed | အရမ်း အားမရှိတာ၊ အရမ်း ရေငတ်တာ၊ ကြွက်တက်တာ ဒါမှမဟုတ် စိတ်တိုလွယ်တာ | heat-exhaustion sign [S084, S182] | person slumped next to an empty glass |
| B8 | Sweating heavily, pale and clammy skin | ချွေး အရမ်းများများ ထွက်တာ၊ အသားအရေ ဖြူဖျော့ စေးကပ်နေတာ | heat-exhaustion sign [S084, S182] | person dripping with sweat |
| B9 | Peeing much less than usual | ပုံမှန်ထက် ဆီး အများကြီး နည်းသွားတာ | heat-exhaustion sign [S084]; opens SIGN-URINE-01 [S122] | an almost empty cup |
| B10 | Still unwell after 30 minutes of resting in a cool place, cooling and drinking fluids | အေးတဲ့နေရာမှာ နားပြီး ရေအေးနဲ့ အပူချိန်ချ၊ ရေသောက်တာ မိနစ် ၃၀ ကြာပြီးတာတောင် မသက်သာသေးတာ | heat-stroke sign; emergency now [S182] | clock showing 30 min, person still unwell |
| B11 | None of these now | အခု ဒါတွေ တစ်ခုမှ မရှိတော့ပါ | keep watching | — |

### SIGN-FAINT-01 — Fainting or passing out
| Field | Value |
|---|---|
| Area | Warning signs: whole body (fainting) |
| Purpose | signs |
| English | About the fainting: tick everything that happened. |
| Burmese | မေ့လဲသွားတာနဲ့ ပတ်သက်ပြီး ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | right now and the past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 27, or SIGN-HEAT-01 B2b |
| Answer type | multiple choice (tick several); option 8 clears the others |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone 18+. **Pregnant (profile or unknown):** if someone faints while pregnant (especially over 28 weeks), lay them on their side rather than flat on their back [S180] (if pregnancy is unknown, note the side-lying precaution safely). **After heat:** also opens SIGN-HEAT-01 [S084, S182] |
| Follow-up | — |
| Organ links | Heart: fainting during exercise, lying down, or with chest pain or palpitations can be a heart problem (strong) [S180]. Brain and Blood Vessels: fainting with speech/movement problems, fits, or low blood pressure affects brain blood flow (strong) [S180, S185] |
| What it can lead to | Fainting is passing out for a short time and is often not serious (such as standing up too quickly, heat, dehydration or low blood pressure), but it can sometimes come from a heart or brain problem and should be checked by a doctor [S180]. First aid if someone faints: check breathing, lay them down with legs raised (or on their side if pregnant, especially >28 weeks) [S180] |
| Warning rule | Any of Options 1–6: **emergency now** (192: verify locally, needs a doctor's check [S114]; do not drive yourself) [S180]. Option 7 (`none of options 1–6, happened in hot weather`): opens SIGN-HEAT-01 (unless already entered from SIGN-HEAT-01 B2b, where SIGN-HEAT-01's **urgent, today** level applies, needs a doctor's check) [S084, S182]. Option 8 (`none of options 1–7, fainted and woke up quickly`): **see a doctor soon** after SIGN-SCREEN-01 option 27 [S180] (or **urgent, today** if entered from SIGN-HEAT-01 B2b, needs a doctor's check) |
| Replaces | — |
| Overlaps tracker | 6, 75, 101 |
| Confidence | needs a doctor's check |
| Sources | S084, S114, S180, S182, S185 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Not breathing, or could not be woken up within 1 minute | အသက် မရှူတာ ဒါမှမဟုတ် ၁ မိနစ်အတွင်း ပြန်မနိုးလာတာ | emergency now [S180] | person lying down, red phone with 192 |
| 2 | Has not fully recovered, or has trouble speaking or moving | ပြန်လည် မသက်သာသေးတာ၊ ဒါမှမဟုတ် စကားပြောရ လှုပ်ရှားရ ခက်တာ | emergency now [S180] | person struggling to speak/move, red phone with 192 |
| 3 | Chest pain, or a pounding, fluttering or irregular heartbeat | ရင်ဘတ် နာတာ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ၊ တဖျပ်ဖျပ် ခုန်မမှန်တာ | emergency now [S180] | hand on chest, heart with jagged line |
| 4 | Shaking or jerking (had a seizure or fit) | တက်တာ ဒါမှမဟုတ် အကြောဆွဲတာ | emergency now [S180] | person lying down with jerking lines |
| 5 | Fainted while exercising, or while lying down | လေ့ကျင့်ခန်း လုပ်နေတုန်း ဒါမှမဟုတ် လှဲနေတုန်း မေ့လဲတာ | emergency now [S180] | person running, fainting; person lying down |
| 6 | Seriously hurt yourself before or after fainting | မေ့လဲခင် ဒါမှမဟုတ် လဲကျပြီး ပြင်းပြင်းထန်ထန် ဒဏ်ရာရသွားတာ | emergency now [S180] | injured person, red phone with 192 |
| 7 | None of options 1–6, and happened in hot weather | အပေါ်က ၁–၆ မပါဘဲ ပူတဲ့ရာသီဥတုထဲမှာ ဖြစ်တာ | opens SIGN-HEAT-01 [S182] | sun icon |
| 8 | None of options 1–7 (fainted and woke up quickly) | အပေါ်က ၁–၇ မဟုတ်ပါ (မေ့လဲပြီး မြန်မြန် ပြန်နိုးလာတာ) | see a doctor soon [S180] | person sitting safely, doctor icon |

### SIGN-PREG-01 — Danger signs in pregnancy and after birth (pre-eclampsia)
| Field | Value |
|---|---|
| Area | Warning signs: pregnancy and after birth (pre-eclampsia) |
| Purpose | signs |
| English | Are you pregnant now, or did you give birth in the last few weeks? Then: which of these do you have now, or had in the past 7 days? Tick all that apply. |
| Burmese | အခု ကိုယ်ဝန် ရှိနေပါသလား၊ ဒါမှမဟုတ် ပြီးခဲ့တဲ့ ရက်သတ္တပတ် အနည်းငယ်အတွင်း ကလေး မွေးခဲ့ပါသလား။ ပြီးရင် — အခု ဒါမှမဟုတ် လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | right now and the past 7 days |
| Suggested cadence | only after SIGN-SCREEN-01 option 29, option 3 when pregnant, or SIGN-SWELL-01 option 5; the later design may show it weekly from 20 weeks of pregnancy until a few weeks after birth (bank's own suggestion, following "from 20 weeks" and "days or weeks after your baby is born" [S150]) |
| Answer type | single choice (part A, asked only when the profile does not record a pregnancy now), then multiple choice (part B); option B9 clears the others |
| Range and unit | — |
| Options | see tables below. B1 names paracetamol as the simple painkiller because it is usually the best painkiller in pregnancy and breastfeeding [S077] |
| Applies to | women 18+ who are pregnant now (profile; any week: pre-eclampsia is most likely from 20 weeks but can happen at any point in pregnancy [S150]), who gave birth in the last few weeks (part A, because the profile does not record a recent birth; open question), or whose pregnancy is not known (spec §4.6: never silently assumed not pregnant). "Prefer not to answer" in part A still shows part B, worded "if you are pregnant or gave birth in the last few weeks". **Higher risk (profile):** diabetes, high blood pressure, kidney disease, pre-eclampsia in a past pregnancy, age 40 or over, or BMI 35 or obesity [S150, S151] (the profile records high blood pressure in a past pregnancy); the same levels, and the result names the risk |
| Follow-up | — |
| Organ links | Uterus and Blood Vessels: pre-eclampsia is a high blood pressure disorder of pregnancy (strong) [S150, S151]. Brain: it can lead to fits (eclampsia) and stroke (strong) [S150, S151]. Liver and Kidney: it can cause organ damage including HELLP syndrome (a rare liver and blood disorder) and kidney damage (strong) [S150, S151] |
| What it can lead to | Pre-eclampsia can lead to serious, possibly life-threatening problems: fits (eclampsia), HELLP syndrome, kidney and liver organ damage, stroke and stillbirth [S150, S151]. It affects 3–8% of women who give birth, and high blood pressure disorders cause about 16% of maternal deaths worldwide [S151]. **Early signs are silent:** high blood pressure and protein in the pee are rarely noticed and are found at pregnancy check-ups [S150], so "none of these" is never reassurance: the result always says to keep going to pregnancy check-ups for blood pressure and pee tests [S150, S151] |
| Warning rule | Any of B1–B7: **urgent, get checked immediately**: "go to your clinic, hospital or midwife now; if you have the number of your maternity unit or midwife, call them" (NHS: "Get urgent medical help" and "Any of these symptoms can be serious and need to be checked immediately" [S150]; WHO: "seek medical attention" during pregnancy or after childbirth [S151]). B8 (a fit): **emergency now** (192: verify locally, needs a doctor's check [S114]): fits (eclampsia) can be life-threatening [S150, S151]; the level is the bank's mapping (needs a doctor's check). B7 (vomiting): the NHS lists it with no week limit [S150], while WHO lists "nausea and vomiting (after the first trimester)" [S151]; the bank follows the NHS, so vomiting early in pregnancy also gets the urgent level (needs a doctor's check). B9 after SIGN-SCREEN-01 option 29: the screen's level stays (urgent, get checked immediately) [S150]. Part A option 3 (neither): part B is not asked; a ticked headache stays with SIGN-STROKE-01 and swelling with SIGN-SWELL-01. Bleeding in pregnancy is asked in SIGN-WOMEN-01 |
| Replaces | — |
| Overlaps tracker | 15, 53, 65, 66, 123, 137 |
| Confidence | strong source |
| Sources | S077, S114, S150, S151 |

Part A: pregnancy or recent birth (only when the profile does not record a pregnancy now)

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | I am pregnant now | အခု ကိုယ်ဝန် ရှိနေပါတယ် | part B is asked; offered as a profile update | pregnant woman |
| A2 | I gave birth in the last few weeks | ပြီးခဲ့တဲ့ ရက်သတ္တပတ် အနည်းငယ်အတွင်း ကလေး မွေးခဲ့ပါတယ် | part B is asked [S150] | mother holding a baby |
| A3 | Neither | နှစ်ခုလုံး မဟုတ်ပါ | part B is not asked | — |
| A4 | Prefer not to answer | မဖြေလိုပါ | part B is still asked (safe wording) | closed lock |

Part B: signs

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | A severe headache that does not go away with a painkiller such as paracetamol | ပါရာစီတမောလို အကိုက်အခဲပျောက်ဆေး သောက်တာတောင် မပျောက်တဲ့ ပြင်းထန်တဲ့ ခေါင်းကိုက်တာ | urgent, get checked immediately [S150, S151] | woman holding her head; a tablet with a cross |
| B2 | Blurred vision, flashing lights, or seeing spots | အမြင် ဝါးတာ၊ မီးလက်သလို မြင်တာ ဒါမှမဟုတ် အစက်အပြောက်တွေ မြင်တာ | urgent, get checked immediately [S150, S151] | eye with flashes and spots |
| B3 | Pain below the ribs (upper belly) | နံရိုးအောက် (ဗိုက်အပေါ်ပိုင်း) မှာ နာတာ | urgent, get checked immediately [S150, S151] | hand pressed just under the ribs |
| B4 | Sudden swelling of the face, hands or feet | မျက်နှာ၊ လက် ဒါမှမဟုတ် ခြေထောက် ရုတ်တရက် ရောင်လာတာ | urgent, get checked immediately [S150, S151] | puffy face and hands |
| B5 | Feeling very unwell | အရမ်း နေမကောင်း ဖြစ်တာ | urgent, get checked immediately [S150] | woman lying down, looking ill |
| B6 | Heartburn that does not go away with heartburn medicine | ရင်ပူဆေး သောက်တာတောင် မပျောက်တဲ့ ရင်ပူတာ | urgent, get checked immediately [S150] | chest with a small flame; medicine bottle with a cross |
| B7 | Vomiting | အန်တာ | urgent, get checked immediately [S150]; see the warning rule [S151] | woman vomiting |
| B8 | A fit (seizure) | တက်တာ (အကြောဆွဲတာ) | emergency now (bank's mapping) [S150, S151] | person lying down with jerking lines; red phone with 192 |
| B9 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | see the warning rule | question mark |

### SIGN-WOMEN-01 — Unusual bleeding from the vagina (optional)
| Field | Value |
|---|---|
| Area | Warning signs: private signs, women (unusual vaginal bleeding) |
| Purpose | signs |
| English | About the bleeding: tick everything that is true. You can skip this question. |
| Burmese | သွေးဆင်းတာနဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ (needs a native speaker's check) |
| Time window | past 7 days, including now; option 4 asks about the periods in general |
| Suggested cadence | only after SIGN-SCREEN-01 option 30 |
| Answer type | multiple choice (tick several), optional, with a 1-tap emergency follow-up for options 5 and 6; options 7 and 8 clear the others |
| Range and unit | — |
| Options | see table below. Each option asks about bleeding as a body sign; nothing is asked about sexual activity or partners (spec §4.3). For clots, the NHS compares about 2.5 cm to a British coin [S133]; the picture shows a 2.5 cm circle next to a ruler until a native speaker picks a Myanmar object of that size (open question) |
| Applies to | women 18+ (profile), optional, with "prefer not to answer". Option 1 for women whose profile says periods stopped, or whose period status is not known (the wording "after your periods stopped for good" keeps it safe for everyone). Option 5 for women whose profile does not say periods stopped. Option 6 for women who are pregnant (profile) or whose pregnancy is not known (never assumed not pregnant: worded "if you are pregnant"). **Age for option 1:** 55 and over, NICE says refer; under 55, NICE says consider a referral [S129]. **Profile hormones or birth-control medicine:** hormonal contraception is a common cause of bleeding between periods [S131]; because the profile groups hormones and birth-control pills in one field and a user cannot confirm bleeding is caused by HRT, option 1 is not automatically downgraded (always checked) [S129, S132] |
| Follow-up | If option 5 (`late/missed period + bleeding + belly pain`) or option 6 (`pregnant and bleeding`): "Do you have any of these? Tick all that apply." / "အောက်ပါအရာတွေထဲက တစ်ခုခု ရှိပါသလား။ ရှိတာ အားလုံးကို ရွေးပါ။" Choices: `Heavy bleeding (soaking a pad soon after putting it on)` (`သွေး အရမ်းများတာ — ပက်ဒ် ကပ်ပြီး မကြာခင် စိုရွှဲသွားတာ`); `Severe or sharp sudden pain in your tummy` (`ဗိုက်ထဲ ရုတ်တရက် စူးပြီး ပြင်းပြင်းထန်ထန် နာတာ`); `Pain in the tip of your shoulder` (`ပခုံးထိပ်မှာ နာတာ`); `Feeling sick, faint, dizzy, very pale, or losing consciousness` (`ပျို့တာ၊ မူးဝေတာ၊ အရမ်း ဖြူဖျော့တာ ဒါမှမဟုတ် သတိလစ်မလို ဖြစ်တာ`); `None of these` (`ဒါတွေ တစ်ခုမှ မရှိပါ`) [S183, S184] |
| Organ links | Uterus: bleeding after sex, between periods or after the menopause can be a sign of cervical or womb cancer (strong) [S129, S130, S132]; bleeding in pregnancy or a missed period with bleeding and tummy pain can be an ectopic pregnancy or pregnancy complication (strong) [S131, S183, S184]; bleeding after the menopause can also come from ovarian cancer (moderate; the ovaries are not among the 16 organs, so placing it under Uterus is the bank's own) [S132] |
| What it can lead to | These signs are very common and have many causes, such as hormonal contraception, small growths (polyps or fibroids), infections such as chlamydia, and dryness [S130, S131]. Bleeding in pregnancy is not always serious, but heavy bleeding, severe belly pain, shoulder pain, or feeling faint or dizzy need emergency care immediately [S183, S184]. Bleeding after the menopause is not usually serious, but it can be a sign of cancer, which may be easier to treat when found early [S132]; bleeding between periods or after sex can sometimes be a sign of cancer too [S131]. Untreated chlamydia and gonorrhoea can cause pelvic inflammatory disease, infertility and ectopic pregnancy [S139]. Heavy periods can leave a person tired or short of breath a lot [S133]. The result adds: "Try not to be embarrassed: doctors and nurses are used to talking about these signs" (from S130) |
| Warning rule | Options 5 and 6 with any emergency follow-up item (heavy bleeding soaking a pad, severe/sharp sudden tummy pain, shoulder pain, feeling sick/faint/dizzy/very pale, or losing consciousness): **emergency now** (192: verify locally, needs a doctor's check [S114]) [S183, S184]. Options 5 and 6 without those emergency signs (light bleeding/spotting with no or mild pain): **urgent, today** (contact maternity unit/clinic/doctor immediately [S131, S183, S184]). Option 1, even a small amount or only once [S132]: **urgent, within 2 weeks** at age 55+ (NICE suspected cancer pathway referral [S129]) and under 55 (NICE `1.5.14` consider pathway referral; bank treats "consider" this way, needs a doctor's check [S129]; not downgraded automatically from the profile's combined hormones/birth-control field — only a doctor can confirm HRT is the cause [S129, S132]). Options 2 and 3: **see a doctor soon** (NHS: "see a GP or go to a sexual health clinic"; the bank says "a doctor or health worker") [S130, S131]. Option 4: **see a doctor soon** (heavy periods that affect daily life or have gone on for some time) [S133]. Option 7: stores nothing. Option 8: asked again next week |
| Replaces | — |
| Overlaps tracker | 157, 160, 161 |
| Confidence | needs a doctor's check |
| Sources | S114, S129, S130, S131, S132, S133, S139, S183, S184 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Bleeding after my periods stopped for good (after the menopause), even a little or only once | ရာသီ လုံးဝ ဆုံးသွားပြီးနောက် (သွေးဆုံးပြီးနောက်) သွေးဆင်းတာ — နည်းနည်းလေး ဒါမှမဟုတ် တစ်ခါပဲ ဖြစ်ရင်တောင် | 55+ and under 55: urgent within 2 weeks [S129, S132] | calendar with crossed-out months and one red drop |
| 2 | Bleeding between periods | ရာသီ နှစ်ခါကြား ရက်တွေမှာ သွေးဆင်းတာ | see a doctor soon [S130, S131] | calendar with a red drop between two period marks |
| 3 | Bleeding during or after sex | လိင်ဆက်ဆံနေစဉ် ဒါမှမဟုတ် ပြီးနောက် သွေးဆင်းတာ | see a doctor soon [S130, S131] | calendar with a small red drop (no body picture) |
| 4 | Very heavy periods: changing a pad every 1 to 2 hours, periods lasting more than 7 days, clots bigger than about 2.5 cm, or blood coming through to clothes or bedding | ရာသီသွေး အရမ်းများတာ — ၁ နာရီ ဒါမှမဟုတ် ၂ နာရီတိုင်း အမျိုးသမီးသုံး ပက်ဒ် လဲရတာ၊ ရာသီ ၇ ရက်ထက် ပိုကြာတာ၊ ၂.၅ စင်တီမီတာလောက်ထက် ကြီးတဲ့ သွေးခဲတွေ ပါတာ၊ ဒါမှမဟုတ် အဝတ်အစား ဒါမှမဟုတ် အိပ်ရာကို သွေး ပေါက်ထွက်တာ | see a doctor soon [S133] | pad next to a clock showing 1–2 hours; a 2.5 cm circle next to a ruler |
| 5 | My period is late or missed, and I have bleeding and pain in my belly | ရာသီ နောက်ကျနေတာ ဒါမှမဟုတ် မလာတာ၊ ပြီးတော့ သွေးဆင်းပြီး ဗိုက်ထဲ နာတယ် | follow-up checks emergency signs; else urgent today (possible ectopic pregnancy) [S131, S184] | calendar with a missing period mark; hand on the lower belly |
| 6 | I am pregnant and bleeding | ကိုယ်ဝန် ရှိနေပြီး သွေးဆင်းနေတယ် | follow-up checks emergency signs; else urgent today [S183] | pregnant woman with a red drop |
| 7 | Prefer not to answer | မဖြေလိုပါ | stores nothing | closed lock |
| 8 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-WOMEN-02 — Bloating, feeling full, lower belly pain (optional)
| Field | Value |
|---|---|
| Area | Warning signs: private signs, women (belly and pelvis signs) |
| Purpose | signs |
| English | In the past month, which of these did you have? Then: how often? You can skip this question. |
| Burmese | လွန်ခဲ့တဲ့ ၁ လအတွင်း အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ပြီးရင် — ဘယ်လောက် ခဏခဏ ဖြစ်ခဲ့ပါသလဲ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ (needs a native speaker's check) |
| Time window | past month (NICE counts "more than 12 times per month" [S129]) |
| Suggested cadence | only after SIGN-SCREEN-01 option 32; asked again next month while the signs go on |
| Answer type | multiple choice (part A), optional, A6 and A7 clear the others; then single choice (part B) |
| Range and unit | — |
| Options | see tables below |
| Applies to | women 18+ (profile), optional, with "prefer not to answer". NICE: "especially if they are aged 50 or over" [S129]; the bank uses this only to raise the level of part B option 2 at 50+ (needs a doctor's check). No source was opened for women whose ovaries were removed (profile operations); they get the same questions |
| Follow-up | — |
| Organ links | Uterus: these can be signs of ovarian cancer (moderate; the ovaries are not among the 16 organs, so placing it under Uterus is the bank's own) [S129] |
| What it can lead to | Bloating, feeling full quickly, losing appetite, pain in the lower belly or pelvis, and needing to pee more often or more urgently, when they keep happening, are reasons for a doctor to do tests for ovarian cancer [S129]. These signs have many other causes; the tests help find out why |
| Warning rule | Part B option 1 (more than 12 times in the past month, or nearly all the time), any age: **see a doctor soon** and ask about tests (NICE: carry out tests in primary care; no time limit is given) [S129]. Part B option 2: age 50+ **see a doctor soon** (the bank's reading of "especially if they are aged 50 or over" [S129], needs a doctor's check); under 50 keep watching, asked again next month, and advise returning to a doctor if the symptoms become more frequent or persistent, or both [S129]. Part B option 3: as option 2, with a tip to mark the days on a calendar. A3 also opens SIGN-WEIGHT-01 (unexplained loss of appetite at any adult age is **urgent, within 2 weeks** in NICE [S110]). A6: stores nothing. A7: asked again next month |
| Replaces | — |
| Overlaps tracker | 58, 59, 60, 90, 119, 131, 161 |
| Confidence | reasonable |
| Sources | S110, S129 |

Part A: signs

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | A bloated, swollen-feeling belly that does not go down | ဗိုက်ပွပြီး ဖောင်းနေသလို ခံစားရတာ၊ ပြန်မကျသွားဘူး | ovarian-cancer sign when it keeps happening [S129] | belly outline with a round swelling |
| A2 | Feeling full quickly when eating | နည်းနည်း စားရုံနဲ့ ဗိုက် မြန်မြန် ပြည့်တာ | as A1 [S129] | small plate next to a full belly |
| A3 | Losing my appetite | စားချင်စိတ် ပျောက်တာ | as A1 [S129]; opens SIGN-WEIGHT-01 [S110] | plate of rice left untouched |
| A4 | Pain in the lower belly or the pelvis | ဗိုက်အောက်ပိုင်း ဒါမှမဟုတ် ဆီးစပ်ပိုင်းမှာ နာတာ | as A1 [S129] | hand on the lower belly |
| A5 | Needing to pee more often or more urgently | ဆီး ပိုခဏခဏ သွားချင်တာ ဒါမှမဟုတ် ဆီး မအောင့်နိုင်တာ | as A1 [S129] | toilet with an up arrow |
| A6 | Prefer not to answer | မဖြေလိုပါ | stores nothing | closed lock |
| A7 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | asked again next month | — |

Part B: how often

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | More than 12 times in the past month, or nearly all the time | လွန်ခဲ့တဲ့ ၁ လအတွင်း ၁၂ ကြိမ်ထက် ပိုဖြစ်တယ်၊ ဒါမှမဟုတ် အမြဲလိုလို ဖြစ်နေတယ် | see a doctor soon, ask about tests [S129] | calendar with more than 12 days marked |
| B2 | 12 times or fewer | ၁၂ ကြိမ် ဒါမှမဟုတ် အဲဒီထက် နည်းတယ် | 50+ see a doctor soon; under 50 keep watching [S129] | calendar with a few days marked |
| B3 | I'm not sure | မသေချာပါ | as B2 | question mark |

### SIGN-BREAST-01 — Breast or armpit changes (optional)
| Field | Value |
|---|---|
| Area | Warning signs: private signs, women (breast) |
| Purpose | signs |
| English | What did you notice in your breast or armpit? Tick all that apply. You can skip this question. |
| Burmese | ရင်သား ဒါမှမဟုတ် ချိုင်းမှာ ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ (needs a native speaker's check) |
| Time window | past 7 days, for changes that are new or not normal for you |
| Suggested cadence | only after SIGN-SCREEN-01 option 31 |
| Answer type | multiple choice (tick several), optional, with a follow-up single choice for option 5; options 7 and 8 clear the others |
| Range and unit | — |
| Options | see table below. Skin colour change is described as "darker than usual" (brown skin) as well as "red", following the NHS [S134] |
| Applies to | women 18+ (profile), optional, with ages from the profile: **30 and over** for a breast or armpit lump; **50 and over** for changes in one nipple only [S129]. Under 30 a lump is still checked ("see a doctor soon"; NICE: non-urgent referral) [S129, S134]: age only raises a level. **Pregnant or breastfeeding (profile):** liquid from the nipple counts as a sign only when not pregnant or breastfeeding [S134], so option 5 leaves out the liquid part for them. **Pregnancy unknown** for a woman: option 5 adds "unless you are pregnant or breastfeeding" so it is safe for everyone. **Men:** this entry follows a page for women [S134]; no source on breast signs in men was opened (open question) |
| Follow-up | If option 5: "Is it one nipple, or both?" / "နို့သီးခေါင်း တစ်ဖက်တည်းလား၊ နှစ်ဖက်လုံးလား။" Options: One nipple only (တစ်ဖက်တည်း); Both (နှစ်ဖက်လုံး); I'm not sure (မသေချာပါ), treated as one nipple only (bank's own safe choice). Picture: two nipples, one highlighted |
| Organ links | The breast is not among the 16 organs, so breast cancer has no organ link (open question) |
| What it can lead to | A lump or another change in the breast or armpit can be a sign of breast cancer and should be checked by a doctor [S134]. Breast pain by itself is not usually a sign of breast cancer [S134] |
| Warning rule | Option 1: age 30+ **urgent, within 2 weeks** (NICE suspected cancer pathway referral for a lump "with or without pain") [S129]; under 30 **see a doctor soon** (NICE non-urgent referral; NHS "see a GP") [S129, S134]. Option 2: age 30+ **urgent, within 2 weeks** (NICE: consider a pathway referral for an unexplained armpit lump; the bank treats "consider" this way elsewhere) [S129]; under 30 **see a doctor soon** [S134]. Option 3: **urgent, within 2 weeks** at any age (NICE: consider a pathway referral for skin changes that suggest breast cancer [S129]; whether a change suggests cancer is a doctor's judgement, so this is the bank's reading, needs a doctor's check) [S134]. Option 4: **see a doctor soon** [S134]. Option 5: age 50+ in one nipple only (or not sure): **urgent, within 2 weeks** [S129]; otherwise **see a doctor soon** [S134]. Option 6: keep watching (breast pain by itself is not usually a sign [S134]); with a family history of cancer in the profile, **see a doctor soon** (NHS: breast or armpit pain with breast or ovarian cancer in the family [S134]; the profile records "cancer" without its type, so the bank uses any family cancer, needs a doctor's check). Option 7: stores nothing. Option 8: asked again next week |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | needs a doctor's check |
| Sources | S129, S134 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | A lump or swelling in the breast or chest | ရင်သား ဒါမှမဟုတ် ရင်ဘတ်မှာ အဖု ဒါမှမဟုတ် ရောင်တာ | 30+ urgent within 2 weeks; under 30 see a doctor soon [S129, S134] | simple outline of a breast with a small dot |
| 2 | A lump or swelling in the armpit | ချိုင်းမှာ အဖု ဒါမှမဟုတ် ရောင်တာ | 30+ urgent within 2 weeks; under 30 see a doctor soon [S129, S134] | armpit outline with a small dot |
| 3 | The skin of the breast has changed: dimpled like orange peel, or darker or redder than usual | ရင်သားက အသားအရေ ပြောင်းလဲတာ — လိမ္မော်သီးအခွံလို အပေါက်သေးသေးလေးတွေ ချိုင့်နေတာ၊ ဒါမှမဟုတ် ပုံမှန်ထက် ညိုလာတာ နီလာတာ | urgent, within 2 weeks [S129, S134] | orange-peel texture next to a breast outline |
| 4 | One or both breasts changed in size or shape | ရင်သား တစ်ဖက် ဒါမှမဟုတ် နှစ်ဖက်လုံး အရွယ်အစား ဒါမှမဟုတ် ပုံသဏ္ဌာန် ပြောင်းလဲတာ | see a doctor soon [S134] | two breast outlines of different shapes |
| 5 | A change in a nipple: liquid coming out when not pregnant or breastfeeding (it may have blood in it), the nipple turning inwards, or a rash on it | နို့သီးခေါင်း ပြောင်းလဲတာ — ကိုယ်ဝန်မရှိ၊ နို့မတိုက်ဘဲ အရည် ထွက်တာ (သွေး ပါနိုင်တယ်)၊ နို့သီးခေါင်း အထဲကို ချိုင့်ဝင်သွားတာ ဒါမှမဟုတ် အနီကွက် အဖုအပိမ့် ထွက်တာ | see the follow-up [S129, S134] | nipple outline with a drop; a nipple turned in |
| 6 | Pain in the breast or armpit, and nothing else | တခြား ဘာမှ မရှိဘဲ ရင်သား ဒါမှမဟုတ် ချိုင်းမှာ နာတာ | keep watching; see the warning rule [S134] | breast outline with small pain lines |
| 7 | Prefer not to answer | မဖြေလိုပါ | stores nothing | closed lock |
| 8 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week | question mark |

### SIGN-MEN-01 — Erection problems (optional)
| Field | Value |
|---|---|
| Area | Warning signs: private signs, men (erection problems) |
| Purpose | signs |
| English | In the past month, how often did you have trouble getting an erection or keeping it? You can skip this question. |
| Burmese | လွန်ခဲ့တဲ့ ၁ လအတွင်း လိင်တံ မတောင်တာ ဒါမှမဟုတ် ကြာကြာ မတောင်နိုင်တာ ဘယ်လောက် ခဏခဏ ဖြစ်ခဲ့ပါသလဲ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ (needs a native speaker's check) |
| Time window | past month |
| Suggested cadence | only after SIGN-SCREEN-01 option 33 |
| Answer type | single choice, optional |
| Range and unit | — |
| Options | see table below. The question asks about a body sign only; nothing is asked about sexual activity or partners (spec §4.3). Pictures use a heart and blood-vessel symbol, never a body |
| Applies to | men 18+ (profile), optional, with "prefer not to answer". No age threshold: the NHS gives none [S135]; the study that found erection problems coming before heart problems followed men aged 55 and over [S137], and no opened source gives an age band (open question), so the same level is used at every age. **Profile high blood pressure, high cholesterol, diabetes, depression, anxiety, smoking now, alcohol now, or regular medicines (e.g. blood-pressure or mental-health medicines):** these are among the causes, and some prescribed medicines can also cause it — never stop your medicines without asking your doctor [S135, S058, S071]; the result names them |
| Follow-up | — |
| Organ links | Blood Vessels and Heart: erection problems that keep happening can be caused by high blood pressure or high cholesterol (strong) [S135], and men with erection problems have a higher risk of heart disease, about 1.5 times (strong; studies that followed men over time) [S136, S137]. Brain and Blood Vessels: a higher risk of stroke (strong; same studies) [S136]. Pancreas: diabetes can cause erection problems (strong) [S135]. Brain: depression or anxiety can cause them (moderate) [S135]. Placing erection problems under Blood Vessels and Heart is the bank's own reading of S135–S138 (needs a doctor's check) |
| What it can lead to | Most men sometimes fail to get or keep an erection, often because of stress, tiredness or too much alcohol, and this is usually nothing to worry about [S135]. When it keeps happening, it can be a sign of a treatable condition such as high blood pressure, high cholesterol, diabetes, depression, anxiety or hormone problems [S135]. Some prescribed medicines can also cause it — never stop your medicines without asking your doctor (a doctor may adjust or switch the medicine) [S135]. In studies that followed men for years, men with erection problems had a higher risk of heart disease and stroke [S136]; in some men aged 55 and over it came before heart problems, so experts advise checking heart and blood-vessel risk (blood pressure, blood sugar, cholesterol) [S137, S138]. Smoking and alcohol can also cause erection problems [S058, S071]. The NHS advises seeing a doctor before buying medicines for this online [S135]; medicines bought without a prescription from a shop are not covered by the source (open question) |
| Warning rule | Option 3: **see a doctor soon** for a heart and blood-vessel risk check (NHS: "See a GP or go to a sexual health clinic if erection problems keep happening" [S135]; risk check [S136, S137, S138]). Option 2: keep watching (occasional problems are common [S135]). Option 4: asked again next month. Options 1 and 5: no warning; option 5 stores nothing. No source gives an urgent or emergency level for erection problems alone; chest pain or breathlessness goes to SIGN-CHEST-01 or SIGN-BREATH-01 |
| Replaces | — |
| Overlaps tracker | 151 |
| Confidence | needs a doctor's check |
| Sources | S058, S071, S135, S136, S137, S138 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Never | မဖြစ်ခဲ့ပါ | no sign | green tick |
| 2 | Only now and then (for example when tired, stressed, or after drinking alcohol) | တစ်ခါတလေပဲ (ဥပမာ — ပင်ပန်းတဲ့အခါ၊ စိတ်ဖိစီးတဲ့အခါ ဒါမှမဟုတ် အရက် သောက်ပြီးတဲ့အခါ) | keep watching [S135] | heart symbol with a small cloud |
| 3 | It keeps happening (most times, or again and again) | ခဏခဏ ဖြစ်နေတယ် (အကြိမ်တော်တော်များများ) | see a doctor soon for a heart and blood-vessel check [S135, S136, S138] | heart symbol with a blood-vessel line, next to a doctor |
| 4 | I'm not sure | မသေချာပါ | asked again next month | question mark |
| 5 | Prefer not to answer | မဖြေလိုပါ | stores nothing | closed lock |

### SIGN-GENITAL-01 — Sores, discharge or itching on the private parts (optional)
| Field | Value |
|---|---|
| Area | Warning signs: private signs (sores, discharge, itching on or around the private parts) |
| Purpose | signs |
| English | What did you notice on or around your private parts? Tick all that apply. You can skip this question. |
| Burmese | လိင်အင်္ဂါ ဒါမှမဟုတ် အနားတစ်ဝိုက်မှာ ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ (needs a native speaker's check) |
| Time window | past 7 days, including now |
| Suggested cadence | only after SIGN-SCREEN-01 option 34 or 35, or SIGN-SUGAR-01 option 6 with other private-part signs |
| Answer type | multiple choice (tick several), optional, with 1-tap follow-ups for persistent/first-time discharge; options 9 and 10 clear the others |
| Range and unit | — |
| Options | see table below. The question asks about body signs only; nothing is asked about sexual activity or partners (spec §4.3), even though the NHS page mentions them [S140]. Pictures are simple icons, never body pictures |
| Applies to | everyone 18+, optional, with "prefer not to answer"; option 4 names the vagina or the penis by the profile's sex; option 8 men only [S110]. **Women 55 and over:** first-time unexplained vaginal discharge (`1.5.13`) [S129]. **Pregnant (profile):** the NHS says to get checked if pregnant with these signs [S140], and STIs can cause pregnancy problems [S139]; the same level, and the result adds "tell the health worker who looks after your pregnancy". **Pregnancy unknown** for a woman: the result adds "if you are pregnant, tell your midwife or health worker quickly [S139, S140]". **Profile diabetes:** itching and thrush that keeps coming back can be a diabetes sign [S126] |
| Follow-up | (a) If option 1 (`sores/ulcers`) or option 3 (`warts/lumps`): "Has this sore, ulcer or lump stayed for weeks without healing, stayed after treatment, or kept coming back?" / "ဒီအနာ ဒါမှမဟုတ် အဖုက ရက်သတ္တပတ် ကြာတဲ့အထိ မပျောက်ဘဲ ကျန်နေတာ၊ ဆေးကုသပြီးတာတောင် မပျောက်တာ ဒါမှမဟုတ် ပြန်ပြန်ပေါ်လာနေတာလား။" Yes / No / I'm not sure [S110, S129]. (b) If option 4 (`unusual vaginal discharge`) and woman aged 55+: "Is this the first time you have had this discharge?" / "ဒီလို အရည်ထွက်တာ ပထမဆုံးအကြိမ် ဖြစ်တာလား။" Yes / No / I'm not sure [S129 `1.5.13`] |
| Organ links | Uterus: untreated chlamydia and gonorrhoea can cause pelvic inflammatory disease, infertility and ectopic pregnancy (strong) [S139]. Pancreas: itching around the private parts or repeated thrush can be a sign of diabetes (strong) [S126]. Bladder: pain when peeing, through SIGN-URINE-01 [S124]. The penis, testicles and vulva are not among the 16 organs (open question) |
| What it can lead to | These signs can come from a sexually transmitted infection (STI) [S140]. STIs can lead to infertility, pregnancy problems and some cancers, and can raise the risk of HIV [S139]. **Most STIs give no signs** [S139, S140]; the only way to know for sure is a test [S140], so "none of these" is never reassurance, and the result offers the suggestion of a test to anyone, without asking why. Rapid tests exist for syphilis, hepatitis B and HIV [S139]. Itching and repeated thrush can also be a sign of diabetes [S126]. NICE advises urgent cancer checks for a painless lump/swelling/change in a testicle (`1.6.7`), an unexplained/persistent lump or sore around the vulva (`1.5.17`), vaginal entrance (`1.5.18`) or anus (`1.3.6`), or first-time unexplained vaginal discharge at age 55+ (`1.5.13`) [S110, S129] |
| Warning rule | Option 8 (`men: painless lump, swelling, or change in shape/feel of a testicle` [S110 `1.6.7`]): **urgent, within 2 weeks** (bank's mapping of NICE pathway referral, needs a doctor's check). Option 1 or 3 with follow-up (a) = Yes (unhealed/persistent sore, ulcer or lump around vulva, vaginal entrance, penis or anus): **urgent, within 2 weeks** [S110 `1.3.6`, S129 `1.5.17`/`1.5.18`] (bank's mapping of "consider", needs a doctor's check). Option 4 in women 55+ with follow-up (b) = Yes (`first-time unexplained vaginal discharge`): **urgent, within 2 weeks** [S129 `1.5.13`] (needs a doctor's check). Options 1–6 otherwise: **see a doctor soon** (NHS: "go to a sexual health clinic"; the bank says "a doctor or health worker" [S140]; WHO: in many countries health workers treat discharge and sores on the day they see them [S139]). Option 5 also suggests a blood-sugar test and opens SIGN-SUGAR-01 [S126]. Option 7 (`pain or burning when peeing`): opens SIGN-URINE-01 for the infection level [S124], **and keeps the STI-testing reminder [S140]**. Option 9: stores nothing. Option 10: asked again next week; the result says that most STIs give no signs [S139, S140]. Unusual bleeding from the vagina is asked in SIGN-WOMEN-01 |
| Replaces | — |
| Overlaps tracker | 147, 163, 164, 166 |
| Confidence | needs a doctor's check |
| Sources | S110, S124, S126, S129, S139, S140 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Sores or ulcers | အနာ ဒါမှမဟုတ် အနာပေါက် | see a doctor soon; urgent within 2 weeks if persistent/unhealed [S110, S129, S139, S140] | simple shield icon with a small dot |
| 2 | Blisters | အရည်ကြည်ဖု | see a doctor soon [S140] | shield icon with small bubbles |
| 3 | Warts, lumps or skin growths | ကြွက်နို့၊ အဖု ဒါမှမဟုတ် အသားပို ထွက်တာ | see a doctor soon; urgent within 2 weeks if persistent/unexplained [S110, S129, S140] | shield icon with small bumps |
| 4 | Unusual discharge from the vagina, penis or bottom | မိန်းမကိုယ်၊ လိင်တံ ဒါမှမဟုတ် စအိုက ပုံမှန်မဟုတ်တဲ့ အရည် ထွက်တာ | see a doctor soon; women 55+ first-time urgent within 2 weeks [S129, S139, S140] | shield icon with a drop |
| 5 | Itching, or thrush that keeps coming back | ယားတာ ဒါမှမဟုတ် မှိုပိုး ခဏခဏ ပြန်ဖြစ်တာ | see a doctor soon; blood-sugar test [S126, S140] | shield icon with scratch lines |
| 6 | A rash | အနီကွက် အဖုအပိမ့် ထွက်တာ | see a doctor soon [S140] | shield icon with red spots |
| 7 | Pain or burning when peeing | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ | opens SIGN-URINE-01 [S124] AND keeps STI test reminder [S140] | toilet with a small flame |
| 8 | (men) A painless lump, swelling, or change in shape or feel of a testicle | (အမျိုးသားများ) ဝှေးစေ့မှာ နာကျင်မှု မရှိဘဲ အဖုထွက်တာ၊ ရောင်တာ ဒါမှမဟုတ် ပုံသဏ္ဌာန်၊ အထိအတွေ့ ပြောင်းလဲတာ | urgent, within 2 weeks [S110] | simple shield icon (no body picture) |
| 9 | Prefer not to answer | မဖြေလိုပါ | stores nothing | closed lock |
| 10 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | asked again next week; most STIs give no signs [S139, S140] | question mark |

## Trend measures

Body measures and readings change slowly. These entries build a trend over months: weight, waist, blood pressure, and blood sugar for people with diabetes. Rules for every TREND entry:

- The health profile already records height, weight and waist, and a dated blood-pressure, fasting-sugar and HbA1c reading. A TREND answer is a **new dated measurement**, never a request to fill those profile fields again; the newest value is offered as a profile update.
- **BMI is never asked.** The app works it out from the profile's height and the newest weight: weight (kg) ÷ height (m)² [S141]. If the profile has no height, the result invites the person to add it in the profile.
- Every reading has "I don't have a …" (scale, tape measure, machine or meter) and "I don't know" answers, and never stores a guess as a number.
- One reading is never a diagnosis. WHO diagnoses high blood pressure only when readings are high on two different days [S147]; results say a reading is "above the high level" and suggest the next step.
- **Blood sugar at home is for people with diabetes only** [S158]. Other people are not asked to check at home: the profile's fasting-sugar or HbA1c result is read with the bands in S153 and S154, and people with risk factors are told to ask a doctor about a test [S153]. There is no cholesterol check-in: no opened source covers home checks, so only the profile reading is used.

### TREND-WEIGHT-01 — Weight
| Field | Value |
|---|---|
| Area | Weight |
| Purpose | trend, signs |
| English | How much do you weigh? Use a reading from a scale in the past 7 days. |
| Burmese | သင့် ကိုယ်အလေးချိန် ဘယ်လောက် ရှိပါသလဲ။ လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ချိန်ခွင်နဲ့ ချိန်ထားတဲ့ အလေးချိန်ကို ဖြည့်ပါ။ (needs a native speaker's check) |
| Time window | past 7 days (the latest reading) |
| Suggested cadence | monthly; people with heart failure in the profile may choose weekly (bank's own; no opened source says how often) |
| Answer type | number with unit (+/− stepper, kg or lb as in the profile), plus "I don't have a scale" (ချိန်ခွင် မရှိပါ), "No, not in the past 7 days" (မချိန်ခဲ့ပါ၊ ဒီ ၇ ရက်အတွင်း မချိန်ဖြစ်ပါ) and "I don't know" (မသိပါ) buttons |
| Range and unit | 10–300 kg, step 0.1, or 22–660 lb, step 0.5 (the profile's weight limits). The three buttons store no number. Picture: a bathroom scale |
| Options | — |
| Applies to | everyone 18+. **BMI bands** (on the result, worked out from the profile's height; not shown in the question): below 16.0 severe/extreme thinness (markedly increased risk for ill-health, poor physical performance, lethargy and even death [S142]); below 17.0 thinness and below 18.5 underweight [S142]; 18.5 to 22.9 healthy range (implied by S142 and S144); 23 to 27.4 overweight and 27.5 or more obese for people of Asian background, who have health risks at a lower BMI [S144]; WHO's further action points at 32.5 and 37.5 [S143]. WHO's international cut-offs (25 overweight, 30 obese) [S141, S142] are shown only beside the Asian ones, to compare with Myanmar's survey figures [S154]. Myanmar is not named in S143; the NHS uses the lower bands for "other Asian" backgrounds [S144]. BMI cannot tell muscle from fat [S144]. **Pregnant (profile or GATE-PREG-01):** no BMI band and no weight-change message. WHO speaks of "appropriate weight gain during pregnancy" [S141], but no opened source gives the amounts, so the result says "your health worker will check how much weight you are gaining" (bank's own, needs a doctor's check). **Pregnancy unknown** for a woman: the bands are shown with "if you are pregnant, these bands do not apply" (bank's own). **Age:** no opened source gives different bands for ages 18–24, 65 and over, or 80 and over [S141, S143, S144]; the same bands are used at every adult age (needs a doctor's check). **Heart failure (profile):** sudden weight gain is an urgent sign [S106]; see the follow-up |
| Follow-up | Only when the profile lists heart failure and the weight is higher than the last reading: "Did this weight come on suddenly, over a few days?" / "ဒီကိုယ်အလေးချိန်က ရက်အနည်းငယ်အတွင်း ရုတ်တရက် တက်လာတာလား။" Options: Yes (ဟုတ်ကဲ့) — picture: scale with an up arrow and a small calendar; No (မဟုတ်ပါ); I don't know (မသိပါ). Needed because sudden weight gain is an urgent heart-failure sign [S106] |
| Organ links | Pancreas: harms when BMI is high (type 2 diabetes; strong) [S141, S143]. Heart: harms (heart and blood-vessel disease; strong) [S141, S143]. Blood Vessels: harms (high blood pressure; moderate: Myanmar adults with a high BMI had higher odds of high blood pressure [S156]; weight gain in adulthood was linked with high blood pressure [S146]). A low BMI: no organ link in the opened sources; it is linked with more illness in general [S142] |
| What it can lead to | A high BMI raises the risk of type 2 diabetes, heart and blood-vessel disease and some cancers [S141]. In Asian populations many people have a high risk of type 2 diabetes and heart disease at a BMI below 25 [S143]. Putting on weight slowly over the adult years (2.5 to 10 kg) was linked with more type 2 diabetes, high blood pressure and heart disease in two large US studies [S146]. A BMI below 17 is linked with more illness, and a BMI below 16 is linked with markedly higher risk of serious ill-health, weakness and even death [S142]. In Myanmar's 2014 survey of adults aged 25–64, 22.4% had a BMI of 25 or more and 5.5% of 30 or more [S154] |
| Warning rule | No emergency. (a) Weight **down** by more than 5% within 6 months or less (from TREND readings, or from the profile weight and its date): opens SIGN-WEIGHT-01, which asks whether it happened without trying and sets the level (urgent, within 2 weeks at 60 and over [S110]). The 5% figure is NICE's rule for ages 60 and over [S110]; using it to open the question at younger ages is the bank's own. (b) Heart failure (profile) and follow-up "Yes": **urgent, today** [S106]. No source gives a number of kilograms, so the app never decides "sudden" by itself (open question). (c) BMI in the Asian overweight or obese band together with a waist more than half the height (TREND-WAIST-01), or with prediabetes, diabetes, high blood pressure, high cholesterol, arthritis, sleep-apnoea signs (ACT-SLEEP-03) or heart and blood-vessel disease in the profile, or when the person asks for help to lose weight: **see a doctor soon** [S144]. (d) BMI below 16.0 (extreme thinness [S142]): cross-check unexplained weight loss (SIGN-WEIGHT-01) and swelling (SIGN-SWELL-01); urgency level (**urgent, today** vs **see a doctor soon** — needs a doctor's check; WHO gives the cut-off without a timeframe [S142]). BMI 16.0–16.9 (thinness [S142]): **see a doctor soon** (cross-checking SIGN-WEIGHT-01; the source gives no level, bank's own, needs a doctor's check) [S142]. (e) Weight up by 2.5 kg or more since the first reading the app stored: keep watching, with the weight-gain message above (the bank's use of a study band, reasonable) [S146] |
| Replaces | — |
| Overlaps tracker | 114, 170 |
| Confidence | needs a doctor's check |
| Sources | S106, S110, S141, S142, S143, S144, S146, S154, S156 |

### TREND-WAIST-01 — Waist
| Field | Value |
|---|---|
| Area | Waist |
| Purpose | trend |
| English | Please measure your waist with a tape measure. Find the bottom of your ribs and the top of your hip bone, and measure in the middle between them. For many people this is at the belly button. Do not use your trouser size. What is your waist size? |
| Burmese | ပေကြိုး (တိုင်းကြိုး) နဲ့ ခါးလုံးပတ်ကို တိုင်းပေးပါ။ နံရိုး အောက်ဆုံးနဲ့ တင်ပဆုံရိုး ထိပ်ကို စမ်းကြည့်ပြီး နှစ်ခုရဲ့ အလယ်မှာ ပတ်တိုင်းပါ။ လူအများစုအတွက် ဒီနေရာက ချက်နေရာ ဖြစ်ပါတယ်။ ဘောင်းဘီ ဆိုဒ်ကို မသုံးပါနဲ့။ ခါးလုံးပတ် ဘယ်လောက် ရှိပါသလဲ။ (needs a native speaker's check) |
| Time window | today (measured now) |
| Suggested cadence | every 3 months (bank's own; no source says how often) |
| Answer type | number with unit (+/− stepper, inches or cm as in the profile), plus "I don't have a tape measure" (ပေကြိုး မရှိပါ) and "I don't know" (မသိပါ) buttons |
| Range and unit | 16–78.5 inches, step 0.5, or 40–200 cm, step 1 (capped at 78.5 in so converting inches to `profileSchema.js`'s 200 cm max never overflows; inches are the profile's default). Picture: a body outline with a dot at the lowest rib, a dot at the top of the hip bone, and the tape halfway between them [S145] |
| Options | — |
| Applies to | everyone 18+, except women who are pregnant (profile or GATE-PREG-01): the belly grows with the baby, so the waist rule cannot be used (bank's own; no source on waist in pregnancy was opened). Pregnancy unknown for a woman: asked, and the result adds "if you are pregnant, this measure does not apply". **Bands** (on the result): **waist under half the height** for everyone with a BMI under 35, using the profile's height [S144]; this rule needs no sex or ethnic cut-off, so it is the main one. With a BMI of 35 or more the waist-to-height rule is not used [S144]. **Sex cut-offs:** women under 80 cm (31.5 in) [S145]; men under 90 cm (35 in), the figure Diabetes UK gives for South Asian men (most men: 94 cm, 37 in) [S145]. Using 90 cm for Myanmar men is an inference (**needs a doctor's check**). **Age:** no opened source gives different waist bands by age [S144, S145]. **The profile's waist hint** ("Measure at the navel, after breathing out") differs from this method; the bank follows Diabetes UK [S145] (open question for Task 4) |
| Follow-up | — |
| Organ links | Pancreas: harms when the waist is large (type 2 diabetes; moderate) [S145, S155]. Blood Vessels: harms (high blood pressure; moderate: Myanmar men with a high waist had 3.4 times, and women 2.7 times, the odds of high blood pressure [S156]) |
| What it can lead to | A large waist raises the risk of type 2 diabetes [S145]. In Myanmar, a big waist was linked with diabetes and prediabetes [S155] and with high blood pressure [S156]. The NHS advises keeping the waist under half the height, to avoid carrying too much fat around the tummy [S144] |
| Warning rule | Waist more than half the height together with a BMI in the Asian overweight or obese band (TREND-WEIGHT-01): **see a doctor soon** [S144]. Above half the height, or above the sex cut-off, otherwise: keep watching, with the advice to keep the waist under half the height [S144, S145] |
| Replaces | — |
| Overlaps tracker | 170 |
| Confidence | reasonable |
| Sources | S144, S145, S155, S156 |

### TREND-BP-01 — Blood pressure reading
| Field | Value |
|---|---|
| Area | Blood pressure |
| Purpose | trend, signs |
| English | In the past 7 days, was your blood pressure measured? If yes, write the numbers from the last time. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးပေါင်ချိန် တိုင်းခဲ့ပါသလား။ တိုင်းခဲ့ရင် နောက်ဆုံး တိုင်းခဲ့တဲ့ ကိန်းဂဏန်းတွေကို ဖြည့်ပါ။ (needs a native speaker's check) |
| Time window | past 7 days (the latest measurement); part D: past month |
| Suggested cadence | weekly for people with a machine at home (GATE-BPDEV-01 answer 1), monthly for others (bank's own); a doctor's own plan for home readings comes first [S148] |
| Answer type | single choice (part A); then two numbers per reading (part B: top and bottom number, up to 2 readings); then multiple choice (part C, only after a very high reading) and single choice (part D, some people) |
| Range and unit | part B: top number (systolic) 60–260 mmHg, bottom number (diastolic) 30–160 mmHg, whole numbers (the profile's limits). Each reading has "I don't remember the numbers" (ကိန်းဂဏန်း မမှတ်မိပါ), which stores no number. When two readings are given, the app uses their average (NICE averages home readings [S152]). Picture: a machine screen with the top and bottom numbers marked |
| Options | see tables below. With part A answer 1, a short picture guide is shown, one picture per step, from the CDC: no food or drink for 30 minutes before; empty the bladder; sit with the back supported for 5 minutes; feet flat, legs not crossed; arm resting on a table, cuff at chest height on the bare upper arm; no talking; same time each day; at least two readings 1–2 minutes apart, written down [S149] |
| Applies to | everyone 18+: in Myanmar about 1 in 4 adults aged 25–64 had raised blood pressure in 2014, and 9 in 10 of them were not taking blood-pressure medicine [S154]. **Bands** (results; one reading is never a diagnosis [S147]): a **home** reading (part A answer 1) is high at **135/85 or more** [S148, S152]; a reading by a **health worker, clinic or pharmacy** (answer 2) is high at **140/90 or more** [S147, S148]; "or more" means the top number, the bottom number, or both [S147]. **Low blood pressure:** a reading **below 90/60 mmHg** (top number below 90, or bottom number below 60, or both — NHS states `< 90/60 mmHg` without "or", so treat either cautiously, needs a doctor's check) [S185]; never call higher readings "normal" — show "below the high level" [S148]. **High blood pressure in the profile** (already treated): NICE `1.4.20–1.4.22` sets **clinic** targets **below 140/90 under age 80 and below 150/90 at 80 and over**, and **home (HBPM/ABPM)** targets **below 135/85 under age 80 and below 145/85 at 80 and over** (using clinical judgement for frailty or multimorbidity) [S152]; WHO (`< 130/80` with CVD, diabetes, CKD or high risk) [S147] and NICE (T1DM/CKD ACR ≥ 70 [S152]) set stricter targets for some conditions (how to apply `< 130/80` in the app needs a doctor's check). **Age:** high-level screening bands do not change with age [S147, S148, S152]; WHO names age over 65 as a risk [S147] and NHS stresses checking from age 40 [S148]. **80 and over, type 2 diabetes (profile), or any adult reading below 90/60 mmHg:** part D is asked [S152, S185]. **Profile heart failure or a doctor-set fluid limit:** low blood pressure guidance never pushes extra water — follow your doctor's advice on how much to drink [S011]. **Pregnant (profile or GATE-PREG-01):** see warning rule (e). **Pregnancy unknown** for a woman: the result adds "if you are pregnant, any reading of 140/90 or more needs checking immediately — go to your clinic, hospital or midwife now, and check SIGN-PREG-01" (bank's own) [S150, S151] |
| Follow-up | **Part C**, when a reading has a top number of 180 or more or a bottom number of 120 or more: "Do you have any of these now? Tick all that apply." / "အခု အောက်ပါအရာတွေထဲက တစ်ခုခု ဖြစ်နေပါသလား။ ဖြစ်နေတာ အားလုံးကို ရွေးပါ။" (WHO's list [S147]). **Urgent symptom check on high readings below 180/120** (`135/85+` home or `140/90+` clinic): "Do you often have headaches or blurred vision, chest pain that comes and goes, dizziness, nausea, or other symptoms you are worried could be caused by high blood pressure?" / "မကြာခဏ ခေါင်းကိုက်တာ၊ အမြင် ဝါးတာ၊ ရင်ဘတ် နာလိုက် ပျောက်လိုက် ဖြစ်တာ၊ မူးဝေတာ၊ ပျို့တာ ဒါမှမဟုတ် သွေးတိုးကြောင့် ဖြစ်နိုင်တယ်လို့ စိုးရိမ်ရတဲ့ တခြား လက္ခဏာတွေ ရှိပါသလား။" [S186, S187] (opening SIGN-CHEST-01 / SIGN-SCREEN-01 if chest pain is persistent or spreading [S186]). **Part D**, for people aged 80 and over, with type 2 diabetes in the profile, or with any reading below 90/60 mmHg: "In the past month, did you feel dizzy, or fall, when you stood up?" / "လွန်ခဲ့တဲ့ တစ်လအတွင်း ထိုင်ရာ ဒါမှမဟုတ် လှဲရာက ထရပ်လိုက်တဲ့အခါ မူးတာ ဒါမှမဟုတ် လဲကျတာ ဖြစ်ခဲ့ပါသလား။" [S152, S185] |
| Organ links | Blood Vessels: harms when high (high blood pressure; strong) [S147]. Heart: harms (heart disease; strong) [S147]. Kidney: harms (kidney disease; strong) [S147]. Brain: harms (stroke; strong) [S147]. Uterus and Blood Vessels, in pregnancy: high blood pressure is an early sign of pre-eclampsia (strong) [S150, S151] |
| What it can lead to | High blood pressure that is not treated can cause kidney disease, heart disease and stroke [S147]. Most people with high blood pressure feel nothing, so measuring is the only way to know [S147]. In Myanmar, a high BMI or a high waist was linked with high blood pressure [S156]. A reading below 90/60 mmHg is low blood pressure; it does not always cause symptoms, but repeated dizziness or fainting should be checked by a doctor [S185] |
| Warning rule | (a) A reading with a top number of 180 or more, or a bottom number of 120 or more (WHO: "usually 180/120 or higher" [S147]; counting either number alone is the bank's own, needs a doctor's check), **and any of C1–C11: emergency now** (192: verify locally, needs a doctor's check [S114]) [S147, S152]. (b) The same reading with C12: rest 5 minutes and measure again [S149]; if still that high: **urgent, today** (NICE: tests "as soon as possible" [S152]; bank's mapping, needs a doctor's check). Rules (a) and (b) override (e) in pregnancy too. (b2) A high reading below 180/120 (`≥ 135/85` home or `≥ 140/90` clinic) with frequent headaches or blurred vision, chest pain that comes and goes, dizziness, nausea, or worrying symptoms: **urgent, today** (and sudden, persistent or spreading chest pain → SIGN-CHEST-01 **emergency now**) [S186, S187]. (c) High by the screening bands above on 2 different days (without (a)–(b2)): **see a doctor soon** [S147, S148]; on one day only: keep watching and measure again on another day [S147]. (d) High blood pressure in the profile and readings above the goal for age/setting (`< 135/85` under 80 or `< 145/85` at 80+ at home; `< 140/90` under 80 or `< 150/90` at 80+ in clinic [S152]; `< 130/80` if CVD/diabetes/CKD [S147, S152], needs a doctor's check) on 2 different days: **see a doctor soon**, "talk to the doctor who looks after your blood pressure" [S152]. (e) **Pregnant** (when not already (a)/(b)): any reading of 140/90 or more: **urgent, get checked immediately**, "go to your clinic, hospital or midwife now", and SIGN-PREG-01 part B opens immediately (NHS: pre-eclampsia signs "need to be checked immediately" [S150]; matching SIGN-PREG-01) [S150, S151]. A home reading from 135/85 up to 139/89 in pregnancy: **see a doctor soon** (tell the midwife and measure again; bank's own). Any of C1–C11 in pregnancy also opens SIGN-PREG-01. (f) **Low blood pressure (`< 90/60 mmHg`)** or standing dizziness: Part D answer 2 (or repeated dizziness/fainting [S185]): **see a doctor soon** and ask for standing blood pressure to be measured [S152, S185]; `< 90/60` with Part D No: keep watching (rise slowly; drink water unless your doctor set a fluid limit, e.g. heart failure [S011]) [S185] (needs a doctor's check). (g) Part A answer 3, 4 or 5, and no reading in the profile in the last 12 months: keep watching, with "get your blood pressure checked at a clinic or pharmacy", stressed from age 40 and for people with a family history of high blood pressure, smoking, alcohol or obesity in the profile [S148] (12 months: bank's own) |
| Replaces | 234 |
| Overlaps tracker | 8, 9 |
| Confidence | needs a doctor's check |
| Sources | S011, S114, S147, S148, S149, S150, S151, S152, S154, S156, S185, S186, S187 |

Part A: was it measured

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | Yes, at home with my own machine | ဟုတ်ကဲ့၊ အိမ်မှာ ကိုယ်ပိုင် စက်နဲ့ တိုင်းခဲ့ပါတယ် | home reading; high at 135/85 or more [S148]; part B is asked | upper-arm machine on a table at home |
| A2 | Yes, by a health worker, at a clinic or at a pharmacy | ဟုတ်ကဲ့၊ ကျန်းမာရေးဝန်ထမ်း၊ ဆေးခန်း ဒါမှမဟုတ် ဆေးဆိုင်မှာ တိုင်းခဲ့ပါတယ် | high at 140/90 or more [S147, S148]; part B is asked | health worker putting a cuff on a person's arm |
| A3 | No, I don't have a machine | မတိုင်းခဲ့ပါ၊ စက် မရှိပါ | no reading; see warning rule (g) [S148] | blood-pressure machine with a cross |
| A4 | No, not in the past 7 days | မတိုင်းခဲ့ပါ၊ ဒီ ၇ ရက်အတွင်း မတိုင်းဖြစ်ပါ | no reading; see warning rule (g) | calendar |
| A5 | I don't know | မသိပါ | no information | question mark |

Part C: signs with a very high reading (WHO list [S147])

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| C1 | A severe headache | ပြင်းပြင်းထန်ထန် ခေါင်းကိုက်တာ | emergency now with the reading [S147] | person holding the head |
| C2 | Chest pain | ရင်ဘတ် နာတာ | emergency now with the reading [S147, S152] | hand pressed on the chest |
| C3 | Dizziness | မူးဝေတာ | emergency now with the reading [S147] | person swaying |
| C4 | Hard to breathe | အသက်ရှူရ ခက်တာ | emergency now with the reading [S147] | person breathing hard |
| C5 | Feeling sick or vomiting | ပျို့တာ ဒါမှမဟုတ် အန်တာ | emergency now with the reading [S147] | person bent over, feeling sick |
| C6 | Blurred vision or other changes in seeing | အမြင် ဝါးတာ ဒါမှမဟုတ် အမြင် တခြားပုံ ပြောင်းတာ | emergency now with the reading [S147] | blurred eye |
| C7 | Feeling very anxious | အရမ်း စိုးရိမ် ပူပန်နေတာ | emergency now with the reading [S147]; on WHO's list, the doctor may decide to narrow it | worried face |
| C8 | Confused | စိတ်ရှုပ်ထွေးတာ | emergency now with the reading [S147, S152] | person looking dazed |
| C9 | Buzzing in the ears | နားထဲမှာ တဝီဝီ မြည်နေတာ | emergency now with the reading [S147] | ear with sound lines |
| C10 | A nosebleed | နှာခေါင်း သွေးလျှံတာ | emergency now with the reading [S147] | nose with a red drop |
| C11 | The heartbeat feels irregular | နှလုံးခုန်တာ မမှန်ဘူးလို့ ခံစားရတာ | emergency now with the reading [S147] | heart with a jagged line |
| C12 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | warning rule (b): rest 5 minutes and measure again [S149] | chair and a clock showing 5 minutes |

Part D: dizzy or falling on standing (80 and over, type 2 diabetes, or reading below 90/60 mmHg)

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| D1 | No | မဖြစ်ခဲ့ပါ | — | person standing up steadily from a chair |
| D2 | Yes | ဖြစ်ခဲ့ပါတယ် | see a doctor soon; ask for a standing blood-pressure check [S152] | person rising from a chair, holding it, with dizzy lines |
| D3 | I don't know | မသိပါ | asked again next month | question mark |

### TREND-SUGAR-01 — Home blood-sugar reading (people with diabetes)
| Field | Value |
|---|---|
| Area | Blood sugar |
| Purpose | trend, signs |
| English | In the past 7 days, did you check your blood sugar with a meter? If yes, write your last reading and when you took it. |
| Burmese | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးချိုတိုင်းစက်နဲ့ သွေးထဲက သကြားဓာတ်ကို တိုင်းခဲ့ပါသလား။ တိုင်းခဲ့ရင် နောက်ဆုံး တိုင်းခဲ့တဲ့ ကိန်းဂဏန်းနဲ့ ဘယ်အချိန်မှာ တိုင်းခဲ့လဲဆိုတာကို ဖြည့်ပါ။ (needs a native speaker's check) |
| Time window | past 7 days (the latest reading, or the last two) |
| Suggested cadence | weekly, only while it applies |
| Answer type | single choice (part A); then, for up to 2 readings, a number with unit and a single choice "when" (part B); then multiple choice (part C, only after a reading above the target) |
| Range and unit | 20–900 mg/dL, step 1, or 1.1–50.0 mmol/L, step 0.1, in the unit the meter shows (the profile's sugar limits; the mmol/L limits are ÷18 conversions). "I don't remember the number" (ကိန်းဂဏန်း မမှတ်မိပါ) stores no number. Picture: a finger-prick meter showing a number and its unit |
| Options | see tables below |
| Applies to | only people with diabetes: profile "diabetes" = yes, or profile medicines insulin or diabetes tablets. Profile diabetes not answered or "not sure" (and no diabetes medicine): GATE-DIAB-01 first. Home checks are for people with diabetes, at the times their doctor sets [S158]; no opened source covers home checks for people without diabetes, so they are not asked and are pointed to a test instead [S153]. **Targets** for most people with diabetes who are not pregnant: **before meals 80–130 mg/dL** (4.4–7.2 mmol/L) and **1–2 hours after a meal below 180 mg/dL** (10.0 mmol/L) [S158]; the mmol/L figures are ÷18 conversions, not from the source. A reading at "another time" gets no target band. **Low:** below 70 mg/dL (3.9 mmol/L, conversion) is low, below 54 mg/dL (3.0 mmol/L, conversion) is severe [S157]; the NHS treats below 4 mmol/L [S127]. **Own target:** the target "may be different based on your age, health status and diabetes management plan" [S158], so every result adds "if your doctor gave you a different target, follow it". **Age:** no opened source gives different numbers for older adults (open question); the same targets with that sentence at every age. **Pregnant (profile or GATE-PREG-01):** the targets are for people who are not pregnant [S158]; in pregnancy no target band is shown, only "follow the targets from your doctor or midwife", while the low rule still applies (needs a doctor's check). Pregnancy unknown for a woman: the targets are shown with "if you are pregnant, ask your doctor or midwife for your targets" (bank's own). **Alcohol now (profile):** drinking alcohol, especially at night, raises the chance of low blood sugar [S157] |
| Follow-up | **Part C**, only after a reading above the target: "Do you have any of these now? Tick all that apply." / "အခု အောက်ပါအရာတွေထဲက တစ်ခုခု ဖြစ်နေပါသလား။ ဖြစ်နေတာ အားလုံးကို ရွေးပါ။" The signs are the NHS emergency list for high blood sugar, the same as SIGN-SUGAR-01 options 8–12 [S128] |
| Organ links | Pancreas: the readings show how well diabetes is kept in range (strong) [S158]. Brain: very low blood sugar can cause fainting, fits and loss of consciousness (strong) [S127, S157] |
| What it can lead to | Regular checks show whether blood sugar stays in the target range [S158]. Very low blood sugar can make a person faint, and they often need someone else's help to treat it [S157]; the CDC advises teaching someone else to use the meter [S158]. Symptoms of high blood sugar come on slowly and may only start when the level is very high [S128]. People with diabetes should also have an HbA1c test at least twice a year (TREND-SUGAR-02) [S158]. In Myanmar's 2014 survey, about 1 in 10 adults aged 25–64 had raised blood sugar [S154] |
| Warning rule | (a) A reading above the target and any of C1–C5: **emergency now** (192: verify locally, needs a doctor's check [S114]) [S128]. The NHS rule starts from "you think you have high blood sugar"; treating a reading above the target as that is the bank's mapping (needs a doctor's check). (b) Above the target with C6: keep watching; above the target in 2 or more check-ins in a row: **see a doctor soon**, "contact your care team", because the level stays high [S128] (the count of 2 is the bank's own; needs a doctor's check whether a single very high reading without C1–C5 should trigger **see a doctor soon** immediately [S128]). (c) Below 70 mg/dL (3.9 mmol/L), or below 4 mmol/L: the tip card of SIGN-SUGAR-02 (sugary drink or sweets, check again after 10–15 minutes [S127]) and SIGN-SUGAR-02 opens; its levels apply [S127, S157]. (d) Below 54 mg/dL (3.0 mmol/L): **see a doctor soon** (a severe low [S157]; the NHS gives "see a GP" for severe hypos [S127]; the bank's mapping), plus the family tip card of SIGN-SUGAR-02: not responding normally or unconscious → emergency now (do not give food or drink; recovery position) [S127]. (e) Part A answer 2, 3 or 4: keep watching; the result says "ask your doctor when and how often to check" [S158] |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | needs a doctor's check |
| Sources | S114, S127, S128, S153, S154, S157, S158 |

Part A: did you check

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| A1 | Yes | ဟုတ်ကဲ့၊ တိုင်းခဲ့ပါတယ် | part B is asked | meter showing a number |
| A2 | No, my doctor has not asked me to check at home | မတိုင်းခဲ့ပါ၊ အိမ်မှာ တိုင်းဖို့ ဆရာဝန်က မပြောထားပါ | no reading; the doctor sets when to check [S158] | doctor with a calendar |
| A3 | No, I don't have a meter | မတိုင်းခဲ့ပါ၊ သွေးချိုတိုင်းစက် မရှိပါ | no reading [S158] | meter with a cross |
| A4 | No, not in the past 7 days | မတိုင်းခဲ့ပါ၊ ဒီ ၇ ရက်အတွင်း မတိုင်းဖြစ်ပါ | no reading | calendar |
| A5 | I don't know | မသိပါ | no information | question mark |

Part B: when was it taken (asked for each reading)

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| B1 | Before eating (in the morning before food, or before a meal) | အစာ မစားခင် (မနက် ဘာမှ မစားခင် ဒါမှမဟုတ် ထမင်း မစားခင်) | target 80–130 mg/dL [S158] | empty plate next to a clock |
| B2 | 1 to 2 hours after a meal | ထမင်းစားပြီး ၁ နာရီကနေ ၂ နာရီအတွင်း | target below 180 mg/dL [S158] | empty plate with a spoon, clock showing 1–2 hours later |
| B3 | At another time | တခြား အချိန်မှာ | no target band; the low rule still applies [S157] | clock |
| B4 | I don't remember | မမှတ်မိပါ | no target band; the low rule still applies [S157] | question mark |

Part C: signs with a high reading (NHS list [S128])

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| C1 | Feeling sick, vomiting, or stomach pain | ပျို့တာ၊ အန်တာ ဒါမှမဟုတ် ဗိုက်နာတာ | emergency now with a high reading [S128] | person holding the belly, feeling sick |
| C2 | Breathing faster, or heart beating faster, than usual | ပုံမှန်ထက် အသက်ရှူ မြန်တာ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ | emergency now with a high reading [S128] | person breathing fast, heart with lines |
| C3 | Very drowsy, struggling to stay awake | အရမ်း အိပ်ငိုက်ပြီး နိုးနိုးကြားကြား နေရ ခက်တာ | emergency now with a high reading [S128] | person nodding off |
| C4 | Breath smells fruity, like sweets | အသက်ရှူရင် သကြားလုံးလို သစ်သီးနံ့ ချိုချို ထွက်တာ | emergency now with a high reading [S128] | mouth with a small fruit symbol |
| C5 | Confused, or hard to concentrate | စိတ်ရှုပ်ထွေးတာ ဒါမှမဟုတ် အာရုံ မစူးစိုက်နိုင်တာ | emergency now with a high reading [S128] | person looking dazed |
| C6 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | warning rule (b) | chair and a calendar |

### TREND-SUGAR-02 — HbA1c test (people with diabetes)
| Field | Value |
|---|---|
| Area | Blood sugar |
| Purpose | trend |
| English | In the past 6 months, did you have an HbA1c blood test (the "3-month average" sugar test in your profile)? If yes, what was the result? |
| Burmese | လွန်ခဲ့တဲ့ ၆ လအတွင်း HbA1c သွေးစစ်ဆေးချက် (ပရိုဖိုင်ထဲက "၃ လ ပျမ်းမျှ သကြား" စစ်ဆေးချက်) စစ်ခဲ့ပါသလား။ စစ်ခဲ့ရင် အဖြေ ဘယ်လောက် ရခဲ့ပါသလဲ။ (needs a native speaker's check) |
| Time window | past 6 months |
| Suggested cadence | every 6 months, only while it applies; skipped when the profile already holds an HbA1c result dated in the past 6 months |
| Answer type | single choice, then a number with unit after option 1 |
| Range and unit | 3–20 %, step 0.1 (the profile's HbA1c limits). "I don't remember the result" (အဖြေ မမှတ်မိပါ) stores no number |
| Options | see table below |
| Applies to | the same people as TREND-SUGAR-01 (diabetes in the profile or from GATE-DIAB-01). People with diabetes should have an A1C test at least twice a year [S158]. **Targets and bands:** CDC states that **for most people with diabetes, the A1C goal is 7% or less** (their doctor determines their specific goal based on their full medical history; some reach below 6.5%) [S188]; NHS lists **48 mmol/mol (6.5%) or over** as high blood sugar (noting targets differ by age and type) [S128]; NICE NG28 (`1.5.7–1.5.9`) recommends **48 mmol/mol (6.5%)** on diet or non-hypoglycaemia drugs, **53 mmol/mol (7.0%)** on drugs that can cause hypos, **intensify at 58 mmol/mol (7.5%)**, and **relax targets case-by-case for older or frailer adults** or those at high risk of falls/hypos [S189]. Every result shows the general guide (`7% or less` [S188] / `6.5%` [S128]) alongside **"follow your personal target if your doctor gave you a different one"**. **Accuracy caveats and pregnancy (`S188`, `S189`):** severe anaemia, thalassaemia or sickle cell disease, kidney failure/deteriorating kidney function, liver disease, blood loss or transfusions, opioids/some HIV medicines, sudden weight loss, and **early or late pregnancy** can falsely raise or lower HbA1c; check the profile (`anaemia`, `thalassaemia`, `kidney_disease`, liver conditions, `pregnant`) and add a caveat note when applicable (for unknown pregnancy: "if you are pregnant, early or late pregnancy can affect HbA1c — ask your midwife or doctor") [S188, S189] |
| Follow-up | After option 1: "What was the result?" / "အဖြေ ဘယ်လောက် ရခဲ့ပါသလဲ။" (number, %) |
| Organ links | Pancreas: shows how blood sugar has been kept over time in diabetes (moderate) [S153, S158, S188] |
| What it can lead to | Higher A1C levels are linked with health complications, so reaching and staying near your goal helps live well with diabetes [S188]. Home checks and an A1C test at least twice a year together show how diabetes is going [S158] |
| Warning rule | Option 2 or 3: keep watching, with "ask your doctor for an HbA1c test at least twice a year" [S158]. Result **above 7.0%** (even with no prior reading stored) OR higher than the last result when already above goal: **see a doctor soon**, "show this result to your doctor or care team" (threshold `> 7.0%` uses CDC's general `7% or less` [S188] and NICE's `7.0%` [S189]; **needs a doctor's check** on exact numeric cut-off and relaxed thresholds for older/frailer adults [S189]). Result `6.6%–7.0%` or higher than the last reading while at or below 7.0%: keep watching, with "check your target with your doctor" [S128, S188, S189] |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | needs a doctor's check |
| Sources | S128, S153, S158, S188, S189 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ စစ်ခဲ့ပါတယ် | the result is asked; offered as a profile update | blood tube next to a 6-month calendar |
| 2 | No | မစစ်ခဲ့ပါ | reminder: at least twice a year [S158] | calendar with an empty box |
| 3 | I don't know what this test is | ဒီစစ်ဆေးချက်ကို မသိပါ | a one-line explanation and the reminder [S158] | question mark over a blood tube |

## Gating questions

A gating question is asked only when the health profile does not know a fact that other entries need (spec §4.6). Rules for every GATE entry:

- It is asked only when the named profile field is not answered or "not sure". A fact the profile knows is never asked again.
- Its choices mirror the profile field, plus "Prefer not to answer". The answer is offered as a profile update, which the person confirms, so it is never asked twice.
- `Applies to` lists who is asked and which entries each answer unlocks. Organ links, results and warning rules stay in those entries; a gate has none of its own.
- Safety facts are never assumed. When the answer is "not sure" or "prefer not to answer", the unlocked entries use wording that is safe for everyone, as each gate states.

### GATE-PREG-01 — Pregnant now?
| Field | Value |
|---|---|
| Area | Gate: pregnancy |
| Purpose | background |
| English | Are you pregnant now? |
| Burmese | အခု ကိုယ်ဝန် ရှိနေပါသလား။ (needs a native speaker's check) |
| Time window | now |
| Suggested cadence | once, only while the profile does not know (see "Asking again" below) |
| Answer type | single choice, then a number after option 1 |
| Range and unit | follow-up: 1–42 weeks, step 1 (the profile's limits), plus "I don't know" |
| Options | see table below. The order follows the profile field (yes / no / not sure); no answer is better than another |
| Applies to | women 18+ (sex from the account or profile) whose profile "Are you pregnant now?" is not answered or "not sure". Asked at every age, and also when the profile says periods have stopped, because no opened source was used to skip it and the profile's "womb and/or ovaries" removal does not say whether the womb was removed (bank's own; open question). **"Yes" unlocks the pregnancy versions of:** ACT-SLEEP-04 (from 28 weeks) [S007]; ACT-DRINK-01 [S009]; ACT-DRINK-02 (caffeine 200 mg a day) [S018]; ACT-MOVE-01, ACT-MOVE-02, ACT-SIT-01 [S038]; ACT-TOB-01, ACT-TOB-03 [S058]; ACT-TOB-02 [S050]; ACT-BETEL-01; ACT-ALC-01, ACT-ALC-02 [S070]; ACT-MED-01; ACT-PAIN-01 (from 20 weeks) [S075, S078]; ACT-PAIN-02 [S077]; ACT-HEAT-01 [S085]; SIGN-SCREEN-01 option 29 and SIGN-PREG-01, whose part A is then skipped [S150]; SIGN-SWELL-01, SIGN-FEVER-01, SIGN-HEAT-01 [S085], SIGN-FAINT-01 [S180], SIGN-BOWEL-01 (belly pain option 6 [S177]), SIGN-WOMEN-01, SIGN-BREAST-01, SIGN-GENITAL-01, SIGN-URINE-01, SIGN-WEIGHT-01; TREND-WEIGHT-01, TREND-WAIST-01, TREND-BP-01, TREND-SUGAR-01 (plus TREND-SUGAR-02 HbA1c caveat [S188]). **"No":** the usual versions. **"Not sure" or "Prefer not to answer":** never treated as "not pregnant" (spec §4.6). Every entry listed above states its explicit "pregnancy unknown" wording or safe fallback, for example: alcohol "if you are pregnant or trying to become pregnant, there is no known safe amount" [S070]; caffeine "if you are pregnant, keep it to 200 mg a day or less" [S018]; ibuprofen-type painkillers "if you are pregnant, talk to a health worker first" [S075, S078]; SIGN-URINE-01 option 2 (pain/burning when peeing) uses **urgent, today** as when pregnant [S124]; SIGN-BOWEL-01 option 6 warns that belly pain in pregnancy needs urgent care today [S177]; SIGN-HEAT-01 notes extra heat risk [S085]; SIGN-FAINT-01 notes side-lying if pregnant [S180]; SIGN-BREAST-01 option 5 asks whether pregnant or breastfeeding before counting nipple discharge; the pre-eclampsia signs stay on the sign screen [S150]; blood-pressure results add the 140/90 immediate-check midwife message (TREND-BP-01). ACT-SLEEP-04 is not asked. "Not sure" also adds "if you might be pregnant, a health worker can check" (bank's own). **Asking again:** a "No" can go out of date; how often to confirm it again is left to the later design (OQ07) |
| Follow-up | After option 1: "How many weeks pregnant are you?" / "ကိုယ်ဝန် ဘယ်နှပတ် ရှိပြီလဲ။" (1–42, as in the profile, which then works out the due date). "I don't know" (မသိပါ): the versions that are safe at any week are used: the from-20-weeks painkiller rule [S078], the pre-eclampsia signs [S150], and the side-sleeping tip of ACT-SLEEP-04 shown without asking [S007] (all also documented in ACT-PAIN-01 and ACT-SLEEP-04; bank's own) |
| Organ links | — (a gate; see the entries it unlocks) |
| What it can lead to | — |
| Warning rule | — (the unlocked entries hold the warning rules) |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S007, S009, S018, S038, S050, S058, S070, S075, S077, S078, S085, S124, S150, S177, S180, S188 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ ကိုယ်ဝန် ရှိပါတယ် | pregnancy versions; weeks asked; offered as a profile update | pregnant woman |
| 2 | No | မရှိပါ | usual versions; offered as a profile update | woman standing, hands at her sides |
| 3 | Not sure | မသေချာပါ | safe-for-everyone wording | question mark |
| 4 | Prefer not to answer | မဖြေလိုပါ | safe-for-everyone wording; stores nothing | closed lock |

### GATE-TOB-01 — Smoking now?
| Field | Value |
|---|---|
| Area | Gate: tobacco |
| Purpose | background |
| English | Do you smoke now? Count cigarettes, cheroots, a pipe or cigars. |
| Burmese | အခု ဆေးလိပ် သောက်ပါသလား။ စီးကရက်၊ ဆေးပေါ့လိပ်၊ ဆေးပြင်းလိပ် ဒါမှမဟုတ် ဆေးတံ အားလုံး ထည့်တွက်ပါ။ (needs a native speaker's check) |
| Time window | now |
| Suggested cadence | once, only while the profile does not know |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below; the choices mirror the profile's never / used to / now. Cheroots are named because most daily smokers in Myanmar smoke something other than factory cigarettes [S154] |
| Applies to | everyone 18+ whose profile "Smoking" is not answered or "not sure" (vaping is asked of everyone in ACT-TOB-02). **"Now"** unlocks ACT-TOB-01 [S046], plus the smoking-now notes in ACT-HYG-02 [S081], ACT-SLEEP-03 [S005], TREND-BP-01 (g) [S148] and SIGN-MEN-01 [S135]. **"Now" or "Used to"** turns on the "ever smoked" rules: NICE's lung rule at 40+ in SIGN-COUGH-01 [S110], the TB-risk note in SIGN-COUGH-01 [S054], and the "look in a mirror" prompt in SIGN-SCREEN-01 option 8 and SIGN-MOUTH-01 [S112]. **"Never":** none of these. **"Prefer not to answer":** ACT-TOB-01 is not asked and no smoking message is shown; for NICE's lung rule the app uses the "ever smoked" version, so a missing answer never lowers a warning level (bank's own, needs a doctor's check) [S110], and the mirror prompt is shown. A profile "used to" will also be re-confirmed occasionally; the cadence is left to the later design (OQ06) |
| Follow-up | — |
| Organ links | — (a gate; see the entries it unlocks) |
| What it can lead to | — |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S005, S046, S054, S081, S110, S112, S135, S148, S154 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Never | ဘယ်တုန်းကမှ မသောက်ဖူးပါ | no tobacco entries; offered as a profile update | cigarette with a cross |
| 2 | I used to, but I have stopped | အရင်က သောက်ဖူးပေမဲ့ အခု ရပ်လိုက်ပါပြီ | "ever smoked" rules [S110, S112]; offered as a profile update | broken cigarette |
| 3 | Now | အခု သောက်နေပါတယ် | ACT-TOB-01 and the "ever smoked" rules; offered as a profile update | cigarette and cheroot |
| 4 | Prefer not to answer | မဖြေလိုပါ | see Applies to; stores nothing | closed lock |

### GATE-BETEL-01 — Chewing betel quid now?
| Field | Value |
|---|---|
| Area | Gate: betel quid |
| Purpose | background |
| English | Do you chew betel quid now, with or without tobacco? |
| Burmese | အခု ကွမ်း စားပါသလား။ ဆေးရွက်ကြီး ပါတာ မပါတာ နှစ်မျိုးလုံး ထည့်တွက်ပါ။ (needs a native speaker's check) |
| Time window | now |
| Suggested cadence | once, only while the profile does not know |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below; the choices mirror the profile's never / used to / now. "With or without tobacco" is said because betel quid without tobacco also causes mouth cancer [S048], and most chewers in one Yangon township added tobacco [S047] |
| Applies to | everyone 18+ whose profile "Betel quid" is not answered or "not sure". **"Now"** unlocks ACT-BETEL-01 [S046] and the betel-now note in ACT-HYG-02 [S081]. **"Now" or "Used to"** shows the "look in a mirror" prompt in SIGN-SCREEN-01 option 8 and gives SIGN-MOUTH-01 (including its oral submucous fibrosis options 6 and 7) more prominence [S047, S048, S112, S113]. **"Never":** none of these. **"Prefer not to answer":** ACT-BETEL-01 is not asked; the mouth signs stay on the sign screen for everyone and the mirror prompt is shown (bank's own) [S112]. Smokeless tobacco, mostly in betel quid, is used by 43.2% of adults aged 25–64 in Myanmar, 24.1% of women [S154]. A profile "used to" will be re-confirmed occasionally; the cadence is left to the later design (OQ06) |
| Follow-up | — |
| Organ links | — (a gate; see the entries it unlocks) |
| What it can lead to | — |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S046, S047, S048, S081, S112, S113, S154 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Never | ဘယ်တုန်းကမှ မစားဖူးပါ | no betel entries; offered as a profile update | betel leaf with a cross |
| 2 | I used to, but I have stopped | အရင်က စားဖူးပေမဲ့ အခု ရပ်လိုက်ပါပြီ | mirror prompt [S112]; offered as a profile update | folded betel quid with a stop sign |
| 3 | Now | အခု စားနေပါတယ် | ACT-BETEL-01 and the mirror prompt; offered as a profile update | folded betel quid on a leaf |
| 4 | Prefer not to answer | မဖြေလိုပါ | see Applies to; stores nothing | closed lock |

### GATE-ALC-01 — Drinking alcohol now?
| Field | Value |
|---|---|
| Area | Gate: alcohol |
| Purpose | background |
| English | Do you drink alcohol now? Count beer, wine, spirits, palm toddy and home-made liquor. |
| Burmese | အခု အရက် သောက်ပါသလား။ ဘီယာ၊ ဝိုင်၊ အရက်ပြင်း၊ ထန်းရည်နဲ့ အိမ်ချက်အရက် (တောအရက်) အားလုံး ထည့်တွက်ပါ။ (needs a native speaker's check) |
| Time window | now |
| Suggested cadence | once, only while the profile does not know |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below; the choices mirror the profile's never / used to / now. Toddy and home-made liquor are named because much of the alcohol drunk in Myanmar is unrecorded, such as home-made drinks [S066] |
| Applies to | everyone 18+ whose profile "Alcohol" is not answered or "not sure". **"Now"** unlocks ACT-ALC-01 and, through it, ACT-ALC-02 [S061], and the alcohol notes in SIGN-SUGAR-02 [S127], TREND-SUGAR-01 [S157], ACT-PAIN-01 (aspirin/NSAID stomach-bleeding risk) [S069], ACT-PAIN-02 [S077], ACT-SLEEP-03 [S005], TREND-BP-01 (g) [S148], SIGN-MEN-01 [S071, S135] and SIGN-COUGH-01 (harmful drinking and TB [S107]). **"Never" or "Used to":** none of these (note OQ06: "used to" will be re-confirmed occasionally). **"Prefer not to answer":** ACT-ALC-01 is not asked and alcohol is never assumed to be "never": the entries above keep their general wording, which suits everyone (for example ACT-PAIN-01 includes the general warning against mixing aspirin with heavy alcohol [S069], and the family emergency tip card of SIGN-SUGAR-02 is always shown [S127]) |
| Follow-up | — |
| Organ links | — (a gate; see the entries it unlocks) |
| What it can lead to | — |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S005, S061, S066, S069, S071, S077, S107, S127, S135, S148, S157 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Never | ဘယ်တုန်းကမှ မသောက်ဖူးပါ | no alcohol entries; offered as a profile update | glass with a cross |
| 2 | I used to, but I have stopped | အရင်က သောက်ဖူးပေမဲ့ အခု ရပ်လိုက်ပါပြီ | no alcohol entries; offered as a profile update | upside-down glass |
| 3 | Now | အခု သောက်နေပါတယ် | ACT-ALC-01; offered as a profile update | beer glass and a small glass |
| 4 | Prefer not to answer | မဖြေလိုပါ | see Applies to; stores nothing | closed lock |

### GATE-MED-01 — Regular medicines?
| Field | Value |
|---|---|
| Area | Gate: medicines |
| Purpose | background |
| English | Do you take any medicine regularly, every day or most days, that a doctor or health worker gave you? |
| Burmese | ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်း ပေးထားတဲ့ ဆေးကို နေ့တိုင်း ဒါမှမဟုတ် ရက်တော်တော်များများ ပုံမှန် သုံးနေပါသလား။ (needs a native speaker's check) |
| Time window | now |
| Suggested cadence | once, only while the profile does not know |
| Answer type | single choice; option 1 then opens the profile's medicine list |
| Range and unit | — |
| Options | see table below. The order follows the profile (medicines ticked, or "I take no medicines"); no answer is better than another |
| Applies to | everyone 18+ whose profile medicines step is not answered (nothing ticked and "I take no medicines" not chosen). **"Yes"** opens the profile's medicine list (`blood_pressure`, `diabetes_tablets`, `insulin`, `cholesterol`, `heart`, `blood_thinner`, `asthma`, `hormones`, `painkillers`, `sleep`, `traditional`, `vitamins`, `other`) as a profile update, because organ links and warnings depend on which medicine it is [S072, S073]. Once at least one **prescribed/regular treatment group** (excluding `vitamins`, `traditional` and `painkillers` alone, which ACT-MED-01 skips) is ticked, ACT-MED-01 is asked [S074]; insulin or diabetes tablets unlock SIGN-SCREEN-01 option 28, SIGN-SUGAR-02 [S127] and TREND-SUGAR-01 [S158]; the relevant medicine notes in ACT-FOOD-05 (salt substitutes), ACT-PAIN-01, ACT-ALC-01 [S069, S075], ACT-HEAT-01 [S085], SIGN-FEVER-01 (blood thinner/aspirin with dengue [S166]), SIGN-BOWEL-01 (NSAIDs/blood thinners [S176]) and SIGN-WOMEN-01 (combined hormones/HRT note [S129, S132]) apply. If the person leaves the list empty, ACT-MED-01 is still asked, and its "which did you miss?" follow-up shows only "I don't know" (bank's own). **"No":** ACT-MED-01 is not asked; offered as the profile's "I take no medicines". **"I don't know" or "Prefer not to answer":** ACT-MED-01 is not asked, and every medicine-dependent entry above keeps its general safe wording (for example "if you take any regular medicine, ask your doctor, health worker or pharmacist before …") (bank's own) [S069, S075, S085] |
| Follow-up | After option 1: the profile's medicine list (not repeated here; see `profileSchema.js`, step "medicines") |
| Organ links | — (a gate; see the entries it unlocks) |
| What it can lead to | — |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S069, S072, S073, S074, S075, S085, S127, S129, S132, S158, S166, S176 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ သုံးနေပါတယ် | opens the profile's medicine list | pill box with the days of the week |
| 2 | No | မသုံးပါ | ACT-MED-01 not asked; offered as a profile update | empty pill box |
| 3 | I don't know | မသိပါ | general wording | question mark over a pill box |
| 4 | Prefer not to answer | မဖြေလိုပါ | general wording; stores nothing | closed lock |

### GATE-DIAB-01 — Told you have diabetes?
| Field | Value |
|---|---|
| Area | Gate: diabetes |
| Purpose | background |
| English | Has a doctor or health worker ever told you that you have diabetes (high blood sugar)? |
| Burmese | ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်းက သင့်ကို ဆီးချို (သွေးထဲမှာ သကြားဓာတ် များတဲ့ ရောဂါ) ရှိတယ်လို့ ပြောဖူးပါသလား။ (needs a native speaker's check) |
| Time window | ever |
| Suggested cadence | once, only while the profile does not know |
| Answer type | single choice, then two follow-ups after "Yes" |
| Range and unit | — |
| Options | see table below; the choices mirror the profile's condition answers (`YES_NO_NOT_SURE`: Yes first, then No, Not sure) |
| Applies to | everyone 18+ whose profile "Diabetes" is not answered or "not sure", and whose profile medicines do not list insulin or diabetes tablets (those already show diabetes). **"Yes"** unlocks TREND-SUGAR-01 and TREND-SUGAR-02 [S158]; the with-diabetes version of SIGN-SUGAR-01 [S128]; SIGN-SCREEN-01 option 28 and SIGN-SUGAR-02 when insulin or tablets are selected in follow-up (b) [S127]; part D of TREND-BP-01 for type 2 or "not sure which" [S152]; and the diabetes notes in SIGN-CHEST-01 (mild/silent heart-attack signs [S105]), SIGN-PREG-01 (pre-eclampsia higher risk [S150, S151]), SIGN-SWELL-01 (urgent swollen feet/ankles with diabetes [S178]), SIGN-HEAT-01 (higher heat risk [S083, S182]), SIGN-URINE-01 [S124], SIGN-GENITAL-01 (thrush/blood-sugar test [S126]), ACT-HYG-02 [S081], ACT-TOB-01, ACT-HEAT-01 [S085], SIGN-COUGH-01 (TB risk [S107]) and TREND-WEIGHT-01 (Asian overweight/obese + diabetes → see a doctor soon [S144]). **"No":** none of these. **"Not sure" or "Prefer not to answer":** the TREND sugar entries are not asked; SIGN-SUGAR-01 uses its without-diagnosis version, whose signs lead to a blood-sugar test [S126, S128], and the emergency rule is the same in both versions [S128]. "Not sure" also adds "ask a doctor about a blood-sugar test" [S153], because many people with diabetes in Myanmar do not know it [S155]. (Same without-diagnosis fallback for `"Prefer not to answer"`.) |
| Follow-up | After "Yes": (a) "Which type?" / "ဘယ်အမျိုးအစားလဲ။" Type 1 (အမျိုးအစား ၁) / Type 2 (အမျိုးအစား ၂) / Not sure which (ဘယ်အမျိုးအစားလဲ မသေချာပါ), as in the profile; needed for TREND-BP-01 part D [S152]. (b) Only when the profile medicines step does not already say: "For your diabetes, do you use any of these? Tick all that apply." / "ဆီးချိုအတွက် အောက်ပါအရာတွေထဲက ဘာတွေ သုံးနေပါသလဲ။ သုံးနေတာ အားလုံးကို ရွေးပါ။" Insulin (အင်ဆူလင် ထိုးဆေး) — picture: insulin pen; Diabetes tablets (ဆီးချို သောက်ဆေးပြား) — picture: tablets; Neither (နှစ်မျိုးလုံး မသုံးပါ); I don't know (မသိပါ). Mirrors the profile's medicine ticks; needed because low blood sugar mostly affects people on insulin or some other diabetes medicines [S127]. Both answers are offered as profile updates |
| Organ links | — (a gate; see the entries it unlocks) |
| What it can lead to | — |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S081, S083, S085, S105, S107, S124, S126, S127, S128, S144, S150, S151, S152, S153, S155, S158, S178, S182 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ ပြောဖူးပါတယ် | diabetes versions; follow-ups (a) and (b); offered as a profile update | finger-prick meter |
| 2 | No | မပြောဖူးပါ | no diabetes entries; offered as a profile update | green tick next to a sugar cube |
| 3 | Not sure | မသေချာပါ | without-diagnosis versions; test suggestion [S153] | question mark |
| 4 | Prefer not to answer | မဖြေလိုပါ | without-diagnosis versions; stores nothing | closed lock |

### GATE-BPDEV-01 — Can you measure your blood pressure?
| Field | Value |
|---|---|
| Area | Gate: blood-pressure device |
| Purpose | background |
| English | Can you get your blood pressure measured? Choose the answer that fits best. |
| Burmese | သွေးပေါင်ချိန်ကို တိုင်းလို့ ရပါသလား။ အကိုက်ညီဆုံး အဖြေ တစ်ခုကို ရွေးပါ။ (needs a native speaker's check) |
| Time window | now |
| Suggested cadence | once, before the first TREND-BP-01; the profile does not record this, so it is also listed as a suggested profile addition (Task 4) |
| Answer type | single choice |
| Range and unit | — |
| Options | see table below |
| Applies to | everyone 18+. It sets how often TREND-BP-01 is asked: option 1 weekly, with the CDC picture guide for measuring at home [S149]; options 2, 3 and 4 monthly (bank's own cadence). People can measure at home with a machine, but an evaluation by a health professional is still important [S147], and home readings use a lower high level than clinic readings [S148]. In Myanmar, 9 in 10 adults aged 25–64 with raised blood pressure were not taking blood-pressure medicine [S154], so options 3 and 4 lead to the "get your blood pressure checked" suggestion of TREND-BP-01 [S148] |
| Follow-up | — |
| Organ links | — (a gate; see TREND-BP-01) |
| What it can lead to | — |
| Warning rule | — |
| Replaces | — |
| Overlaps tracker | — |
| Confidence | reasonable |
| Sources | S147, S148, S149, S154 |

| # | English | Burmese | Meaning | Picture |
|---|---|---|---|---|
| 1 | Yes, I have a blood pressure machine at home | ဟုတ်ကဲ့၊ အိမ်မှာ သွေးပေါင်ချိန် တိုင်းစက် ရှိပါတယ် | TREND-BP-01 weekly; home band [S148, S149] | upper-arm machine on a table at home |
| 2 | I can get it measured nearby (health worker, clinic or pharmacy) | အနီးနားမှာ (ကျန်းမာရေးဝန်ထမ်း၊ ဆေးခန်း ဒါမှမဟုတ် ဆေးဆိုင်မှာ) တိုင်းလို့ ရပါတယ် | TREND-BP-01 monthly [S147] | small clinic or pharmacy front |
| 3 | No | မရပါ | TREND-BP-01 monthly with the check suggestion [S148] | machine with a cross |
| 4 | I don't know | မသိပါ | as option 3 | question mark |

## Old questions mapping

All 62 old daily questions (IDs 174–235, `category_type: Daily` in `organ-track-be/database/seeders/data/questions.json`), with their English text as stored there, typing errors included. "Change" means the topic carries over into the new entry named, with sourced wording, time window and options; it is taken from that entry's `Replaces` field. "Drop" means the topic does not carry over; the reason comes from the research notes. No old question is kept unchanged, because every topic that stayed was reworded to fit a source.

Counts: keep 0, change 31, drop 31.

| Old ID | Old question (English) | Decision (keep / change / drop) | New ID | Reason |
|---|---|---|---|---|
| 174 | What time did you sleep last night? | change | ACT-SLEEP-01 | Bedtime replaced by hours slept, the measure the sources use [S001, S003] |
| 175 | Did you have any oily fried snacks today? | change | ACT-FOOD-03 | Fried food asked with frequency bands; linked with heart disease [S029] |
| 176 | Did you eat any sugary foods today? | change | ACT-FOOD-04 | Sweet food asked as a count; WHO free-sugar limit [S013] |
| 177 | Did you eat processed food today? | change | ACT-FOOD-07 | "Processed food" narrowed to processed meat, the kind a source links to bowel cancer [S036] |
| 178 | Did you eat packaged food today? | change | ACT-FOOD-06 | "Packaged food" narrowed to instant noodles, the packaged food with salt and health data [S032, S033] |
| 179 | Did you eat any high-salt food today? | change | ACT-FOOD-05 | Asks salty things added at meals (ngapi, fish sauce, salt, MSG), the habit studied in Yangon [S020, S034] |
| 180 | Did you have any caffeine today? | change | ACT-DRINK-02, ACT-CAF-01 | Caffeine worked out from drinks by type [S017, S018]; tea or coffee close to bedtime asked separately [S006] |
| 181 | Did you have a bowel movement today? | drop | — | No source for a daily bowel-movement count; a lasting change in poo is asked in SIGN-BOWEL-01 option 4 [S110] |
| 182 | Have yoou ever noticed your stool turning a pale, clay-like color instead of the usual brown? | change | SIGN-LIVER-01 | Pale, clay-coloured poo is now a companion sign of jaundice [S115]; also SIGN-BOWEL-01 option 5 |
| 183 | Is your stool greasy-looking, shiny, or does it float in the toilet bowl? | drop | — | No source collected for greasy or floating poo as a sign (see Open questions) |
| 184 | Do you spend more than 5 hours a daysitting without much physical activity? | change | ACT-SIT-01 | Asks sitting hours; bands from meta-analyses, not a fixed 5 hours [S042, S043] |
| 185 | Are you exposed to strong-smelling cleaning chemicals or pesticides at your workplace or home? | drop | — | Not a daily habit: pesticide spraying moved to Suggested profile additions [S169, S170]; no source collected for cleaning chemicals |
| 186 | Have you taken any recreational drugs today? If yes, what substance did you use? | change | ACT-TOB-01, ACT-TOB-02, ACT-ALC-01 | Split into tobacco, vaping and alcohol questions; the cannabis and other-drug part is dropped (no source collected) |
| 187 | How much did you use that recreational substances today? | change | ACT-TOB-01, ACT-TOB-02, ACT-ALC-01, ACT-ALC-02 | Amounts asked per substance in a fixed window [S046, S063]; the other-drug part is dropped (no source collected) |
| 188 | Did you eat any expired or moldy food today? | drop | — | No source collected |
| 189 | How much water did you drink today? | change | ACT-DRINK-01 | Glasses of plain water against the NHS and EFSA amounts [S009, S019] |
| 190 | When you feel the urge to urinate, do you hold it in instead of going immediately today? | drop | — | No source collected on holding in urine |
| 191 | What time did you wake up this morning? | change | ACT-SLEEP-01 | Wake-up time replaced by hours slept [S001, S003] |
| 192 | Do you have abdominal pain so intense that it causes cold sweats or becomes unbearable? | change | SIGN-SCREEN-01, SIGN-BOWEL-01, SIGN-FEVER-01, SIGN-SUGAR-01 | Severe belly pain asked across sudden emergency abdomen (SIGN-SCREEN-01 option 12 → SIGN-BOWEL-01 [S177]), fever/dengue (SIGN-FEVER-01 [S166]), and high-sugar signs (SIGN-SUGAR-01 [S128]) |
| 193 | Did you eat breakfast this morning? | drop | — | No source collected |
| 194 | Did you get less than 30  minutes of physical activity today? | change | ACT-MOVE-01 | Asks active minutes, added up over the week against WHO's 150–300 minutes [S038] |
| 195 | Did you take a shower today? | drop | — | No source collected |
| 196 | Are the clothes you are wearing today clean? | drop | — | No source collected |
| 197 | How many times did you brush your teeth today? | change | ACT-HYG-02 | Brushing twice a day, with a fluoride follow-up [S081] |
| 198 | Did you rinse your mouth after eating today? | drop | — | No source collected |
| 199 | How much screen time did you have today? | drop | — | No source collected on screen time; "no phone or TV right before bed" is used only as sleep advice in ACT-SLEEP-02 [S006] |
| 200 | How did you wash your hands today? | change | ACT-HYG-01 | Handwashing with soap before eating and after the toilet [S079, S080] |
| 201 | How would you rate the cleanliness of your bed today? | drop | — | No source collected |
| 202 | How would you rate the cleanliness of your room today? | drop | — | No source collected |
| 203 | How would you rate the cleanliness of your toilet today? | drop | — | No source collected |
| 204 | Is the water you are drinking today clean and safe? | drop | — | Not a daily habit: drinking-water source and treatment moved to Suggested profile additions [S162, S164, S173] |
| 205 | Did you apply sunscreen when you went out in the sun today? | change | ACT-HEAT-02 | Widened to every WHO sun-protection step: shade, hat, covering clothes, sunscreen [S086] |
| 206 | Did you cleanse your face before going to bed last night? | drop | — | No source collected |
| 207 | Did you eat any vegetables today? | change | ACT-FOOD-01 | Fruit and vegetable portions against WHO's 400 g a day [S013, S024, S025] |
| 208 | Did you practice wiping from front to back after urinating today? | drop | — | No source collected (women's intimate hygiene) |
| 209 | Did you consume any dairy products today? | drop | — | No source collected |
| 210 | Did you get any morning sun today? | drop | — | No source collected |
| 211 | Did you sit with the right position today? | drop | — | No source collected on sitting posture; sitting time is asked in ACT-SIT-01 |
| 212 | Did your meals include protein today? | drop | — | No source collected |
| 213 | Did you bend your knees and keep your back straight when lifting heavy objects today? | drop | — | The HSE lists risky lifting tasks only [S045]; no source on lifting technique (NHS page not found) |
| 214 | Did you use scented soaps, sprays or douches in the vaginal area today? | drop | — | No source collected (women's intimate hygiene) |
| 215 | Did you wear non-breathable underwear or very tight pants all day? | drop | — | No source collected |
| 216 | If on your period, did you change your pad/tampon regularly (every 4-8 hours) today? | drop | — | No source collected (women's intimate hygiene) |
| 217 | How would you rate your mental well-being today? | change | MOOD-PHQ-01 | Replaced by the validated PHQ-2 [S087, S088] |
| 218 | How stress did you feel today? | change | MOOD-GAD-01 | Replaced by the validated GAD-2; no validated stress scale was found [S089, S095] |
| 219 | Which emotions did you feel most today? | change | MOOD-PHQ-01 | Replaced by the validated PHQ-2 [S087, S088] |
| 220 | Did you feel emotionally balanced today? | change | MOOD-PHQ-01 | Replaced by the validated PHQ-2 [S087, S088] |
| 221 | Did you have trouble focusing or thinking clearly today? | drop | — | No validated item or source for it as a question |
| 222 | Did stress affect your daily activities today? | change | MOOD-GAD-01 | Replaced by the validated GAD-2 [S087, S089] |
| 223 | Did you take time to relax or calm your mind today? | drop | — | No validated item; WHO stress advice [S095] is used only as suggestions in results |
| 224 | What helped you cope with stress today? | drop | — | No validated item; WHO stress advice [S095] is used only as suggestions in results |
| 225 | Did you feel hopeful or positive at any point today? | change | MOOD-PHQ-01 | PHQ-2 item 2 asks about feeling hopeless [S088] |
| 226 | Which physical symptoms did you notice today? | change | SIGN-SCREEN-01, SIGN-CHEST-01 | Only chest tightness has an alarm-sign source [S103]; headache, muscle tension, stomach discomfort and tiredness have none as single symptoms |
| 227 | How would you rate your sleep quality? | change | ACT-SLEEP-02 | Own wording from the NHS insomnia signs; the PSQI licence forbids commercial use [S006, S008] |
| 228 | Did you wake up during the night? | change | ACT-SLEEP-02 | Now option 3, waking several times [S006] |
| 229 | Did you wake up feeling refreshed or exhausted in the morning? | change | ACT-SLEEP-02 | Now option 5, still tired after waking [S006] |
| 230 | How was your energy level today? | drop | — | No source collected |
| 231 | How long did you take a nap today? | drop | — | No source collected |
| 232 | Overall, how well-rested do you feel today? | change | ACT-SLEEP-02 | Covered by option 5, still tired after waking [S006] |
| 233 | Was your sleeping environment comfortable? | drop | — | No source collected |
| 234 | What is your blood pressure reading today? | change | TREND-BP-01 | Dated reading with home and clinic bands [S147, S148] |
| 235 | Did you spend a long time in a hot tub, sauna, or with a laptop on your lap today? | drop | — | No source collected |

## Suggested profile additions

These are facts that rarely change, so they belong in the health profile (`organ-track-fe/src/components/healthProfile/profileSchema.js`), not in a check-in. They are suggestions for the later profile design (spec §6.6); this bank does not depend on them, except where an entry says so. Answer choices are suggestions too; their Burmese wording is left to that design.

### New profile facts

| # | Suggested addition | Suggested choices | Why | Sources | Confidence |
|---|---|---|---|---|---|
| P1 | Main cooking fuel at home, and whether cooking is done indoors without a chimney or good ventilation | wood; charcoal; coal; dung or crop waste; kerosene; LPG gas; electricity; other; not sure. Then: indoors without chimney or good ventilation yes / no / not sure | Smoke from solid fuels and kerosene raises the risk of stroke, heart disease, COPD, lung cancer and adult pneumonia, and is linked with TB and cataract; women, who do most cooking, carry the greatest burden [S159]. In Myanmar, 46% of people mainly used clean cooking fuels in 2024 [S160]; 76.5% of households (rural 89.9%) used solid fuel in the 2015–16 DHS [S173] (WHO's 2016 estimate: 82% polluting fuels [S171]). Organ links: Lungs, Heart, Brain, Blood Vessels | S159, S160, S161, S171, S173 | strong source |
| P2 | Main source of drinking water | piped water; tube well; open well, pond or river; rainwater; bottled or purified water; other; not sure | Water contaminated with faeces spreads diarrhoea, cholera, dysentery, typhoid and hepatitis A; groundwater can hold arsenic and fluoride [S162]. Hepatitis E spreads mainly through contaminated water and is more dangerous in pregnancy [S163]. About 60% of people in Myanmar used safely managed drinking water in 2024 [S165]. Replaces old question 204 | S162, S163, S165, S173 | strong source |
| P3 | How drinking water is usually made safe | boiled; filtered; chlorine or bleach; strained through a cloth; nothing; bottled or purified; not sure | Boiling at a rolling boil for 1 minute kills germs, and boiled water should be stored covered; boiling does not remove chemicals [S164]. In the 2015–16 DHS, 55.5% of Myanmar households strained water through a cloth, 25.1% boiled it and 25.6% did nothing [S173]. Whether cloth straining makes water safe has no source (see Open questions), so the choice is recorded but not scored | S164, S173 | strong source |
| P4 | If the water comes from a tube well: has the well been tested for arsenic? | yes, safe; yes, too high; no; don't know | WHO's arsenic limit is 10 µg/L; long-term exposure causes skin lesions and skin cancer, bladder and lung cancer, and is associated with heart disease and diabetes [S167]. Wells in the lower Ayeyarwady basin held 50–630 µg/L, and few owners remembered a test result [S168]. Organ links: Skin, Bladder, Lungs; associations with Heart, Blood Vessels and Pancreas (diabetes) | S167, S168 | reasonable (S168 is regional) |
| P5 | Do you mix or spray pesticides (farm chemicals) in your work? | yes, often; yes, sometimes; no; not sure | Farm workers who apply pesticides are the most exposed; effects can be acute poisoning and, over time, possibly cancer and harm to reproduction [S169]. In Kalaw, 72.1% of cabbage farmers had low pesticide-safety behaviour and all reported ill effects [S170]. The profile's "kind of work" does not record it. Replaces the pesticide part of old question 185. No organ is named by the source | S169, S170 | strong source (for the at-risk group) |
| P6 | Ever tested for hepatitis B; ever tested for hepatitis C (and the result) | tested, negative; tested, positive; never tested; don't know | Most new hepatitis B infections give no symptoms; chronic infection can lead to cirrhosis and liver cancer [S117]. 6.5% of Myanmar's general population had hepatitis B in the 2015 national survey [S118]; hepatitis C antibodies were found in about 2.18% of low-risk groups [S174]. The profile records hepatitis B and C as conditions and the hepatitis B vaccine, but not testing, so "not sure" cannot be told apart from "never tested". Whether testing is advised for everyone is not in the opened sources (see Open questions) | S117, S118, S174 | reasonable |
| P7 | Gave birth in the last 12 months (with the date) | yes, with the date; no; prefer not to answer | WHO gives activity advice after giving birth [S038], and the pre-eclampsia danger signs apply up to weeks after birth [S150, S151]. Without this fact, ACT-MOVE-01 cannot show the after-birth advice and SIGN-SCREEN-01 and SIGN-PREG-01 must ask about a recent birth each time | S038, S150, S151 | reasonable |
| P8 | Can you get your blood pressure measured? | blood pressure machine at home; can get it measured nearby (health worker, clinic or pharmacy); no; don't know | Mirrors GATE-BPDEV-01, which sets how often TREND-BP-01 is asked. Home readings use a lower high level than clinic readings [S148]; the CDC steps for home measuring [S149]; 9 in 10 Myanmar adults aged 25–64 with raised blood pressure were not on treatment [S154] | S147, S148, S149, S154 | reasonable |

### Fixes to existing profile fields

| # | Field now | Suggested change | Why | Sources |
|---|---|---|---|---|
| F1 | Waist hint: "Measure at the navel, after breathing out." | Use the TREND-WAIST-01 method: find the bottom of the ribs and the top of the hip bone and measure in the middle; for many people this is the belly button; do not use the trouser size | Diabetes UK measures at the midpoint between the ribcage and the hip bone and says the belly button is only a guide [S145]; the profile and the check-in should measure the same way. "After breathing out" is not in the opened source (keep it only if a doctor agrees) | S145 |
| F2 | Operations, "Womb and/or ovaries" (one option) | Two options: "Womb (uterus)" and "Ovaries" | GATE-PREG-01 cannot skip women whose womb was removed, because the combined option does not say whether the womb was removed (see Open questions) | — (bank's own reasoning; see GATE-PREG-01) |
| F3 | Smoking, "Cigarettes per day" | Ask cigarettes per day and cheroots per day as two numbers | Only 28.1% of daily smokers in Myanmar smoke factory-made cigarettes [S154]; the Myanmar DHS asks cigarettes and cheroots separately [S046], and ACT-TOB-01 does too | S046, S154 |
| F4 | Family cancer, with an optional free-text "Which type?" | Add tick boxes for the types the bank uses, at least breast and ovarian, and keep the free text | SIGN-BREAST-01 raises the level of breast pain when breast or ovarian cancer runs in the family [S134]; free text cannot be read reliably, so the bank uses any family cancer (needs a doctor's check) | S134 |
| F5 | Smoking, betel and alcohol "used to" | No field change; a later check-in design should ask now and then whether the habit has started again | A profile "used to" is not asked again, so a restart is missed until the person edits the profile (GATE-TOB-01; open question) | — (bank's own) |

## Open questions

Things the research could not settle. Nothing here is used as a fact in the bank: where an entry needed one of these, it left the item out, used a safe general wording, or marked its own choice "needs a doctor's check" (those choices are also in the Doctor sign-off checklist). Numbered `OQ01…` so later work can refer to them.

### A. Owner decisions (recorded 2026-12-01; follow-up items before launch)

- **OQ01 AUDIT-C licence — DECIDED (owner, 2026-12-01): do not use AUDIT-C; keep the bank's own alcohol questions (`ACT-ALC-01`, `ACT-ALC-02`) and fix the serious findings (`F-B06`, `F-B07`).** The app may become commercial, and WHO's AUDIT manual forbids use "in conjunction with commercial purposes" without permission [S063] (and no validated Burmese AUDIT-C was found). Because the bank's own wording is not a validated screen, its results cannot use the AUDIT-C cut-offs [S064].
- **OQ02 Which helpline the mood support link shows — DECIDED (owner, 2026-12-01): show Jue Jue's Safe Space, marked "owner to confirm".** Show Jue Jue's Safe Space 24/7 helpline (NGO; Facebook Messenger, then a volunteer calls back on Telegram; best documented, last verified 2026-08-10 [S096, S097]); the owner will confirm the current contact route with them before launch. (No Myanmar government mental-health helpline could be verified; "We are all ears" [S096] is for women and children only with no verification date, and the MOH-NUG TeleKyanmar Zero Suicide line [S098] is not shown.)
- **OQ03 Vape wording and privacy — DECIDED (owner, 2026-12-01): ask about vaping (`ACT-TOB-02`), optional and non-shaming with "prefer not to answer", and do not promise privacy unless privacy is built.** Possessing and using vapes has been illegal in Myanmar since 18 February 2026 (law-firm report; the Ministry order itself was not opened) [S051]. Keep `ACT-TOB-02` optional, non-shaming, and with `"prefer not to answer"`, and apply `F-B04` (do not promise answers `"stay private"` until private storage and display are built).
- **OQ04 The emergency number 192 — DECIDED (owner, 2026-12-01): keep `192` as the ambulance number (191 fire, 199 police), marked "verify locally".** It comes from a Government of Canada travel page [S114]; keep it marked `"verify locally"` and the owner will check it locally before launch.
- **OQ05 Aspirin while waiting for help — DECIDED (owner, 2026-12-01): do not show aspirin advice unless a doctor approves.** The NHS advises 300 mg aspirin while waiting for an ambulance during a heart attack if not allergic [S103]; `SIGN-CHEST-01` continues to omit this advice unless a clinician approves it (bleeding and allergy risk).
- **OQ06 Habits the profile marks "used to" — DECIDED (owner, 2026-12-01): yes, re-ask "used to" habits occasionally; decide how often later.** A profile `"used to"` answer for smoking, betel, or alcohol (`GATE-TOB-01`, `GATE-BETEL-01`, `GATE-ALC-01`) will be re-asked now and then so a restart is not missed; the exact cadence is left to the later scheduling design.
- **OQ07 Re-confirming "not pregnant" — DECIDED (owner, 2026-12-01): yes, re-confirm pregnancy occasionally; decide how often later.** A profile or `GATE-PREG-01` `"No"` will be confirmed again now and then; the exact cadence is left to the later scheduling design. (No opened source was used to stop asking after the menopause, and the profile's `"Womb and/or ovaries"` option cannot show whether the womb was removed — see Suggested profile additions, F2.)

### B. Evidence gaps

Sleep, drinks and food
- **OQ08** No source gives a nightly sleep-hours target in pregnancy; ACT-SLEEP-01 uses the adult range [S001, S007].
- **OQ09** No source gives the sugar or caffeine in Myanmar tea-shop tea or 3-in-1 coffee mix, the caffeine in non-cola soft drinks, or whether sugarcane juice counts as a sweet drink; ACT-DRINK-02 uses upper estimates [S014, S018].
- **OQ10** No fluid-limit source for chronic kidney disease; ACT-DRINK-01 says "follow your doctor's advice" [S011].
- **OQ11** No source on oil in curries (only fried food [S029]) or on salt cooked into food; ACT-FOOD-05 counts only salty things added at the table [S034].
- **OQ12** No source on potassium salt substitutes for people with kidney disease or on regular medicines [S020].
- **OQ13** No measured salt content of ngapi or of local instant-noodle brands [S022, S033]; no urine-measured salt study and no sugar-intake figure for Myanmar (WHO's 11 g/day salt is a 2010 model [S171]).
- **OQ14** No Myanmar national survey after 2014 with risk-factor data was found; STEPS 2014 covers ages 25–64 only [S154], so there are no national figures for ages 18–24 or 65 and over.

Activity
- **OQ15** No opened source lists the medical reasons not to exercise in pregnancy or the danger signs to stop; WHO only says women should be told them [S038].
- **OQ16** No source says which activities are safe for people with exercise limits or who need help walking, beyond "as able" [S038] and light activity [S041]; no "stop and get help" list for adults who are not pregnant.

Tobacco, betel and alcohol
- **OQ17** No source on how often people in Myanmar breathe other people's smoke, and no measured nicotine or carbon-monoxide data for cheroots.
- **OQ18** Betel quid in pregnancy: the evidence conflicts (a meta-analysis found low birth weight [S059]; a Thai-Myanmar border cohort found no areca effect [S060]).
- **OQ19** No source on the alcohol strength of Myanmar palm toddy or home-made liquor, or on local glass and large beer-bottle sizes, so ACT-ALC-02 rows 2, 5 and 6 cannot be turned into standard drinks [S067, S068].
- **OQ20** No source on alcohol and breastfeeding; no number for a drinking limit at 65 and over (only reasons for caution) [S069]; which long-term conditions (for example liver disease, hepatitis B or C) make any drinking unsafe is not listed [S063].
- **OQ21** Old questions 186–187 also asked about cannabis and other drugs; no source was collected, so that part was dropped.

Medicines, hygiene, sun and heat
- **OQ22** No source on prescribed medicines in pregnancy (ACT-MED-01 says "talk to your health worker"), on diabetes-specific adherence, or on medicine adherence, painkiller self-medication or heat illness in Myanmar.
- **OQ23** No number of NSAID days per week that marks a risk [S075, S076]; which medicines raise heat risk is not listed [S085].
- **OQ24** NHS advises **urgent, today** (get medical help today / NHS 111; call ambulance/A&E without driving if advised) after more than 8 × 500 mg (or > 4 × 1 g) paracetamol tablets in 24 hours, more than 2 × 500 mg tablets at once, or doses less than 4 hours apart [S077]; Myanmar's 111-equivalent urgent pathway needs local clinician sign-off, and paracetamol tablet strengths sold in Myanmar remain unknown.
- **OQ25** No source on denture care (ACT-HYG-02 option 4 not scored), on whether thanaka protects from the sun (ACT-HEAT-02 option 6 not scored), or on UV index and skin cancer in Myanmar [S086].

Mood
- **OQ26** No validated Burmese PHQ-2 or GAD-2. A piloted Burmese version was used in a 2021 national survey; its GAD-2 reliability was poor (alpha 0.36) [S092]; its appendix was not opened. A validation study, or at least a doctor and a native speaker comparing the bank's Burmese with S092's wording, is needed before Burmese scores are trusted.
- **OQ27** No source gives PHQ-2 or GAD-2 cut-offs for older adults, in pregnancy or after birth; the same cut-off of 3 is used [S087].
- **OQ28** No validated item or source for concentration, relaxing, or coping as check-in questions (old 221, 223, 224); no validated stress scale [S095].

Warning signs
- **OQ29** Fever: NHS adult fever page gives **urgent, today** if fever treated at home is not getting better or gets worse [S181], and S166 (`Maternal transmission`) documents pre-term birth, low birthweight and fetal distress from dengue in pregnancy [S166]. Remaining open gaps: exact day/temperature thresholds in adults, general non-dengue fever in pregnancy, and malaria warning signs (relevant in forest and border areas); whether to narrow WHO's severe-dengue list (tiredness, weakness, thirst) is for a doctor [S166].
- **OQ30** Heat: NHS [S182] adds fast heartbeat, fast breathing/shortness of breath, 30-minute persistent illness (**emergency now**), active cooling steps, and recovery position without fluids when unconscious; fainting in heat vs unconsciousness is separated and marked `needs a doctor's check`. Still open: heat-stroke temperature cut-off and level once heat-stroke signs have passed [S083, S084, S085].
- **OQ31** Pregnancy: NHS [S183, S184] now sets **emergency now** vs **urgent, today** for vaginal bleeding in pregnancy and suspected ectopic pregnancy (`SIGN-WOMEN-01` options 5 and 6). Still open: vomiting is urgent at any week in the NHS [S150] vs only after the first trimester in WHO [S151]; no source on diabetes signs in pregnancy.
- **OQ32** Women: a Myanmar object of about 2.5 cm is needed for the clot picture (the NHS uses a British coin [S133]); no source on cervical screening (HPV or smear tests) in Myanmar.
- **OQ33** Men and private signs: no age band for the heart-risk value of erection problems (the study followed men 55+ [S137]); no source on erection medicines bought without a prescription; no source on testicular *pain* alone, or on breast signs in men (painless testicle lump/swelling/change is now asked via `SIGN-SCREEN-01` option 34 → `SIGN-GENITAL-01` [S110]).
- **OQ34** Left out of the sign screen for lack of a source: stiff neck or rash with fever (meningitis), malaria, snakebite, testicular *pain* alone, and greasy or floating poo (old 183). (Back/flank pain under the ribs IS asked in `SIGN-URINE-01` option 8, though back pain alone lacks a source urgency level; sudden severe belly pain [S177], fainting [S180], unexplained bruising/bleeding/petechiae/changing mole/growing lump [S110], and painless testicle change [S110] are now in the bank.)
- **OQ35** No source says how people without diabetes who get low-sugar signs should be asked (SIGN-SUGAR-02 asks only people on insulin or diabetes tablets [S127]); the bank assumes most Myanmar homes have no glucagon (not sourced).
- **OQ36** No source gives a heart-failure "sudden weight gain" in kilograms [S106].

Trend measures
- **OQ37** No opened source gives weight-gain amounts in pregnancy, BMI or waist bands for ages 18–24 or for older adults, or a Myanmar-specific BMI or waist cut-off (the 90 cm for Myanmar men is an inference from Diabetes UK's South Asian figure [S145]). No source gives an urgency timeframe for extreme thinness `BMI < 16.0` [S142].
- **OQ38** Blood pressure: NICE `1.4.22` gives `< 145/85 mmHg` HBPM for treated ages 80+ [S152], NHS gives `< 90/60 mmHg` low BP [S185], and NHS gives urgent symptoms below `180/120` [S186, S187]. Still open: whether `< 90` systolic *or* `< 60` diastolic triggers low BP alone [S185], exact app triggers for `< 130/80` (CVD/diabetes/CKD [S147, S152]), home level for `135/85–139/89` in pregnancy, and wrist vs upper-arm machines [S149].
- **OQ39** Blood sugar: CDC gives `7% or less` A1C goal (`S188`), NHS gives `6.5% / 48 mmol/mol` (`S128`), and NICE NG28 gives `6.5% / 7.0% / 7.5%` (relax for older/frailer adults [S189]); still open: clinician sign-off on exact `> 7.0%` warning threshold and older/frailer cut-offs, home targets for older adults or pregnancy [S158], single-reading high blood sugar urgency without DKA signs [S128], and home checks for people without diabetes or with prediabetes.

Environment, testing and other habits
- **OQ40** No source on whether straining water through a cloth makes it safe (55.5% of Myanmar households do it [S173]).
- **OQ41** No source on occupational dust (silica, mining, rice-mill dust) or on protective advice when spraying pesticides [S169, S170].
- **OQ42** Whether everyone should be tested for hepatitis B or C is not in the opened sources [S117, S118, S174].
- **OQ50** Chewing tobacco or snuff without betel quid (`S046` DHS lists them, and `S154` finds 43.2% smokeless tobacco in Myanmar; currently only tobacco in betel quid is asked via `ACT-BETEL-01`; open whether to add a separate chewing-tobacco/snuff item).

### C. Organs the evidence points to that the app does not have

The app has 16 organs (Heart, Brain, Lungs, Liver, Kidney, Stomach, Muscles, Intestine, Gall Bladder, Pancreas, Skin, Bladder, Blood Vessels, Bone, Prostate, Uterus). The sources name harms in these other places, which therefore have no single organ link in the bank:

- **OQ43 Mouth, teeth and gums.** Betel quid's main harms, mouth cancer and oral submucous fibrosis [S047, S048]; tooth decay from sugary drinks and sweet food [S014, S016]; gum disease and tooth loss [S081, S082]; mouth signs in SIGN-MOUTH-01 [S110, S112, S113].
- **OQ44 Throat, voice box, oesophagus and neck.** Swallowing trouble, hoarseness and neck lumps in SIGN-THROAT-01 [S110]; areca nut's link with throat and oesophagus cancer [S047].
- **OQ45 Breast.** Alcohol's breast-cancer link [S061, S071] and the signs in SIGN-BREAST-01 [S129, S134].
- **OQ46 Joints.** Gout linked with sugary drinks [S014]; the profile records gout and arthritis but no organ holds them.
- **OQ47 Eyes.** Cataract linked with household smoke [S159] and excess solar UV light [S086]; blurred vision as a high-sugar sign [S126].
- **OQ48 Ovaries, and the penis, testicles and vulva.** Ovarian-cancer signs are placed under Uterus by the bank [S129, S132]; STI signs [S139, S140], vulval/testicle cancer signs [S110, S129], and erection problems [S135] have no organ of their own (erection problems are placed under Blood Vessels and Heart by the bank).
- **OQ49 Dengue.** WHO names no organ for its danger signs [S166], so SIGN-FEVER-01's dengue part has no organ link.
- **OQ51 Blood and bone marrow.** Unexplained bruising, bleeding gums/nose and non-fading petechiae (`SIGN-SKIN-01` options 1–2, NICE leukaemia referral signs [S110]) affect blood/bone marrow, which is not among the 16 organs.

## Doctor sign-off checklist

No clinician has reviewed this bank (spec §4.1). Before the app goes public, a doctor who knows practice in Myanmar should tick each box below, or write the change needed next to it. A native Burmese speaker should check the Burmese at the same time. Each item names the entry to read; the reasons and sources are in that entry.

### A. Rules that apply to the whole bank

- [ ] **How to read an entry**: the disease-to-organ placement list (high blood pressure → Blood Vessels, stroke → Brain and Blood Vessels, type 2 diabetes → Pancreas, depression/anxiety → Brain, and the rest). The placement is the bank's own.
- [ ] **Other organ placements made by the bank**: fried food counted as high-fat under Gall Bladder (`ACT-FOOD-03`); colds under Lungs (`ACT-HYG-01`); depression and anxiety under Brain (`MOOD-PHQ-01`, `MOOD-GAD-01`); erection problems under Blood Vessels and Heart (`SIGN-MEN-01`); ovarian cancer signs under Uterus (`SIGN-WOMEN-01`, `SIGN-WOMEN-02`); melanoma under Skin and soft-tissue sarcoma under Muscles and Bone (`SIGN-SKIN-01`); fainting under Heart, Brain and Blood Vessels (`SIGN-FAINT-01`).
- [ ] **Warning levels** (Warning signs intro): emergency now; urgent, get checked immediately (pregnancy); urgent, today; very urgent, within 2 days (`SIGN-SKIN-01` [S110, S111]); urgent, within 2 weeks; see a doctor soon; keep watching. Self-report mappings of NICE NG12 `48 hours` and `2 weeks` are the bank's translation [S111].
- [ ] **Emergency message**: "Call 192 for an ambulance now, or go to the nearest hospital now. Do not drive yourself." The number **192** comes only from a foreign-government page [S114] and must be verified locally (OQ04); "or go to the nearest hospital now" is the bank's own; Burmese includes motorbikes ("ကား ဒါမှမဟုတ် ဆိုင်ကယ်").
- [ ] **Mapping to Myanmar**: the NHS "see a pharmacist" and "go to a sexual health clinic" are shown as "see a doctor or health worker" (`SIGN-URINE-01`, `SIGN-WOMEN-01`, `SIGN-GENITAL-01`).
- [ ] **Age only raises a level**: a sign below an NG12 age threshold is never called harmless.
- [ ] **Silent conditions**: "No, all fine" is never "you are healthy"; the conditions named and the tests suggested.
- [ ] **Mood support link**: "If you are in danger now, go to the nearest hospital or call 192" is the bank's own sentence; **Jue Jue's Safe Space** (`OQ02`, marked `"owner to confirm"`) is shown.
- [ ] **Burmese wording overall**: every entry's Burmese question and option labels, the emergency message, and the PHQ-2 and GAD-2 Burmese (the bank's own translation; no validated Burmese version exists [S092]; OQ26). Needs a native speaker and, for the mood items and warning signs, a doctor.

### B. Entries whose confidence is "needs a doctor's check" (all 18 entries)

- [ ] **MOOD-PHQ-01**: unvalidated Burmese PHQ-2; same cut-off of 3 at every age and in pregnancy; the wording for people whose profile already records depression.
- [ ] **MOOD-GAD-01**: unvalidated Burmese GAD-2 (poor reliability in S092); same cut-off at every age and in pregnancy; the wording for people whose profile already records anxiety.
- [ ] **SIGN-SCREEN-01**: the 37 grouped options (`5, 12` immediate emergency now; `1–3` timing check first; `11, 26` immediate follow-ups), unknown-pregnancy inclusions, and the 192 caveat.
- [ ] **SIGN-BOWEL-01**: follow-up (b4) "not sure" rectal bleeding amount mapped to **urgent, today**; small streaks/under-50 FIT path; `1.3.6` persistent anal sore/lump mapped to **urgent, within 2 weeks**.
- [ ] **SIGN-SKIN-01**: NG12 `1.10.1` (`48 hours` FBC) mapped to **very urgent, within 2 days** for self-report unexplained bruising/bleeding/petechiae without fever; `1.7.1`/`1.11.4` changing mole or growing lump mapped to **urgent, within 2 weeks**; missing blood/bone marrow organ.
- [ ] **SIGN-WEIGHT-01**: NICE `1.13.3` unexplained appetite loss at any adult age and `< 60` combinations (`1.1.2`, `1.2.1/1.2.7`, `1.3.1`, `1.2.5`) mapped from primary-care criteria [S110].
- [ ] **SIGN-SUGAR-01**: high-sugar signs treated as "you think you have high blood sugar" for DKA `emergency now` triggers (`1–4`, screen opt 24, high home reading); NHS "from age 25" for South Asian and Chinese backgrounds applied to Myanmar.
- [ ] **SIGN-FEVER-01**: WHO's "seek care immediately" for severe dengue signs mapped to **emergency now**, including tiredness, weakness and thirst; exact Myanmar dengue/malaria differentiation and general pregnancy fever rules.
- [ ] **SIGN-HEAT-01**: fainting and waking quickly (`B2b`, `SIGN-FAINT-01`) vs NHS heat-syncope/heatstroke distinction (`B1, B2a`); `B3–B8` and `A2 + B` **urgent, today** mappings.
- [ ] **SIGN-FAINT-01**: NHS 999 vs GP fainting criteria self-report mapping and `SIGN-HEAT-01` branch.
- [ ] **SIGN-WOMEN-01**: keeping `option 1` postmenopausal bleeding at **urgent, within 2 weeks** at every age (`< 55` `1.5.14` "consider") without automatic combined-field HRT downgrade [S129, S132]; emergency vs urgent pregnancy bleeding follow-up; ovarian signs placed under Uterus.
- [ ] **SIGN-BREAST-01**: `option 3` skin changes judgement (`1.4.2`) and `option 6` any family cancer fallback (`profileSchema.js` free-text type limitation); `"not sure"` nipple count → one nipple; missing Breast organ.
- [ ] **SIGN-MEN-01**: placing erection problems under Blood Vessels and Heart (`S135–S138`); uniform risk check across ages (`55+` study vs NHS GP card).
- [ ] **SIGN-GENITAL-01**: `option 8` testicle change (`1.6.7`), `option 1/3` persistent vulval/penile/anal sore or lump (`1.3.6`, `1.5.17`, `1.5.18`), and `option 4` first-time discharge at 55+ (`1.5.13`) mapped to **urgent, within 2 weeks**; missing vulva/penis/testicles organs.
- [ ] **TREND-WEIGHT-01**: extreme thinness **`BMI < 16.0`** urgency (**urgent, today** vs **see a doctor soon** [S142]); `BMI 16.0–16.9` level; pregnancy weight-gain wording; same BMI bands at 18–24 and 65+.
- [ ] **TREND-BP-01**: `180` OR `120` alone counted as crisis threshold; `< 90/60` either-number handling and `< 90/60` without symptoms `keep watching` [S185]; when stricter `< 130/80` treated goal applies [S147, S152]; urgent symptoms `< 180/120` [S186, S187]; pregnancy `135/85–139/89` vs `140/90+`.
- [ ] **TREND-SUGAR-01**: above-target reading triggering NHS DKA check; weekly `"2 check-ins in a row"` vs immediate **see a doctor soon** on a single very high reading without DKA signs (`F-D05` [S128]); below `54 mg/dL` as **see a doctor soon**; pregnancy `"follow your doctor/midwife targets"`.
- [ ] **TREND-SUGAR-02**: HbA1c **`> 7.0%`** warning threshold (confirm `6.5% / 7.0% / 7.5%` and relaxed targets for older/frailer adults [S128, S188, S189]) and profile accuracy caveats (`anaemia, thalassaemia, kidney, liver, pregnancy`).

### C. Every warning rule and its level

- [ ] **ACT-SLEEP-02**: see a doctor soon when trouble sleeping lasts months, habits have not helped, or daily life is hard [S006].
- [ ] **ACT-SLEEP-03**: options 3, 4, 5 see a doctor soon; option 2 (loud snoring alone) keep watching [S005].
- [ ] **ACT-MED-01**: option 4 stopped + follow-up (b) "No" or "I don't remember" → see a doctor soon (TB medicines [S072]; other medicines the bank's own level [S074]).
- [ ] **ACT-PAIN-02**: option 3 (`> 8 × 500 mg` tablets in 24 h), or option 2 with `> 2` tablets at once or `< 4` hours apart → **urgent, today** ("get medical help today, even if you feel well"; NHS 111 urgent card; confirm Myanmar hospital/urgent pathway) [S077].
- [ ] **MOOD-PHQ-01**: score 3 or more → see a doctor soon, calm wording, never a diagnosis; no emergency level [S087, S090].
- [ ] **MOOD-GAD-01**: score 3 or more → see a doctor soon, calm wording, never a diagnosis; no emergency level [S087, S091].
- [ ] **SIGN-SCREEN-01**: options 5 and 12 **emergency now** at once; options 1, 2, 3 open `SIGN-STROKE-01` timing check first (**emergency now** if now/within 24 h/not sure); option 11 opens `SIGN-BOWEL-01` at once; option 26 opens `SIGN-HEAT-01` (**emergency now** at once if confused/not waking up); options 7 (if coughing blood), 14, 16, 20 **urgent, today**; option 22 **very urgent, within 2 days** (or **urgent, within 2 weeks** for mole/lump) via `SIGN-SKIN-01`; option 29 **urgent, get checked immediately**; option 34 **urgent, within 2 weeks** via `SIGN-GENITAL-01`; all others set in follow-up entries (options 6, 13, 21, 24, 26, 27, 28, 30 can reach **emergency now**); option 37 no warning.
- [ ] **SIGN-STROKE-01**: options 1, 2 **emergency now**; option 5 ("not sure" when it started) **emergency now** (bank's own safe choice); option 3 **urgent, today**; option 4 keep watching [S099, S100, S101].
- [ ] **SIGN-CHEST-01**: A1 with B1–B5 **emergency now**; A1 with B6 or B7 **urgent, today**; A1 with only B8 or B9 **urgent, today** plus "call 192 if it gets worse or you are not sure" (bank's mapping); A2 (pain earlier in the week, now gone) **urgent, today** (bank's own) [S103, S104, S105].
- [ ] **SIGN-BREATH-01**: option 1 and option 2 (`blue/grey/very pale lips, skin, palms or gums`) **emergency now**; options 3–6 **urgent, today**; options 7, 8 **see a doctor soon** [S103, S106].
- [ ] **SIGN-COUGH-01**: B1 (`coughing blood`) follow-up "Yes" or "I'm not sure" (more than spots/streaks, breathing/heart/chest-back pain) **emergency now**, follow-up "No" **urgent, today** [S175] (plus 40+ cancer check [S110]); A2 (`2+ weeks`) see a doctor soon for TB check [S107, S108]; 40+ (`ever smoked` with A2/A3, or cough + B4/B5/B6/B7/appetite loss) **urgent, within 2 weeks** (bank's "unexplained" reading for smokers); B2 + B4, or B3, or B8 (TB contact) with any cough see a doctor soon [S107, S108]; A1 alone keep watching; A3 with any B sign see a doctor soon.
- [ ] **SIGN-MOUTH-01**: ulcer 3+ weeks, red or red-and-white patch, or mouth/lip lump → **urgent, within 2 weeks**; "I don't know" ulcer duration, options 3, 5, and oral submucous fibrosis options 6, 7 → **see a doctor soon**; option 8 (`bleeding gums`) keep watching + brush twice daily [S081], opens `SIGN-FEVER-01` after fever [S166], or opens `SIGN-SKIN-01` (**very urgent, within 2 days** [S110]) if without fever and with unexplained bruises/bleeding [S110, S112, S113].
- [ ] **SIGN-THROAT-01**: trouble swallowing and a neck lump **urgent, within 2 weeks** at any age; hoarseness **urgent, within 2 weeks** at 45+, see a doctor soon under 45; weight loss with heartburn, indigestion or upper-belly pain **urgent, within 2 weeks** at 55+, under 55 opens `SIGN-WEIGHT-01` [S110, S112].
- [ ] **SIGN-BOWEL-01**: option 7 (`sudden severe belly pain / green or coffee-ground vomit / cannot poo or fart`) **emergency now** [S177]; option 1 active/complicated/cirrhosis/dengue/belly pain **emergency now**, stopped alone **urgent, today** [S116, S166, S179]; option 2 (`black tarry poo`) with cirrhosis/belly pain/vomiting blood **emergency now**, alone **urgent, today** [S075, S116, S176]; option 3 follow-up heavy/clots **emergency now**, dark red/bloody diarrhoea/not sure **urgent, today**, small streaks **see a doctor soon** (FIT) [S110, S176]; option 4 **see a doctor soon** (FIT) + 40+/60+ rules [S110]; option 6 (`belly pain`) + non-emergency options in pregnancy **urgent, today** [S177]; option 8 persistent anal lump/sore **urgent, within 2 weeks** [S110]; option 5 opens `SIGN-LIVER-01` [S115].
- [ ] **SIGN-URINE-01**: option 9 or option 4 (`cannot pee at all`) + belly pain **emergency now** [S125, S177]; blood in pee, options 3, 4 (without belly pain), option 2 (`burning pee`) when high-risk OR pregnancy unknown, and option 8 with fever or option 2 (`fever + flank pain`) **urgent, today** [S110, S122–S125]; burning pee otherwise **see a doctor or health worker soon**; options 5, 6, 7 **see a doctor soon**; back pain under ribs alone without fever/burning pee **keep watching**.
- [ ] **SIGN-LIVER-01**: yellow eyes or skin **urgent, today** [S115]; sudden confusion **emergency now** [S099, S116]; dark pee, pale poo or itching alone **keep watching** (needs a doctor's check [S010, S115]); option 6 (`swollen belly`) opens `SIGN-SWELL-01` [S116].
- [ ] **SIGN-SKIN-01**: options 1–2 (`unexplained bruising, gum/nose bleeding, non-fading petechiae` without fever) **very urgent, within 2 days** (with fever opens `SIGN-FEVER-01` immediately) [S110, S111, S166]; options 3–4 (`changing mole / growing lump`) **urgent, within 2 weeks** [S110].
- [ ] **SIGN-SWELL-01**: follow-up 999 clot signs (`breathlessness/chest pain/coughing blood/palpitations/faint`) **emergency now** [S178]; pregnancy swelling **urgent, get checked immediately** [S150]; quick weight gain in heart failure, sudden/severe/painful/1-leg swelling, red/hot skin, fever, diabetes + swollen feet/legs, and swollen tummy with cirrhosis **urgent, today** [S106, S116, S178]; both legs swollen without those **see a doctor soon** [S119, S121, S178].
- [ ] **SIGN-WEIGHT-01**: >5% weight loss in 6 months at 60+, 40+ ever-smoked or 40+ with 2+ `1.1.2` symptoms, 55+ with option 3, 60+ `1.2.5` combination, and unexplained appetite loss (`1.13.3`) at any adult age **urgent, within 2 weeks**; all other unintentional weight loss and `1.3.1` FIT paths **see a doctor soon** [S107, S110, S126].
- [ ] **SIGN-SUGAR-01**: option 11 (`fruity breath`) **emergency now** anytime; options 8, 9, 10 or 12 **emergency now** when diabetes in profile/`GATE-DIAB-01`, entered via `SIGN-SCREEN-01` option 24, ticked options 1–4, high home sugar reading, or high ketones [S128]; options 1–7 without emergency signs **see a doctor soon** [S126, S128].
- [ ] **SIGN-SUGAR-02**: family tip card on every answer (**not responding normally or unconscious** → do not give food or drink, recovery position, **emergency now** [S114, S127]; assumes no home glucagon); options 3–6 **see a doctor soon** [S127]; option 2 **keep watching** with self-care tip card [S127]; option 1 no hypo reported.
- [ ] **SIGN-FEVER-01**: any severe dengue sign (B1–B8) **emergency now** [S166]; A2 (`fever 7+ days, or treated at home and not getting better / getting worse`) **urgent, today** [S181] (also opens `SIGN-COUGH-01` if cough/TB risk [S107]); B10 (`fever + burning pee or back pain under ribs`) **urgent, today** directly [S124] and opens `SIGN-URINE-01`; B9 opens `SIGN-COUGH-01` [S107]; A1, A3 (`fever gone in past 7 days`) or A4 without B1–B10 **keep watching** (daily checks while fever lasts and after it drops [S166]).
- [ ] **SIGN-HEAT-01**: A1 with B1, B2a, B3, B4, B5 or B10 **emergency now** [S084, S182]; A1 with B2b opens `SIGN-FAINT-01` + **urgent, today** (needs a doctor's check); A1 with only B6–B9 **urgent, today** if struggling to treat or needing advice (and B9 opens `SIGN-URINE-01` [S122]), becoming **emergency now** if still unwell after 30 minutes [S182]; A2 with any heat-stroke sign (B1, B2a, B3, B4, B5, B10) **urgent, today** (needs a doctor's check); otherwise keep watching [S083, S085].
- [ ] **SIGN-FAINT-01**: options 1–6 (`not breathing / >1 min / not recovered / chest pain or palpitations / fit / while exercising or lying down / serious injury`) **emergency now** [S180]; option 7 (`hot weather`) opens `SIGN-HEAT-01` (or **urgent, today** if already from `SIGN-HEAT-01` B2b); option 8 (`fainted and woke quickly`) **see a doctor soon** after `SIGN-SCREEN-01` option 27 [S180] (or **urgent, today** if from `SIGN-HEAT-01` B2b).
- [ ] **SIGN-PREG-01**: any of B1–B7 **urgent, get checked immediately**; B8 (`fit`) **emergency now**; vomiting urgent at any week (NHS [S150] over WHO [S151]); B9 after `SIGN-SCREEN-01` option 29 keeps **urgent, get checked immediately**; Part A option 3 (not pregnant or recently delivered) closes `SIGN-PREG-01` while keeping ticked headache in `SIGN-STROKE-01` / swelling in `SIGN-SWELL-01` [S150, S151].
- [ ] **SIGN-WOMEN-01**: options 5 and 6 with emergency follow-up (`heavy soaking pad / severe sharp tummy pain / shoulder pain / faint, dizzy, pale, unconscious`) **emergency now**, without **urgent, today** [S131, S183, S184]; option 1 postmenopausal bleeding **urgent, within 2 weeks** at every age (`55+` refer, `< 55` `1.5.14` consider; no automatic combined-field HRT downgrade) [S129, S132]; options 2, 3 (`between periods / after sex`) and 4 (`heavy periods`) **see a doctor soon** [S130, S131, S133].
- [ ] **SIGN-WOMEN-02**: B1 (`> 12 times/month`) **see a doctor soon** at any age; B2/B3 **see a doctor soon** at 50+, under 50 **keep watching** + advise returning if symptoms become more frequent or persistent (`1.5.4`) [S129]; **A3 (`loss of appetite`) opens `SIGN-WEIGHT-01`** (**urgent, within 2 weeks** [S110]).
- [ ] **SIGN-BREAST-01**: lump at 30+, armpit lump at 30+, skin changes at any age, one-nipple (or not sure) changes at 50+ → **urgent, within 2 weeks**; under those ages and **option 4 (breast size or shape change)** → **see a doctor soon** [S129, S134]; option 6 pain alone **keep watching**, or **see a doctor soon** with any family cancer (bank's own).
- [ ] **SIGN-MEN-01**: option 3 (`keeps happening`) **see a doctor soon** for a heart and blood-vessel risk check at any adult age; option 2 (`now and then`) **keep watching** [S135–S138].
- [ ] **SIGN-GENITAL-01**: option 8 (`painless testicle lump/swelling/change`), option 1 or 3 with follow-up (a) = Yes (`persistent/unhealed sore, ulcer or lump`), and option 4 in women 55+ with follow-up (b) = Yes (`first-time unexplained vaginal discharge`) → **urgent, within 2 weeks** [S110, S129]; options 1–6 otherwise **see a doctor soon** [S140]; **option 7 (`pain or burning when peeing`) opens `SIGN-URINE-01` AND keeps STI-testing advice** [S124, S140].
- [ ] **TREND-WEIGHT-01**: no emergency; weight down >5% opens `SIGN-WEIGHT-01` (every age); heart failure + quick gain **urgent, today**; Asian overweight/obese + risk factor **see a doctor soon**; **`BMI < 16.0` (extreme thinness)** cross-checks `SIGN-WEIGHT-01`/`SIGN-SWELL-01` (needs a doctor's check: **urgent, today** vs **see a doctor soon**) [S142]; `BMI 16.0–16.9` **see a doctor soon**; weight up 2.5+ kg keep watching [S106, S110, S142, S144, S146].
- [ ] **TREND-WAIST-01**: waist over half height with Asian overweight/obese BMI **see a doctor soon**; otherwise keep watching [S144, S145].
- [ ] **TREND-BP-01**: top **`180 or more, OR bottom 120 or more`** (either number alone) with C1–C11 **emergency now**; same without signs and still high after 5-min rest **urgent, today** (crisis rules `(a)`/`(b)` override `(e)` in pregnancy too); high `< 180/120` with frequent headaches, blurred vision, chest pain coming/going, dizziness or nausea (`b2`) **urgent, today** (or `SIGN-CHEST-01` **emergency now** [S186]); high on 2 different days (1 day `keep watching` [S147]) or treated BP above target (`< 135/85` `<80` / `< 145/85` `80+` home [S152]; `< 140/90` `<80` / `< 150/90` `80+` clinic [S152]; `< 130/80` CVD/diabetes/CKD) on 2 days **see a doctor soon**; **pregnant `140/90+` urgent, get checked immediately** + opens `SIGN-PREG-01` Part B (`C1–C11` also opens `SIGN-PREG-01`), `135/85–139/89` home **see a doctor soon**; **low BP (`< 90/60`)** / standing dizziness (Part D) **see a doctor soon** if symptomatic, else keep watching (rise slowly; drink water unless fluid-limited, e.g. heart failure [S011]) [S185]; no reading in 12 months keep watching [S147–S152, S185–S187].
- [ ] **TREND-SUGAR-01**: above target with high-sugar danger signs C1–C5 **emergency now** [S128]; above target 2 check-ins in a row (C6) **see a doctor soon** (needs a doctor's check whether a single very high reading triggers immediately [S128]); below `70 mg/dL` (`4 mmol/L`) opens `SIGN-SUGAR-02` [S127, S157]; below `54 mg/dL` **see a doctor soon** + **family emergency tip card (not responding/unconscious → emergency now; no food/drink, recovery position)** [S127]; Part A 2–4 keep watching [S158].
- [ ] **TREND-SUGAR-02**: HbA1c **`> 7.0%`** (even first reading) or higher than last result while above goal **see a doctor soon** [S188, S189]; `6.6%–7.0%` or rising while `≤ 7.0%`, and no test/don't know **keep watching** [S128, S158, S188, S189].

### D. Choices the bank made without a direct source

- [ ] **ACT-SLEEP-01**: the adult sleep range used in pregnancy (OQ08).
- [ ] **ACT-SLEEP-03**: the "past month" time window.
- [ ] **ACT-DRINK-01**: "follow your doctor's advice" for chronic kidney disease (OQ10).
- [ ] **ACT-DRINK-02**: 3-in-1 coffee counted as 100 mg caffeine; tea-shop tea and coffee mix counted as sweet drinks; large cola bottle sizing (OQ09).
- [ ] **ACT-FOOD-03, ACT-FOOD-04, ACT-FOOD-05, ACT-FOOD-06, ACT-FOOD-07**: the frequency bands; ACT-FOOD-05 never suggesting potassium salt substitutes for CKD/regular-medicine/unknown-medicine users (OQ12).
- [ ] **ACT-MOVE-01**: the activity bands; the pregnancy wording "if your health worker has not told you to avoid exercise" (OQ15); the exact **long-term condition list** (`heart failure, heart disease, stroke, high BP, diabetes, kidney disease, asthma/lung disease, joint problems, pregnancy complications`) triggering the S040/S041 talk-to-doctor-first caution (`ACT-MOVE-01`, `ACT-MOVE-02`).
- [ ] **ACT-MOVE-02**: no exercise list for people who need help walking (OQ16).
- [ ] **ACT-TOB-02**: the vaping day bands.
- [ ] **ACT-BETEL-01**: the pregnancy part, where the evidence conflicts (OQ18).
- [ ] **ACT-ALC-01, ACT-ALC-02**: the bank's own wording instead of AUDIT-C (OQ01); conditions that make any drinking unsafe (OQ20); 5+ of 13 g servings practical threshold note and "never not heavy" guard when large beer bottle/toddy/home-made liquor entered (OQ19).
- [ ] **ACT-MED-01**: the missed-dose bands; the pregnancy wording; the level for stopping non-TB medicines.
- [ ] **ACT-PAIN-01**: NSAID days counted with no cut-off (OQ23); general alcohol fallback when status unknown.
- [ ] **ACT-HEAT-01**: the hours-in-the-heat bands; general regular-medicines fallback.
- [ ] **ACT-HEAT-02**: how much of WHO's UV advice applies to Myanmar skin types (OQ25).
- [ ] **ACT-HYG-02**: option 4 (full dentures/no natural teeth) not scored (OQ25).
- [ ] **SIGN-MOUTH-01**: "I don't know" how long an ulcer has lasted treated as see a doctor or dentist soon.
- [ ] **SIGN-WOMEN-02**: no source opened for women whose ovaries were removed; they receive the same questions.
- [ ] **SIGN-BREAST-01**: "not sure" whether one or both nipples treated as one nipple.
- [ ] **SIGN-SUGAR-02**: everyone on diabetes tablets asked; no glucagon assumed in Myanmar homes (OQ35).
- [ ] **SIGN-FEVER-01**: being asked each day while the fever lasts and a few days after; "do not stop a medicine your doctor gave you" for people on blood thinners.
- [ ] **SIGN-PREG-01**: the weekly cadence from 20 weeks until a few weeks after birth.
- [ ] **TREND-WEIGHT-01**: the same BMI bands at every adult age; urgency of `BMI < 16.0` (OQ37); pregnancy wording; weekly weighing for heart failure.
- [ ] **TREND-WAIST-01**: **90 cm for Myanmar men**, an inference from Diabetes UK's South Asian figure [S145]; not asked in pregnancy; every 3 months (OQ37).
- [ ] **TREND-BP-01**: whether either top `< 90` or bottom `< 60` counts for low BP [S185] and `keep watching` if asymptomatic (respecting `[S011]` fluid-limit override); when stricter `< 130/80` treated goal applies [S147, S152]; WHO crisis list kept whole (incl. anxiety/buzzing in ears); pregnancy `135/85–139/89` home band; 12-month no-reading prompt; weekly/monthly cadence (OQ38).
- [ ] **TREND-SUGAR-01**: the same targets at every age, with "follow your doctor's target"; weekly 2-in-a-row vs immediate high-reading prompt (OQ39).
- [ ] **TREND-SUGAR-02**: `> 7.0%` warning threshold and older/frailer target relaxation [S188, S189]; 6-month cadence; higher-result while `≤ 7.0%` `keep watching` (OQ39).
- [ ] **GATE-PREG-01**: asked of every woman whose profile does not know, including after the menopause; the "not sure" and unknown-weeks wording (OQ07).
- [ ] **GATE-TOB-01**: "prefer not to answer" uses NICE's "ever smoked" lung rule, so a level is never lowered.
- [ ] **GATE-ALC-01**: general safe fallback wording used for "prefer not to answer" (`ACT-PAIN-01`, `SIGN-SUGAR-02`, etc.).
- [ ] **GATE-DIAB-01**: general without-diagnosis fallback for "not sure" / "prefer not to answer"; follow-up (b) mirroring `profileSchema.js`.
- [ ] **GATE-BETEL-01, GATE-MED-01**: general safe wording used for "prefer not to answer", "I don't know", "No", and `GATE-MED-01` empty-medicine-list fallback.
- [ ] **GATE-BPDEV-01**: the monthly cadence for people without a machine at home.
- [ ] **SIGN-CHEST-01**: whether to show the NHS's 300 mg aspirin advice (OQ05).
