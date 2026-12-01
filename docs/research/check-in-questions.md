# OrganTRACK check-in questions: researched question bank

Status: draft, being written. Not yet independently checked.

This document replaces the 62 old "daily" questions (IDs 174–235 in `organ-track-be/database/seeders/data/questions.json`) with a researched bank of **check-in questions** for adults (18+) in Myanmar. It follows the design in `docs/superpowers/specs/2026-12-01-check-in-questions-design.md`.

- Every question, option, threshold, organ link and warning sign cites a source ID (`S001`, `S002`, …) from `docs/research/check-in-questions-sources.md`. Anything that could not be sourced is left out or listed under "Open questions".
- Every entry carries a confidence mark: `strong source`, `reasonable`, or `needs a doctor's check`.
- Burmese is Unicode and must be checked by a native speaker. Each entry carries that mark once, after its Burmese wording; the mark covers the Burmese option labels in the entry's option table too.
- The bank is a pool. How often and in what order questions are asked is decided later; each entry only gives its time window and a suggested cadence.
- No clinician has reviewed this document. A doctor should read it before the app goes public (see "Doctor sign-off checklist").

How to read an entry:
- **Organ links** name the organ, the direction (helps / harms), the strength of the evidence (strong / moderate / weak) and the sources. Sources usually name a disease, not an organ; the entry then gives the disease in brackets and places it under the organ it affects (high blood pressure → Blood Vessels; heart disease, heart failure → Heart; stroke → Brain and Blood Vessels; type 2 diabetes → Pancreas; depression → Brain; bowel cancer, constipation → Intestine; stomach cancer → Stomach; gallstones → Gall Bladder; fatty liver → Liver; kidney disease, kidney stones → Kidney; osteoporosis → Bone; pregnancy outcomes → Uterus). This placement is the bank's own and is on the doctor sign-off checklist.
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
