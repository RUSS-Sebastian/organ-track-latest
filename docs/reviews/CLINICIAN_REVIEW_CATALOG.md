# Clinician & Native-Burmese Question & Rule Catalog

Auto-generated from `check_in_bank.json`, `check_in_overlay.json`, `check_in_links.json`, and `config/check_in.php` for side-by-side medical and Burmese linguistic review alongside [CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md](CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md).

## 1. Urgency Banner Levels (`config/check_in.php`)

| Level | English Banner Text | Burmese Banner Text |
|---|---|---|
| `emergency_now` | Call 192 or your local charity ambulance, or go to the nearest hospital emergency room now. Do not drive yourself. | ၁၉၂ သို့မဟုတ် နီးစပ်ရာ ပရဟိတ လူနာတင်ယာဉ် ခေါ်ပါ၊ ဒါမှမဟုတ် အနီးဆုံး ဆေးရုံ အရေးပေါ်ဌာနသို့ ချက်ချင်း သွားပါ။ ကိုယ်တိုင် ကား/ဆိုင်ကယ် မမောင်းပါနဲ့။ |
| `urgent_today` | See a doctor, or go to a clinic or hospital, today. | ဒီနေ့ပဲ ဆရာဝန်နဲ့ ပြပါ၊ ဒါမှမဟုတ် ဆေးခန်း သို့မဟုတ် ဆေးရုံကို ဒီနေ့ သွားပါ။ |
| `within_2_days` | See a doctor within 2 days, so they can arrange urgent tests. | ၂ ရက်အတွင်း ဆရာဝန်နဲ့ ပြပါ၊ စစ်ဆေးမှုတွေ အမြန် စီစဉ်နိုင်ဖို့ပါ။ |
| `within_2_weeks` | See a doctor within 2 weeks, so they can arrange tests. | ၂ ပတ်အတွင်း ဆရာဝန်နဲ့ ပြပါ၊ စစ်ဆေးမှုတွေ စီစဉ်နိုင်ဖို့ပါ။ |
| `see_soon` | Book a visit with a doctor or health worker soon. | မကြာခင် ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းနဲ့ ပြဖို့ ရက်ချိန်းယူပါ။ |
| `watch` | Keep watching. We will ask again at your next check-in. | ဆက်ကြည့်ပါ။ နောက်ထပ် စစ်ဆေးတဲ့အခါ ထပ်မေးပါမယ်။ |

## 2. Check-In Question Cards (`check_in_bank.json` + `check_in_overlay.json`)

### `ACT-SLEEP-01` (Active · common · cadence/slot: 1)
- **EN:** How many hours did you sleep in your last main sleep (night or day)?
- **MM:** နောက်ဆုံး အဓိက အိပ်စက်ချိန် (ည သို့မဟုတ် နေ့) တွင် ဘယ်နှနာရီ အိပ်ခဲ့ပါသလဲ။

### `ACT-SLEEP-02` (Active · common · cadence/slot: 7)
- **EN:** Last night, did any of these happen? Tick all that apply.
- **MM:** မနေ့ညက အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | None of these. I slept well | ဒါတွေ တစ်ခုမှ မဖြစ်ပါ။ ကောင်းကောင်း အိပ်ပျော်ခဲ့ပါတယ် | `—` | no sign of poor sleep |
| 2 | It was hard to fall asleep | အိပ်ပျော်ဖို့ ခက်ခဲ့ပါတယ် | `—` | insomnia sign [S006] |
| 3 | I woke up several times in the night | ညဘက်မှာ အကြိမ်ကြိမ် နိုးခဲ့ပါတယ် | `—` | insomnia sign [S006] |
| 4 | I woke up too early and could not sleep again | စောစော နိုးသွားပြီး ပြန်အိပ်လို့ မရတော့ပါ | `—` | insomnia sign [S006] |
| 5 | I still felt tired after waking up | နိုးလာတော့လည်း ပင်ပန်းနေဆဲပါ | `—` | insomnia sign [S006] |
| 6 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `ACT-SLEEP-03` (Active · common · cadence/slot: 30)
- **EN:** In the past month, did you or someone else notice any of these while you were asleep? Tick all that apply.
- **MM:** လွန်ခဲ့တဲ့ တစ်လအတွင်း သင် အိပ်နေတုန်း အောက်ပါအရာတွေကို ကိုယ်တိုင်ဖြစ်ဖြစ်၊ တခြားသူဖြစ်ဖြစ် သတိထားမိခဲ့ပါသလား။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | None of these | ဒါတွေ တစ်ခုမှ မဖြစ်ပါ | `—` | no sign |
| 2 | Loud snoring | ကျယ်ကျယ် ဟောက်ပါတယ် | `watch` | sleep apnoea symptom; keep watching [S005] |
| 3 | My breathing stopped and started | အသက်ရှူတာ ခဏရပ်သွားပြီး ပြန်ရှူပါတယ် | `see_soon` | see a doctor soon [S005] |
| 4 | Gasping, snorting or choking noises | အသက်ရှူမဝသလို၊ အိပ်နေရင်း နှာခေါင်းက အသံပြင်းပြင်း ထွက်သလို၊ လည်ချောင်းဆို့သလို အသံတွေ ထွက်ပါတယ် | `see_soon` | see a doctor soon [S005] |
| 5 | I feel very tired in the daytime almost every day | နေ့ခင်းဘက်မှာ နေ့တိုင်းလိုလို အရမ်း ပင်ပန်းပါတယ် | `see_soon` | see a doctor soon ("always feel very tired during the day") [S005] |
| 6 | I sleep alone, so nobody could tell me | တစ်ယောက်တည်း အိပ်လို့ ပြောပြမယ့်သူ မရှိပါ | `—` | night signs unknown; can be ticked together with 5 |
| 7 | I don't know | မသိပါ | `—` | no information |

### `ACT-SLEEP-04` (Active · female · cadence/slot: 7)
- **EN:** Last night, which way were you lying when you fell asleep?
- **MM:** မနေ့ညက အိပ်ပျော်သွားချိန်မှာ ဘယ်လို လှဲအိပ်နေခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | On my side (left or right) | ဘေးတစ်စောင်း (ဘယ်ဘက် ဒါမှမဟုတ် ညာဘက်) | `—` | safest position [S007] |
| 2 | On my back | ပက်လက် | `—` | raises stillbirth risk after 28 weeks [S007]; gentle tip to fall asleep on the side |
| 3 | I don't remember | မမှတ်မိပါ | `—` | no information; show the side-sleeping tip |

### `ACT-DRINK-01` (Active · common · cadence/slot: 1)
- **EN:** Today, how many glasses of plain water did you drink? Count drinking water and boiled water. Other drinks are asked next.
- **MM:** ဒီနေ့ ရေ ဘယ်နှခွက် သောက်ခဲ့ပါသလဲ။ သောက်ရေနဲ့ ကျိုချက်ထားတဲ့ရေကိုသာ ရေတွက်ပါ။ တခြား သောက်စရာတွေကို နောက်မေးခွန်းမှာ မေးပါမယ်။

### `ACT-DRINK-02` (Active · common · cadence/slot: 1)
- **EN:** Today, how many cups, glasses or cans of each of these did you drink? Leave a row at 0 if you had none.
- **MM:** ဒီနေ့ အောက်ပါ သောက်စရာ တစ်မျိုးချင်းစီကို ဘယ်နှခွက် (ဒါမှမဟုတ် ဘယ်နှဘူး) သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Milk tea with sugar or condensed milk (tea shop or home) | နို့ဆီ ဒါမှမဟုတ် သကြား ပါတဲ့ လက်ဖက်ရည် (လက်ဖက်ရည်ဆိုင် ဒါမှမဟုတ် အိမ်) | `—` | sweet drink [S014]; caffeine about 75 mg a cup (tea) [S018] |
| 2 | 3-in-1 coffee mix, or coffee with sugar or condensed milk | ကော်ဖီမစ် (သရီးအင်ဝမ်း) ဒါမှမဟုတ် သကြား၊ နို့ဆီ ပါတဲ့ ကော်ဖီ | `—` | sweet drink [S014]; caffeine counted as a cup of instant coffee, 100 mg [S018], an upper estimate: no source gives the caffeine in 3-in-1 mix (needs a doctor's check) |
| 3 | Plain tea or green tea with no sugar (tea-shop green tea) | သကြား မပါတဲ့ ရေနွေးကြမ်း ဒါမှမဟုတ် လက်ဖက်ရည်ကြမ်း | `—` | not sweet (counts in 6–8 fluid guide [S009]); caffeine about 75 mg a cup (black or green tea) [S018] |
| 4 | Coffee with no sugar | သကြား မပါတဲ့ ကော်ဖီ | `—` | not sweet (counts in 6–8 fluid guide [S009]); caffeine about 100 mg a cup (instant), shop coffee can have more [S018] |
| 5 | Cola or other fizzy soft drink with sugar (1 can or 330 ml bottle) | သကြား ပါတဲ့ ကိုလာ ဒါမှမဟုတ် တခြား ဆိုဒါ အချိုရည် (တစ်ဘူး ဒါမှမဟုတ် ၃၃၀ မီလီလီတာ တစ်ပုလင်း) | `—` | sweet drink [S014]; caffeine about 40 mg per can-sized cola serving (estimate) [S018]; non-cola sodas may have less or none |
| 6 | Energy drink (1 can or bottle) | အားဖြည့် အချိုရည် (တစ်ဘူး ဒါမှမဟုတ် တစ်ပုလင်း) | `—` | sweet drink [S014]; caffeine about 80 mg a 250 ml can [S018] (US products 54–328 mg per 16 ounces [S017]) |
| 7 | Fruit juice or smoothie (1 glass) | သစ်သီးဖျော်ရည် (တစ်ခွက်) | `—` | free sugars [S013]; best kept to one small glass (150 ml) a day [S009, S025] |
| 8 | Other sweet drinks: sugarcane juice, sweet milk, falooda, sweet iced drinks | တခြား အချိုရည်များ — ကြံရည်၊ နို့ချို၊ ဖာလူဒါ၊ ရေခဲနဲ့ အချိုရည် | `—` | sweet drink [S014, S015]; sugarcane juice is placed here by the bank (no source names it) |

### `ACT-CAF-01` (Active · common · cadence/slot: 7)
- **EN:** Yesterday, did you drink tea, coffee, cola or an energy drink in the 6 hours before you went to bed?
- **MM:** မနေ့က အိပ်ရာ မဝင်ခင် ၆ နာရီအတွင်းမှာ လက်ဖက်ရည်၊ ရေနွေးကြမ်း၊ ကော်ဖီ၊ ကိုလာ ဒါမှမဟုတ် အားဖြည့်အချိုရည် သောက်ခဲ့ပါသလား။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | No | မသောက်ခဲ့ပါ | `—` | follows the sleep habit [S006] |
| 2 | Yes | သောက်ခဲ့ပါတယ် | `—` | against the sleep habit [S006]; gentle tip if sleep problems are reported |
| 3 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `ACT-FOOD-01` (Active · common · cadence/slot: 1)
- **EN:** Today, how many portions of fruit and how many portions of vegetables did you eat? One portion is, for example, 1 banana or orange, 1 slice of papaya, a 5 cm slice of melon, 3 heaped big spoons of cooked vegetables, or 1 tomato.
- **MM:** ဒီနေ့ သစ်သီး ဘယ်နှပုံ၊ ဟင်းသီးဟင်းရွက် ဘယ်နှပုံ စားခဲ့ပါသလဲ။ တစ်ပုံဆိုတာ ဥပမာ — ငှက်ပျောသီး ဒါမှမဟုတ် လိမ္မော်သီး တစ်လုံး၊ သင်္ဘောသီး တစ်ချပ်၊ ဖရဲသီး ဒါမှမဟုတ် သခွားမွှေး ၅ စင်တီမီတာ တစ်စိတ်၊ ချက်ထားတဲ့ ဟင်းသီးဟင်းရွက် ဇွန်းကြီးနဲ့ ပုံပုံ ၃ ဇွန်း၊ ခရမ်းချဉ်သီး တစ်လုံး။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Fruit portions | သစ်သီး ပုံအရေအတွက် | `—` | fruit portions eaten today |
| 2 | Vegetable portions | ဟင်းသီးဟင်းရွက် ပုံအရေအတွက် | `—` | vegetable portions eaten today |

### `ACT-FOOD-02` (Active · common · cadence/slot: 7)
- **EN:** Today, how much cooked rice did you eat in total, counting all meals? Count 1 cup as one medium Myanmar rice bowl (about one heaped serving spoon).
- **MM:** ဒီနေ့ ထမင်းနပ် အားလုံးပေါင်း ချက်ပြီးသား ထမင်း ဘယ်လောက် စားခဲ့ပါသလဲ။ တစ်ခွက်ကို အလယ်အလတ် ထမင်းပန်းကန်လုံး ၁ လုံး (ခပ်ဇွန်း ၁ ဇွန်းခန့်) ဖြင့် တွက်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Less than 1 cup | တစ်ခွက် မပြည့်ပါ | `—` | under 150 g; the study's lowest band [S028] |
| 2 | 1 to less than 2 cups | တစ်ခွက်ကနေ နှစ်ခွက်အောက် | `—` | 150 to under 300 g [S028] |
| 3 | 2 to less than 3 cups | နှစ်ခွက်ကနေ သုံးခွက်အောက် | `—` | 300 to under 450 g [S028] |
| 4 | 3 cups or more | သုံးခွက် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | 450 g or more: higher type 2 diabetes risk for white rice [S028] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-FOOD-03` (Active · common · cadence/slot: 1)
- **EN:** Today, how many times did you eat fried food? For example: fritters, samosas, fried snacks, fried rice, fried noodles, or fried meat or fish.
- **MM:** ဒီနေ့ ဆီနဲ့ကြော်ထားတဲ့ အစားအစာ ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ ဥပမာ — အကြော်၊ စမူဆာ၊ ကြော်ထားတဲ့ မုန့်၊ ထမင်းကြော်၊ ခေါက်ဆွဲကြော်၊ ကြော်ထားတဲ့ အသား ဒါမှမဟုတ် ငါး။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | None today | ဒီနေ့ မစားခဲ့ပါ | `—` | lowest intake |
| 2 | 1 time | တစ်ကြိမ် | `—` | some fried food |
| 3 | 2 times | နှစ်ကြိမ် | `—` | more fried food [S029] |
| 4 | 3 times or more | သုံးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | most fried food [S029] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-FOOD-04` (Active · common · cadence/slot: 7)
- **EN:** Today, how many times did you eat sweet food? For example: cake, sweet snacks, biscuits, sweets, jaggery (palm sugar) or sweet desserts. Sweet drinks were asked before; do not count them here.
- **MM:** ဒီနေ့ အချိုစာ ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ ဥပမာ — ကိတ်မုန့်၊ မုန့်ချို၊ ဘီစကွတ်၊ သကြားလုံး၊ ထန်းလျက် ဒါမှမဟုတ် အချိုပွဲ။ အချိုရည်တွေကို အရင်က မေးပြီးပါပြီ၊ ဒီမှာ ထပ်မရေတွက်ပါနဲ့။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | None today | ဒီနေ့ မစားခဲ့ပါ | `—` | no sweet food |
| 2 | 1 time | တစ်ကြိမ် | `—` | some free sugar [S013] |
| 3 | 2 times | နှစ်ကြိမ် | `—` | more free sugar [S013] |
| 4 | 3 times or more | သုံးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | most free sugar [S013] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-FOOD-05` (Active · common · cadence/slot: 1)
- **EN:** Today, at how many meals did you add something salty to your food while eating? For example: fish paste dip (ngapi), fish sauce, salt, soy sauce, seasoning powder or MSG.
- **MM:** ဒီနေ့ ထမင်းစားနေရင်း အစားအစာထဲကို ငံတဲ့အရာ ဘယ်နှနပ် ထပ်ထည့်စားခဲ့ပါသလဲ။ ဥပမာ — ငပိရည်၊ ငံပြာရည်၊ ဆား၊ ပဲငံပြာရည်၊ ဟင်းခတ်မှုန့် ဒါမှမဟုတ် အချိုမှုန့်။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | At no meal | ဘယ်ထမင်းနပ်မှာမှ မထည့်ခဲ့ပါ | `—` | no added salt at the table |
| 2 | At 1 meal | တစ်နပ် | `—` | some added salt [S020] |
| 3 | At 2 meals | နှစ်နပ် | `—` | more added salt [S020] |
| 4 | At 3 meals or more | သုံးနပ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | added salt at every meal [S020, S034] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-FOOD-06` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, how many times did you eat instant noodles (from a packet or cup)?
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အထုပ် ဒါမှမဟုတ် ခွက်နဲ့ ရောင်းတဲ့ အသင့်စား ခေါက်ဆွဲ ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not at all | တစ်ခါမှ မစားခဲ့ပါ | `—` | none |
| 2 | 1 time | တစ်ကြိမ် | `—` | one pack can exceed a day's salt limit [S033, S020] |
| 3 | 2–3 times | နှစ်ကြိမ်ကနေ သုံးကြိမ် | `—` | 2 or more a week: the level linked to metabolic syndrome in women [S032] |
| 4 | 4 times or more | လေးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | frequent |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-FOOD-07` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, how many times did you eat processed meat? For example: sausages, ham, luncheon meat, or meat that is salted, dried or smoked.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ပြုပြင်ထားတဲ့ အသား ဘယ်နှကြိမ် စားခဲ့ပါသလဲ။ ဥပမာ — အူချောင်း (ဆော့ဆေ့ချ်)၊ ဝက်ပေါင်ခြောက် (ဟမ်)၊ ဘူးသား၊ ဆားနယ်ထားတဲ့၊ အခြောက်လှန်းထားတဲ့ ဒါမှမဟုတ် မီးခိုးတိုက်ထားတဲ့ အသား။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not at all | တစ်ခါမှ မစားခဲ့ပါ | `—` | no exposure |
| 2 | 1 time | တစ်ကြိမ် | `—` | some exposure [S036] |
| 3 | 2–3 times | နှစ်ကြိမ်ကနေ သုံးကြိမ် | `—` | more exposure [S036] |
| 4 | 4 times or more | လေးကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | frequent exposure [S036] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-MOVE-01` (Active · common · cadence/slot: 1)
- **EN:** Today, for how long in total were you physically active? Count moderate activity that makes you breathe faster (work, farm work, brisk walking, cycling, sport — you can talk, not sing), or light movement around your home if walking is hard for you.
- **MM:** ဒီနေ့ စုစုပေါင်း ကိုယ်လက်လှုပ်ရှားမှု ဘယ်လောက် ကြာခဲ့ပါသလဲ။ အသက်ရှူမြန်လာစေသော လှုပ်ရှားမှုများ (အလုပ်၊ လယ်ယာအလုပ်၊ ခပ်သွက်သွက် လမ်းလျှောက်ခြင်း၊ စက်ဘီးစီးခြင်း — စကားပြောနိုင်သော်လည်း သီချင်းမဆိုနိုင်သည့်အဆင့်) သို့မဟုတ် လမ်းလျှောက်ရခက်သူများအတွက် အိမ်တွင်း ပေါ့ပါးသော လှုပ်ရှားမှုများကို ထည့်တွက်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | 1 hour or more | တစ်နာရီ ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | about 60–75 minutes a day of moderate activity seemed to remove the extra risk linked with long sitting [S042]; well on the way to the weekly range [S038] |
| 2 | 30 minutes to under 1 hour | မိနစ် ၃၀ ကနေ တစ်နာရီအောက် | `—` | 30 minutes on 5 days reaches 150 minutes a week [S038, S040] |
| 3 | 10 minutes to under 30 minutes | မိနစ် ၁၀ ကနေ မိနစ် ၃၀ အောက် | `—` | counts towards the weekly total; any amount helps [S038] |
| 4 | Less than 10 minutes | မိနစ် ၁၀ မပြည့်ပါ | `—` | still counts; activity of any length helps [S038] |
| 5 | None | လုံးဝ မလှုပ်ရှားခဲ့ပါ | `—` | no activity today; gentle tip that any amount helps [S038] |
| 6 | I don't know | မသိပါ | `—` | no information |

### `ACT-MOVE-02` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, on how many days did you do something that made your muscles work hard? For example: carrying heavy bags or loads, digging or shovelling, or lifting and carrying children. (Age 65 and over: "In the past 7 days, on how many days did you do activities that made your muscles work hard or trained your balance?")
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ကြွက်သားတွေ အားစိုက်ရတဲ့ အလုပ်ကို ဘယ်နှရက် လုပ်ခဲ့ပါသလဲ။ ဥပမာ — လေးတဲ့ အိတ် ဒါမှမဟုတ် ဝန်ထုပ် သယ်တာ၊ မြေတူးတာ ဒါမှမဟုတ် ဂေါ်ပြားနဲ့ ကော်တာ၊ ကလေးကို ချီပြီး သယ်တာ။ (အသက် ၆၅ နှစ်နဲ့ အထက်: လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ကြွက်သား အားစိုက်ရတဲ့ ဒါမှမဟုတ် ဟန်ချက်ညီအောင် လေ့ကျင့်တဲ့ လှုပ်ရှားမှုကို ဘယ်နှရက် လုပ်ခဲ့ပါသလဲ။)

### `ACT-SIT-01` (Active · common · cadence/slot: 7)
- **EN:** Today, about how many hours in total did you spend sitting or lying down while awake? Count sitting at work, at home, in a car, bus or train, reading, and watching TV or a phone. Do not count sleep.
- **MM:** ဒီနေ့ နိုးနေချိန်မှာ ထိုင်နေတာ ဒါမှမဟုတ် လှဲနေတာ စုစုပေါင်း ဘယ်နှနာရီလောက် ရှိခဲ့ပါသလဲ။ အလုပ်မှာ၊ အိမ်မှာ၊ ကား၊ ဘတ်စ်ကား ဒါမှမဟုတ် ရထားပေါ်မှာ ထိုင်တာ၊ စာဖတ်တာ၊ တီဗီ ဒါမှမဟုတ် ဖုန်းကြည့်တာ အားလုံး ထည့်တွက်ပါ။ အိပ်ချိန်ကို မထည့်ပါနဲ့။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Less than 4 hours | ၄ နာရီ မပြည့်ပါ | `—` | the lowest band in the meta-analysis [S042] |
| 2 | 4 hours to under 6 hours | ၄ နာရီကနေ ၆ နာရီအောက် | `—` | below the 6–8 hour level where the risk of death was seen to rise; type 2 diabetes risk rises a little with every extra hour [S043] |
| 3 | 6 hours to under 8 hours | ၆ နာရီကနေ ၈ နာရီအောက် | `—` | around the level where risk starts to rise [S043]; tip to break up sitting [S040] |
| 4 | 8 hours or more | ၈ နာရီ ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | above the 6–8 hour level [S043]; highest risk when also little activity [S042] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-TOB-01` (Active · common · cadence/slot: 1 · **Sensitive**)
- **EN:** In the last 24 hours, how many of each did you smoke? Leave a row at 0 if you smoked none.
- **MM:** လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း အောက်ပါ တစ်မျိုးချင်းစီကို ဘယ်နှလိပ် (ဒါမှမဟုတ် ဆေးတံ ဘယ်နှကြိမ်) သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Factory-made cigarettes | စက်လုပ် စီးကရက် | `—` | tobacco smoking [S049, S046] |
| 2 | Cheroots, light or strong (hand-rolled too) | ဆေးပေါ့လိပ် ဒါမှမဟုတ် ဆေးပြင်းလိပ် (လက်လိပ် အပါအဝင်) | `—` | tobacco smoking; as harmful as cigarettes for the blood vessels in one Myanmar study [S055, S049] |
| 3 | Cigars | စီးကား (ဆေးပြင်းလိပ်ကြီး) | `—` | tobacco smoking [S046, S049] |
| 4 | Pipe (times smoked) | ဆေးတံ (သောက်တဲ့ အကြိမ်) | `—` | tobacco smoking [S046, S049] |

### `ACT-TOB-02` (Active · common · cadence/slot: 30 · **Sensitive**)
- **EN:** This question is optional. In the past 7 days, on how many days did you use an e-cigarette or vape?
- **MM:** ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။ လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အီလက်ထရောနစ် ဆေးလိပ် (ဗေ့ပ်) ကို ဘယ်နှရက် သုံးခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မသုံးခဲ့ပါ | `—` | no exposure |
| 2 | 1–2 days | ၁ ရက်ကနေ ၂ ရက် | `—` | some vape use (usually with nicotine) [S050] |
| 3 | 3–6 days | ၃ ရက်ကနေ ၆ ရက် | `—` | frequent vape use (usually with nicotine) [S050] |
| 4 | Every day | နေ့တိုင်း | `—` | daily vape use (usually with nicotine) [S050] |
| 5 | Prefer not to answer | မဖြေလိုပါ | `—` | no information; no message shown |

### `ACT-TOB-03` (Active · common · cadence/slot: 7 · **Sensitive**)
- **EN:** In the past 7 days, on how many days did you breathe in smoke from other people's cigarettes or cheroots? For example at home, at work, in a tea shop, or in a car or bus.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း တခြားလူတွေ သောက်တဲ့ စီးကရက် ဒါမှမဟုတ် ဆေးပေါ့လိပ် အငွေ့ကို ဘယ်နှရက် ရှူမိခဲ့ပါသလဲ။ ဥပမာ — အိမ်မှာ၊ အလုပ်မှာ၊ လက်ဖက်ရည်ဆိုင်မှာ၊ ကား ဒါမှမဟုတ် ဘတ်စ်ကားပေါ်မှာ။

### `ACT-BETEL-01` (Active · common · cadence/slot: 7 · **Sensitive**)
- **EN:** In the last 24 hours, how many betel quids did you chew?
- **MM:** လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း ကွမ်းယာ ဘယ်နှယာ စားခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | None of them had tobacco | ဘယ်ကွမ်းယာမှာမှ ဆေးရွက်ကြီး (ဆေး) မထည့်ခဲ့ပါ | `—` | no tobacco, but betel quid and areca nut still cause mouth cancer [S048] |
| 2 | Some had tobacco | တချို့ ကွမ်းယာမှာ ဆေးရွက်ကြီး (ဆေး) ထည့်ခဲ့ပါတယ် | `—` | tobacco use [S049] plus betel risks [S048] |
| 3 | All had tobacco | ကွမ်းယာ အားလုံးမှာ ဆေးရွက်ကြီး (ဆေး) ထည့်ခဲ့ပါတယ် | `—` | tobacco use [S049] plus betel risks [S048] |
| 4 | I don't know | မသိပါ | `—` | no information |

### `ACT-ALC-01` (Active · common · cadence/slot: 7 · **Sensitive**)
- **EN:** In the past 7 days, on how many days did you drink any alcohol? Count beer, wine, whisky or other spirits, palm toddy and home-made liquor.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အရက်ပါတဲ့ သောက်စရာကို ဘယ်နှရက် သောက်ခဲ့ပါသလဲ။ ဘီယာ၊ ဝိုင်၊ ဝီစကီ ဒါမှမဟုတ် တခြား အရက်ပြင်း၊ ထန်းရည်နဲ့ အိမ်ချက်အရက် (တောအရက်) အားလုံး ထည့်တွက်ပါ။

### `ACT-ALC-02` (Active · common · cadence/slot: 7 · **Sensitive**)
- **EN:** Think of the day in the past 7 days when you drank the most. How many of each did you drink that day? Leave a row at 0 if you had none.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အများဆုံး သောက်ခဲ့တဲ့ နေ့ကို စဉ်းစားပါ။ အဲဒီနေ့က အောက်ပါ တစ်မျိုးချင်းစီကို ဘယ်လောက် သောက်ခဲ့ပါသလဲ။ မသောက်ခဲ့ရင် ၀ ထားခဲ့ပါ။
- **Trigger:** `{"code":"ACT-ALC-01","min_value":1}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Beer: can or small bottle (about 330 ml) | ဘီယာ — တစ်ဘူး ဒါမှမဟုတ် ပုလင်းသေး တစ်ပုလင်း (၃၃၀ မီလီလီတာခန့်) | `—` | about 13 g pure alcohol (1 WHO/S063 beer serving) [S063, S068] |
| 2 | Beer: large bottle | ဘီယာ — ပုလင်းကြီး တစ်ပုလင်း | `—` | at least 13 g alcohol; never classed "not heavy"; exact amount needs bottle size (open question) |
| 3 | Whisky, rum or other factory spirits: 1 small shot glass (about 40 ml) | ဝီစကီ၊ ရမ် ဒါမှမဟုတ် တခြား စက်ရုံထွက် အရက်ပြင်း — ခွက်ကလေး တစ်ခွက် (၄၀ မီလီလီတာခန့်) | `—` | about 13 g pure alcohol (1 S063 spirits serving) [S063, S068] |
| 4 | Wine: 1 glass (about 140 ml) | ဝိုင် — တစ်ခွက် (၁၄၀ မီလီလီတာခန့်) | `—` | about 13 g pure alcohol (1 S063 wine serving) [S063, S068] |
| 5 | Palm toddy (htan yay): 1 glass | ထန်းရည် — တစ်ခွက် | `—` | counted, not converted: strength not measured in the opened sources [S067] |
| 6 | Home-made liquor: 1 small glass | အိမ်ချက်အရက် (တောအရက်) — ခွက်ကလေး တစ်ခွက် | `—` | counted, not converted: strength unknown [S067] |

### `ACT-MED-01` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, did you take your regular medicines as your doctor or health worker told you? Count tablets, injections such as insulin, and inhalers.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ပုံမှန် သုံးရတဲ့ ဆေးတွေကို ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်း ပြောထားတဲ့အတိုင်း သုံးခဲ့ပါသလား။ ဆေးပြား၊ အင်ဆူလင်လို ထိုးဆေး၊ ရှူဆေး အားလုံး ထည့်တွက်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes, every day as I was told | ဟုတ်ကဲ့၊ ပြောထားတဲ့အတိုင်း နေ့တိုင်း သုံးခဲ့ပါတယ် | `—` | taken as directed [S074] |
| 2 | I missed 1 or 2 days | ၁ ရက် ဒါမှမဟုတ် ၂ ရက် လွတ်သွားခဲ့ပါတယ် | `—` | some doses missed [S074] |
| 3 | I missed 3 days or more | ၃ ရက် ဒါမှမဟုတ် အဲဒီထက် ပိုပြီး လွတ်သွားခဲ့ပါတယ် | `—` | many doses missed [S073, S074] |
| 4 | I have stopped one or more of them | ဆေးတစ်မျိုး ဒါမှမဟုတ် တစ်မျိုးထက် ပိုပြီး ရပ်လိုက်ပါပြီ | `—` | stopped; see follow-up (b) [S072] |
| 5 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `ACT-PAIN-01` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, on how many days did you take an ibuprofen-type painkiller? For example: ibuprofen, diclofenac, naproxen, mefenamic acid, or aspirin for pain or fever. Do not count paracetamol (asked next), and do not count a low-dose aspirin your doctor gave you for your heart.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အိုင်ဗျူပရိုဖင် အမျိုးအစား အကိုက်အခဲပျောက်ဆေးကို ဘယ်နှရက် သောက်ခဲ့ပါသလဲ။ ဥပမာ — အိုင်ဗျူပရိုဖင်၊ ဒိုင်ကလိုဖီနက်၊ နာပရိုဆင်၊ မက်ဖနမစ်အက်ဆစ်၊ ဒါမှမဟုတ် နာကျင်တာ၊ ဖျားတာအတွက် သောက်တဲ့ အက်စ်ပရင်။ ပါရာစီတမောကို မထည့်ပါနဲ့ (နောက်မေးခွန်းမှာ မေးပါမယ်)။ ဆရာဝန်က နှလုံးအတွက် ပေးထားတဲ့ ပမာဏနည်း အက်စ်ပရင်ကိုလည်း မထည့်ပါနဲ့။

### `ACT-PAIN-02` (Active · common · cadence/slot: 7)
- **EN:** Think of the day in the past 7 days when you took the most paracetamol. How many 500 mg paracetamol tablets did you take that day?
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ပါရာစီတမော အများဆုံး သောက်ခဲ့တဲ့ နေ့ကို စဉ်းစားပါ။ အဲဒီနေ့က ပါရာစီတမော ၅၀၀ မီလီဂရမ် ဆေးပြား စုစုပေါင်း ဘယ်နှပြား သောက်ခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | None in the past 7 days | ဒီ ၇ ရက်အတွင်း မသောက်ခဲ့ပါ | `—` | no paracetamol |
| 2 | 1 to 8 tablets | ၁ ပြားကနေ ၈ ပြားအထိ | `—` | within the 24-hour adult limit of 8 tablets only if at most 2 at a time and at least 4 hours apart; if more than 2 at once or under 4 hours apart, that is over the limit: urgent, today — get medical help today [S077] |
| 3 | More than 8 tablets | ၈ ပြားထက် ပိုပါတယ် | `urgent_today` | above the limit; liver-damage risk — **urgent, today**: get medical help today, even if you feel well [S077] |
| 4 | I took another strength, or I don't know the strength | တခြား ပမာဏရှိတဲ့ ဆေးပြား သောက်ခဲ့တာ ဒါမှမဟုတ် ပမာဏ မသိပါ | `—` | check the packet or ask a pharmacist (for 1 g / 1000 mg tablets, the limit is 1 at a time and no more than 4 in 24 hours [S077]) |
| 5 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `ACT-PAIN-02B` (Active · common · cadence/slot: 7)
- **EN:** That day, did you take more than 2 tablets at once, take doses less than 4 hours apart, or also take another cold/flu medicine containing paracetamol?
- **MM:** အဲဒီနေ့က တစ်ကြိမ်တည်း ၂ ပြားထက် ပိုသောက်တာ၊ ၄ နာရီမပြည့်ဘဲ ထပ်သောက်တာ ဒါမှမဟုတ် ပါရာစီတမော ပါတဲ့ အအေးမိ၊ တုပ်ကွေး ဆေး ထပ်သောက်တာ ရှိခဲ့ပါသလား။
- **Trigger:** `{"code":"ACT-PAIN-02","options":[2,3,4]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | No — at most 2 tablets at a time, 4+ hours apart, and no other paracetamol | မရှိပါ — တစ်ကြိမ် ၂ ပြားအထိသာ၊ ၄ နာရီခြားပြီး တခြား ပါရာစီတမော မပါပါ | `—` | within single-dose and spacing limits |
| 2 | Yes — took more than 2 tablets at once, or took doses less than 4 hours apart | ဟုတ်ကဲ့ — တစ်ကြိမ် ၂ ပြားထက် ပိုသောက်ခဲ့တာ သို့မဟုတ် ၄ နာရီအောက် ခြားပြီး သောက်ခဲ့ပါတယ် | `urgent_today` | over dose or interval limit: urgent_today [S077] |
| 3 | Yes — also took another cold, flu or pain medicine that may contain paracetamol | ဟုတ်ကဲ့ — ပါရာစီတမော ပါနိုင်တဲ့ တခြား အအေးမိ၊ တုပ်ကွေး သို့မဟုတ် အကိုက်အခဲပျောက်ဆေး သောက်ခဲ့ပါတယ် | `—` | possible double paracetamol exposure [S077] |
| 4 | I don't know | မသိပါ | `—` | no information |

### `ACT-HYG-01` (Active · common · cadence/slot: 7)
- **EN:** Today, did you wash your hands with soap and water before eating and after using the toilet?
- **MM:** ဒီနေ့ ထမင်းမစားခင်နဲ့ အိမ်သာသုံးပြီးတိုင်း ဆပ်ပြာနဲ့ ရေနဲ့ လက်ဆေးခဲ့ပါသလား။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes, with soap every time | ဟုတ်ကဲ့၊ အကြိမ်တိုင်း ဆပ်ပြာနဲ့ ဆေးခဲ့ပါတယ် | `—` | the advised habit [S079] |
| 2 | I used hand gel because there was no soap and water | ဆပ်ပြာနဲ့ ရေ မရှိလို့ လက်သန့်စင်ဆေး (အရက်ပျံပါတဲ့ ဂျယ်) သုံးခဲ့ပါတယ် | `—` | acceptable when soap and water are not available; the gel needs at least 60% alcohol [S079] |
| 3 | With soap some of the times | တချို့ အကြိမ်တွေမှာပဲ ဆပ်ပြာနဲ့ ဆေးခဲ့ပါတယ် | `—` | some key times missed [S079] |
| 4 | With water only, no soap | ဆပ်ပြာ မပါဘဲ ရေနဲ့ပဲ ဆေးခဲ့ပါတယ် | `—` | the advised steps include soap [S079] |
| 5 | I did not wash my hands at those times | အဲဒီအချိန်တွေမှာ လက် မဆေးခဲ့ပါ | `—` | key times missed [S079] |
| 6 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `ACT-HYG-02` (Active · common · cadence/slot: 7)
- **EN:** Yesterday, how many times did you brush your teeth with toothpaste?
- **MM:** မနေ့က သွားတိုက်ဆေးနဲ့ သွား ဘယ်နှကြိမ် တိုက်ခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | 2 times or more | ၂ ကြိမ် ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | twice a day, as WHO advises [S081] |
| 2 | 1 time | ၁ ကြိမ် | `—` | less than advised [S081] |
| 3 | Not at all | လုံးဝ မတိုက်ခဲ့ပါ | `—` | poor oral hygiene is a main risk factor for gum disease [S081] |
| 4 | I have no natural teeth (full dentures or no teeth) | ကိုယ်ပိုင်သွား မရှိတော့ပါ (သွားတုအပြည့် တပ်ထားတာ ဒါမှမဟုတ် သွားမရှိတာ) | `—` | not scored; no source on denture care was opened |
| 5 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `ACT-HEAT-01` (Active · common · cadence/slot: 7)
- **EN:** Today, about how long were you out in the hot sun, or working or exercising in a hot place?
- **MM:** ဒီနေ့ ပူပြင်းတဲ့ နေပူထဲမှာ ဒါမှမဟုတ် ပူတဲ့နေရာမှာ အလုပ်လုပ်တာ၊ လေ့ကျင့်ခန်းလုပ်တာ စုစုပေါင်း ဘယ်လောက်ကြာ ရှိခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မရှိခဲ့ပါ | `—` | no time in the heat |
| 2 | Less than 1 hour | ၁ နာရီ မပြည့်ပါ | `—` | short time in the heat |
| 3 | 1 hour to under 3 hours | ၁ နာရီကနေ ၃ နာရီအောက် | `—` | longer time in the heat; working outside in the heat raises the risk [S085] |
| 4 | 3 hours or more | ၃ နာရီ ဒါမှမဟုတ် အဲဒီထက် ပိုပါတယ် | `—` | long time in the heat [S085] |
| 5 | I don't know | မသိပါ | `—` | no information |

### `ACT-HEAT-02` (Active · common · cadence/slot: 7)
- **EN:** Today, when you were out in the sun, what did you do to protect yourself from it? Tick all that apply.
- **MM:** ဒီနေ့ နေပူထဲ ထွက်ခဲ့တဲ့အခါ နေရောင်က ကာကွယ်ဖို့ ဘာတွေ လုပ်ခဲ့ပါသလဲ။ လုပ်ခဲ့တာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"ACT-HEAT-01","options":[2,3,4]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Stayed in the shade as much as I could | တတ်နိုင်သမျှ အရိပ်ထဲမှာ နေခဲ့ပါတယ် | `—` | protection [S086] |
| 2 | Kept out of the midday sun | နေ့လယ် နေပူချိန်မှာ နေပူထဲ မထွက်ခဲ့ပါ | `—` | protection [S086] |
| 3 | Wore a wide-brimmed hat or used an umbrella | အနားကျယ် ဦးထုပ် ဆောင်းခဲ့တာ ဒါမှမဟုတ် ထီး ဆောင်းခဲ့ပါတယ် | `—` | protection: WHO names the hat [S086]; the umbrella is counted by the bank as shade you carry |
| 4 | Wore clothes that covered my arms and legs | လက်နဲ့ ခြေထောက်ကို ဖုံးတဲ့ အဝတ် ဝတ်ခဲ့ပါတယ် | `—` | protection [S086] |
| 5 | Put sunscreen on skin not covered by clothes | အဝတ်နဲ့ မဖုံးထားတဲ့ အသားအရေမှာ နေလောင်ကာ ခရင်မ် လိမ်းခဲ့ပါတယ် | `—` | protection [S086] |
| 6 | Put on thanaka | သနပ်ခါး လိမ်းခဲ့ပါတယ် | `—` | not scored: no opened source says how well thanaka protects from the sun (open question); can be ticked with others |
| 7 | None of these | ဒါတွေ တစ်ခုမှ မလုပ်ခဲ့ပါ | `—` | no protection [S086] |
| 8 | I don't remember | မမှတ်မိပါ | `—` | no information |

### `MOOD-PHQ-01` (Active · common · cadence/slot: 14 · **Sensitive**)
- **EN:** Over the last 2 weeks, how often have you been bothered by any of the following problems? 1. Little interest or pleasure in doing things. 2. Feeling down, depressed, or hopeless.
- **MM:** လွန်ခဲ့တဲ့ ၂ ပတ်အတွင်း အောက်ပါ ပြဿနာတွေထဲက တစ်ခုခုကြောင့် ဘယ်လောက် မကြာခဏ စိတ်အနှောင့်အယှက် ဖြစ်ခဲ့ပါသလဲ။ ၁။ ဘာလုပ်လုပ် စိတ်မဝင်စားတာ ဒါမှမဟုတ် ဘာလုပ်ရလည်း မပျော်တာ။ ၂။ စိတ်ဓာတ်ကျတာ၊ စိတ်ညစ်တာ ဒါမှမဟုတ် မျှော်လင့်ချက် မရှိသလို ခံစားရတာ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မဖြစ်ပါ | `—` | 0 [S087] |
| 2 | Several days | ရက်အနည်းငယ် | `—` | 1 [S087] |
| 3 | More than half the days | ရက်ဝက်ကျော် | `—` | 2 [S087] |
| 4 | Nearly every day | နေ့တိုင်းလိုလို | `—` | 3 [S087] |

### `MOOD-GAD-01` (Active · common · cadence/slot: 14 · **Sensitive**)
- **EN:** Over the last 2 weeks, how often have you been bothered by the following problems? 1. Feeling nervous, anxious or on edge. 2. Not being able to stop or control worrying.
- **MM:** လွန်ခဲ့တဲ့ ၂ ပတ်အတွင်း အောက်ပါ ပြဿနာတွေကြောင့် ဘယ်လောက် မကြာခဏ စိတ်အနှောင့်အယှက် ဖြစ်ခဲ့ပါသလဲ။ ၁။ စိတ်ပူပြီး ရင်တုန်တာ၊ စိုးရိမ်ပူပန်တာ ဒါမှမဟုတ် စိတ်မတည်မငြိမ် ဖြစ်တာ။ ၂။ စိုးရိမ်ပူပန်တာကို ရပ်လို့ မရတာ ဒါမှမဟုတ် ထိန်းလို့ မရတာ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not at all | လုံးဝ မဖြစ်ပါ | `—` | 0 [S087] |
| 2 | Several days | ရက်အနည်းငယ် | `—` | 1 [S087] |
| 3 | More than half the days | ရက်ဝက်ကျော် | `—` | 2 [S087] |
| 4 | Nearly every day | နေ့တိုင်းလိုလို | `—` | 3 [S087] |

### `SIGN-SCREEN-01` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, or right now, did you notice any of these? Tick all that apply.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ဒါမှမဟုတ် အခုလောလောဆယ်မှာ အောက်ပါ လက္ခဏာတွေထဲက တစ်ခုခုကို သတိထားမိပါသလား။ ဖြစ်တာ အားလုံးကို ရွေးပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Suddenly: one side of the face drooping, an arm or leg weak or numb, or speech slurred or confused | ရုတ်တရက် — မျက်နှာ တစ်ခြမ်း ရွဲ့ကျသွားတာ၊ လက် ဒါမှမဟုတ် ခြေထောက် တစ်ဖက် အားမရှိတာ ထုံတာ၊ ဒါမှမဟုတ် စကား ဝါးတာ ရှုပ်ထွေးတာ | `emergency_now` | stroke signs (FAST); SIGN-STROKE-01 timing check first (emergency now if within 24 h or not sure) [S099, S100, S101] |
| 2 | Suddenly: lost balance or very dizzy, or trouble seeing with one or both eyes | ရုတ်တရက် — ဟန်ချက် ပျက်တာ ဒါမှမဟုတ် အရမ်း မူးတာ၊ ဒါမှမဟုတ် မျက်စိ တစ်ဖက် ဒါမှမဟုတ် နှစ်ဖက်လုံး မမြင်ရတာ ဝါးတာ | `emergency_now` | stroke signs (the B and E of BE-FAST); SIGN-STROKE-01 timing check first (emergency now if within 24 h or not sure) [S099, S101, S102] |
| 3 | A sudden, very bad headache with no known cause | အကြောင်းရင်း မသိဘဲ ရုတ်တရက် ပြင်းပြင်းထန်ထန် ခေါင်းကိုက်တာ | `emergency_now` | stroke sign; SIGN-STROKE-01 timing check first [S099, S101]; if pregnant, also SIGN-PREG-01 [S150] |
| 4 | Pain, pressure, tightness or discomfort in the chest | ရင်ဘတ် နာတာ၊ ဖိထားသလို ဖြစ်တာ၊ တင်းကျပ်တာ ဒါမှမဟုတ် မသက်မသာ ဖြစ်တာ | `emergency_now` | possible heart-attack sign; SIGN-CHEST-01 opens at once and its answers decide whether it is an emergency [S103, S104] |
| 5 | Very hard to breathe now (gasping, choking, cannot get words out), or lips, skin, palms or gums look blue, grey or very pale | အခု အသက်ရှူရ အရမ်းခက်တာ (အသက်ရှူမဝ၊ လည်ချောင်းဆို့သလို၊ စကား မပြောနိုင်)၊ ဒါမှမဟုတ် နှုတ်ခမ်း၊ အသားအရေ၊ လက်ဖဝါး ဒါမှမဟုတ် သွားဖုံး ပြာတာ၊ မီးခိုးရောင် ဖြစ်တာ ဒါမှမဟုတ် အရမ်း ဖြူဖျော့နေတာ | `emergency_now` | emergency now, then SIGN-BREATH-01 [S103, S106] |
| 6 | Out of breath when lying down or with everyday activities, or more out of breath than usual | လှဲလိုက်ရင် ဒါမှမဟုတ် နေ့စဉ် လုပ်ရိုးလုပ်စဉ်တွေ လုပ်ရင် မောတာ၊ ဒါမှမဟုတ် ပုံမှန်ထက် ပိုမောတာ | `urgent_today` | SIGN-BREATH-01 (urgent, today) [S103, S106] |
| 7 | A cough for 2 weeks or more, or coughing up blood | ၂ ပတ် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာတဲ့ ချောင်းဆိုး၊ ဒါမှမဟုတ် ချောင်းဆိုးရင် သွေးပါတာ | `urgent_today` | SIGN-COUGH-01 (coughing blood is urgent today, or emergency now if heavy/with chest or breathing signs) [S107, S108, S110, S175] |
| 8 | A mouth sore (ulcer), a red or white patch, or a lump in the mouth or on the lip; or the mouth is harder to open | ပါးစပ်ထဲ အနာ၊ အနီကွက် ဒါမှမဟုတ် အဖြူကွက်၊ ပါးစပ်ထဲ ဒါမှမဟုတ် နှုတ်ခမ်းပေါ်မှာ အဖု၊ ဒါမှမဟုတ် ပါးစပ် ဟရ ခက်လာတာ | `within_2_weeks` | SIGN-MOUTH-01 [S110, S112, S113] |
| 9 | Bleeding or swollen gums | သွားဖုံး သွေးထွက်တာ ဒါမှမဟုတ် ရောင်တာ | `within_2_weeks` | SIGN-MOUTH-01 [S081]; if bleeding gums without fever, also SIGN-SKIN-01 [S110] |
| 10 | Trouble swallowing, a hoarse voice that does not go away, or a lump in the neck | မျိုချရ ခက်တာ၊ မပျောက်တဲ့ အသံဝင်တာ၊ ဒါမှမဟုတ် လည်ပင်းမှာ အဖု | `within_2_weeks` | SIGN-THROAT-01 [S110, S112] |
| 11 | Vomiting blood, or poo that is black, sticky and like tar | သွေးအန်တာ၊ ဒါမှမဟုတ် မည်းပြီး ကတ္တရာလို စေးကပ်တဲ့ ဝမ်း | `emergency_now` | SIGN-BOWEL-01 at once (emergency now if active/with danger signs or cirrhosis, else urgent today) [S075, S116, S166, S176, S179] |
| 12 | Sudden, severe pain in the belly, vomit that looks green or like coffee grounds, or cannot poo or fart at all | ဗိုက်ထဲ ရုတ်တရက် ပြင်းပြင်းထန်ထန် နာတာ၊ အန်ဖတ်က အစိမ်းရောင် ဒါမှမဟုတ် ကော်ဖီအမှုန့်လို ဖြစ်နေတာ၊ ဒါမှမဟုတ် ဝမ်းလည်း မသွားနိုင် လေလည်း မလည်နိုင်တာ | `emergency_now` | emergency now, then SIGN-BOWEL-01 [S177] |
| 13 | Blood in the poo, or poo habits changed and not back to normal | ဝမ်းထဲ သွေးပါတာ၊ ဒါမှမဟုတ် ဝမ်းသွားပုံ ပြောင်းပြီး ပုံမှန် ပြန်မဖြစ်တာ | `urgent_today` | SIGN-BOWEL-01 (follow-up checks for emergency heavy bleeding) [S110, S176] |
| 14 | Blood in the pee (pink, red or dark brown) | ဆီးထဲ သွေးပါတာ (ပန်းရောင်၊ အနီ ဒါမှမဟုတ် အညိုရင့်) | `urgent_today` | urgent, today, then SIGN-URINE-01 [S123] |
| 15 | Pain or burning when peeing | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ | `urgent_today` | SIGN-URINE-01 [S124] |
| 16 | Peeing much less than usual, or cannot pee at all | ပုံမှန်ထက် ဆီး အများကြီး နည်းတာ၊ ဒါမှမဟုတ် ဆီး လုံးဝ မသွားနိုင်တာ | `urgent_today` | urgent, today (emergency now if cannot pee with belly pain), then SIGN-URINE-01 [S122, S125, S177] |
| 17 | Getting up at night to pee more than before | ညဘက် ဆီးသွားဖို့ အရင်ကထက် ပိုခဏခဏ ထရတာ | `within_2_weeks` | SIGN-URINE-01 (everyone: kidney, diabetes, prostate) [S119, S125, S126] |
| 18 | (men) Weak flow, straining, or stopping and starting when peeing | (အမျိုးသားများ) ဆီးထွက်အား ပျော့တာ၊ ညှစ်ပြီး သွားရတာ ဒါမှမဟုတ် ရပ်လိုက် ပြန်ထွက်လိုက် ဖြစ်တာ | `within_2_weeks` | SIGN-URINE-01 [S125] |
| 19 | Foamy pee, again and again | ဆီးမှာ အမြှုပ်တွေ ခဏခဏ ထတာ | `within_2_weeks` | SIGN-URINE-01 [S121] |
| 20 | The whites of the eyes, or the skin, look yellow | မျက်လုံးအဖြူသား ဒါမှမဟုတ် အသားအရေ ဝါနေတာ | `urgent_today` | urgent, today, then SIGN-LIVER-01 [S115] |
| 21 | Swelling of the feet, ankles, legs, hands, belly or face | ခြေထောက်၊ ခြေချင်းဝတ်၊ ခြေသလုံး၊ ပေါင်၊ လက်၊ ဗိုက် ဒါမှမဟုတ် မျက်နှာ ရောင်တာ | `urgent_today` | SIGN-SWELL-01 (follow-up checks blood-clot emergency and urgent signs) [S106, S119, S121, S178] |
| 22 | Bruises or bleeding (gums, nose) without a reason, tiny red-purple spots on the skin, a mole or skin patch that changed, or a lump anywhere getting bigger | အကြောင်းရင်း မရှိဘဲ အညိုအမည်းစွဲတာ ဒါမှမဟုတ် သွေးထွက်တာ (သွားဖုံး၊ နှာခေါင်း)၊ အရေပြားမှာ အနီရောင် ခရမ်းရောင် အစက်သေးသေးလေးတွေ ထွက်တာ၊ မှဲ့ ဒါမှမဟုတ် အသားအရေအကွက် ပြောင်းလဲတာ၊ ဒါမှမဟုတ် ဘယ်နေရာမဆို အဖု ကြီးလာတာ | `within_2_days` | SIGN-SKIN-01 (bruising/bleeding/petechiae very urgent within 2 days; changing mole or growing lump urgent within 2 weeks) [S110, S111] |
| 23 | Lost weight without trying, or lost appetite | ကြိုးစားတာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျတာ၊ ဒါမှမဟုတ် စားချင်စိတ် မရှိတာ | `within_2_weeks` | SIGN-WEIGHT-01 [S107, S110] |
| 24 | Very thirsty all the time, peeing a lot, very tired | အမြဲ အရမ်း ရေငတ်တာ၊ ဆီး ခဏခဏ သွားတာ၊ အရမ်း ပင်ပန်းတာ | `urgent_today` | SIGN-SUGAR-01 [S126, S128] |
| 25 | A fever (feeling hot and shivery, or a high temperature) | ဖျားတာ (ကိုယ် ပူပြီး ချမ်းတုန်တာ ဒါမှမဟုတ် ကိုယ်အပူချိန် မြင့်တာ) | `urgent_today` | SIGN-FEVER-01 [S166, S181] |
| 26 | After being in the heat: headache, dizziness, feeling sick, very weak, confused, hot skin, or fainting | အပူထဲမှာ နေပြီးနောက် — ခေါင်းကိုက်တာ၊ မူးတာ၊ ပျို့တာ၊ အရမ်း အားမရှိတာ၊ စိတ်ရှုပ်ထွေးတာ၊ ကိုယ် မီးလို ပူနေတာ ဒါမှမဟုတ် သတိလစ်တာ | `emergency_now` | SIGN-HEAT-01; if confused or not waking up, emergency now at once [S084, S182] |
| 27 | Fainted or passed out | မေ့လဲသွားတာ ဒါမှမဟုတ် သတိလစ်သွားတာ | `urgent_today` | SIGN-FAINT-01 (follow-up checks 999 signs; otherwise see a doctor soon) [S180] |
| 28 | (people on insulin or diabetes tablets) Low blood sugar: shaking, sweating, very hungry or confused | (အင်ဆူလင် ဒါမှမဟုတ် ဆီးချိုဆေးပြား သုံးသူများ) သွေးချို ကျတာ — တုန်တာ၊ ချွေးထွက်တာ၊ အရမ်း ဗိုက်ဆာတာ ဒါမှမဟုတ် စိတ်ရှုပ်ထွေးတာ | `urgent_today` | SIGN-SUGAR-02 [S127] |
| 29 | (pregnant, or gave birth in the last few weeks) A severe headache, trouble seeing, pain below the ribs, or sudden swelling of the face, hands or feet | (ကိုယ်ဝန်ရှိနေသူ ဒါမှမဟုတ် ပြီးခဲ့တဲ့ ရက်သတ္တပတ် အနည်းငယ်အတွင်း မွေးဖွားထားသူ) ပြင်းထန်တဲ့ ခေါင်းကိုက်တာ၊ အမြင် ပြဿနာ၊ နံရိုးအောက်မှာ နာတာ ဒါမှမဟုတ် မျက်နှာ၊ လက်၊ ခြေထောက် ရုတ်တရက် ရောင်တာ | `emergency_now` | urgent, get checked immediately, then SIGN-PREG-01 [S150, S151] |
| 30 | (women) Unusual bleeding from the vagina: after the menopause, between periods, after sex, or very heavy periods | (အမျိုးသမီးများ) မိန်းမကိုယ်က ပုံမှန်မဟုတ်တဲ့ သွေးဆင်းတာ — သွေးဆုံးပြီးနောက်၊ ရာသီကြားရက်မှာ၊ လိင်ဆက်ဆံပြီးနောက် ဒါမှမဟုတ် ရာသီသွေး အရမ်းများတာ | `urgent_today` | SIGN-WOMEN-01 [S130, S131, S132, S133, S183, S184] |
| 31 | (women) A lump or other change in a breast or armpit | (အမျိုးသမီးများ) ရင်သား ဒါမှမဟုတ် ချိုင်းမှာ အဖု ဒါမှမဟုတ် တခြား ပြောင်းလဲမှု | `within_2_weeks` | SIGN-BREAST-01 [S129, S134] |
| 32 | (women) Bloating, feeling full quickly, or lower belly pain often (several times a month) or that does not go away | (အမျိုးသမီးများ) တစ်လအတွင်း အကြိမ်များစွာ ဒါမှမဟုတ် မပျောက်ဘဲ ဗိုက်ပွတာ၊ မြန်မြန် ဗိုက်ပြည့်တာ ဒါမှမဟုတ် ဗိုက်အောက်ပိုင်း နာတာ | `see_soon` | SIGN-WOMEN-02 [S129] |
| 33 | (men) Trouble getting or keeping an erection, again and again | (အမျိုးသားများ) လိင်တံ မတောင်တာ ဒါမှမဟုတ် ကြာကြာ မတောင်နိုင်တာ ခဏခဏ ဖြစ်တာ | `see_soon` | SIGN-MEN-01 [S135, S136] |
| 34 | (men) A painless lump, swelling, or change in shape or feel of a testicle | (အမျိုးသားများ) ဝှေးစေ့မှာ နာကျင်မှု မရှိဘဲ အဖုထွက်တာ၊ ရောင်တာ ဒါမှမဟုတ် ပုံသဏ္ဌာန်၊ အထိအတွေ့ ပြောင်းလဲတာ | `within_2_weeks` | urgent, within 2 weeks, then SIGN-GENITAL-01 [S110] |
| 35 | Sores, blisters, warts or lumps on or around the private parts, or unusual discharge | လိင်အင်္ဂါ တစ်ဝိုက်မှာ အနာ၊ အရည်ကြည်ဖု၊ ကြွက်နို့ ဒါမှမဟုတ် အဖု၊ ဒါမှမဟုတ် ပုံမှန်မဟုတ်တဲ့ အရည်ထွက်တာ | `within_2_weeks` | SIGN-GENITAL-01 [S139, S140] |
| 36 | Prefer not to answer the private questions | ကိုယ်ရေးကိုယ်တာ မေးခွန်းတွေကို မဖြေလိုပါ | `—` | skips options 30–35; stores nothing |
| 37 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | `—` | no sign noticed; never read as "healthy" (see "Silent conditions") |

### `SIGN-STROKE-01` (Active · common · cadence/slot: 7)
- **EN:** When did this start? Please answer even if it has already gone away.
- **MM:** ဒီလက္ခဏာ ဘယ်တုန်းက စဖြစ်ခဲ့ပါသလဲ။ အခု ပျောက်သွားပြီ ဆိုရင်တောင် ဖြေပေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[1,2,3]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | It is happening now | အခု ဖြစ်နေတုန်းပါ | `emergency_now` | emergency now [S099, S101] |
| 2 | It started in the last 24 hours, even if it has gone now | လွန်ခဲ့တဲ့ ၂၄ နာရီအတွင်း စဖြစ်ခဲ့ပါတယ် (အခု ပျောက်သွားပြီ ဆိုရင်တောင်) | `emergency_now` | emergency now: signs in the last 24 hours, "even if they've now stopped" [S099, S100] |
| 3 | More than 24 hours ago; it went away and I did not see a doctor | ၂၄ နာရီထက် ပိုကြာခဲ့ပြီ၊ ပျောက်သွားပေမယ့် ဆရာဝန် မပြရသေးပါ | `urgent_today` | urgent, today [S100] |
| 4 | More than 24 hours ago, and a doctor has checked me | ၂၄ နာရီထက် ပိုကြာခဲ့ပြီ၊ ဆရာဝန် ပြပြီးပါပြီ | `watch` | keep watching; follow the doctor's advice [S099] |
| 5 | I'm not sure | မသေချာပါ | `emergency_now` | treated as option 2 (bank's own safe choice) |

### `SIGN-CHEST-01` (Inactive container · common · cadence/slot: rule)
- **EN:** Is the chest pain or discomfort happening now, or did it happen in the last few hours? Then tick everything that is true about it.
- **MM:** ရင်ဘတ် နာတာ ဒါမှမဟုတ် မသက်မသာ ဖြစ်တာ အခု ဖြစ်နေတုန်းလား၊ ဒါမှမဟုတ် လွန်ခဲ့တဲ့ နာရီအနည်းငယ်အတွင်း ဖြစ်ခဲ့တာလား။ ပြီးရင် ဒီနာကျင်မှုနဲ့ ကိုက်ညီတာ အားလုံးကို ရွေးပါ။

### `SIGN-CHEST-01A` (Active · common · cadence/slot: 7)
- **EN:** When did the chest pain or discomfort happen?
- **MM:** ရင်ဘတ်အောင့်ခြင်း သို့မဟုတ် မသက်မသာဖြစ်ခြင်းက ဘယ်အချိန်က ဖြစ်ခဲ့ပါသလဲ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[4]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Now, or in the last few hours | အခု ဒါမှမဟုတ် လွန်ခဲ့တဲ့ နာရီအနည်းငယ်အတွင်း | `—` | part B decides the level |
| 2 | Earlier this week, and it has gone | ဒီအပတ်ထဲ စောစောက ဖြစ်ခဲ့ပြီး အခု ပျောက်သွားပါပြီ | `urgent_today` | urgent, today (bank's own) |

### `SIGN-CHEST-01B` (Active · common · cadence/slot: 7)
- **EN:** What does the chest pain or discomfort feel like, or what comes with it? Tick all that apply.
- **MM:** ရင်ဘတ်အောင့်ခြင်း သို့မဟုတ် မသက်မသာဖြစ်ခြင်းက ဘယ်လိုခံစားရသလဲ၊ ဘာတွေနဲ့ တွဲဖြစ်သလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-CHEST-01A","options":[1]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | It feels tight, heavy, squeezing, or like pressure | တင်းကျပ်တာ၊ လေးလံတာ၊ ညှစ်ထားသလို ဒါမှမဟုတ် ဖိထားသလို ခံစားရပါတယ် | `emergency_now` | heart-attack sign; emergency now [S103, S104] |
| 2 | The pain spreads to the arm, shoulder, neck, jaw or back | နာတာက လက်မောင်း၊ ပခုံး၊ လည်ပင်း၊ မေးရိုး ဒါမှမဟုတ် ကျောဘက်ကို ပျံ့သွားပါတယ် | `emergency_now` | emergency now [S103, S104] |
| 3 | It lasts more than a few minutes, or goes away and comes back | မိနစ်အနည်းငယ်ထက် ပိုကြာပါတယ်၊ ဒါမှမဟုတ် ပျောက်သွားပြီး ပြန်ဖြစ်ပါတယ် | `emergency_now` | emergency now [S104] |
| 4 | Very hard to breathe, gasping, or cannot get words out | အသက်ရှူရ အရမ်းခက်တယ်၊ အသက်ရှူမဝ ဖြစ်တယ်၊ ဒါမှမဟုတ် စကား မပြောနိုင်ဘူး | `emergency_now` | emergency now [S103] |
| 5 | Cold sweat, feeling weak, light-headed or faint | ချွေးအေးတွေ ထွက်တယ်၊ အားမရှိဘူး၊ မူးဝေတယ် ဒါမှမဟုတ် မေ့လဲမလို ဖြစ်တယ် | `emergency_now` | heart-attack sign with chest discomfort; emergency now [S104, S105] |
| 6 | Feeling sick or vomiting | ပျို့တယ် ဒါမှမဟုတ် အန်တယ် | `urgent_today` | urgent, today [S103]; more common in women [S104] |
| 7 | Heart racing, very slow, skipping or fluttering | နှလုံးခုန်တာ အရမ်းမြန်တာ၊ အရမ်းနှေးတာ၊ ကျော်သွားသလို ဒါမှမဟုတ် တဖျပ်ဖျပ် ဖြစ်တာ | `urgent_today` | urgent, today [S103] |
| 8 | Burning, full or bloated, like indigestion | အစာမကြေသလို ရင်ပူတာ၊ ပြည့်တင်းတာ ဒါမှမဟုတ် ဗိုက်ပွတာ | `urgent_today` | can also be a heart-attack symptom [S103]; see the warning rule |
| 9 | None of these | ဒါတွေ တစ်ခုမှ မဟုတ်ပါ | `—` | see the warning rule |

### `SIGN-BREATH-01` (Active · common · cadence/slot: 7)
- **EN:** About your breathing: tick everything that is true.
- **MM:** သင့်ရဲ့ အသက်ရှူပုံနဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[5,6]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Very hard to breathe now: gasping, choking, or cannot get words out | အခု အသက်ရှူရ အရမ်းခက်နေတယ် — အသက်ရှူမဝ၊ လည်ချောင်းဆို့သလို ဒါမှမဟုတ် စကား မပြောနိုင်ဘူး | `emergency_now` | emergency now [S103, S106] |
| 2 | Lips, skin, palms or gums look blue, grey or very pale | နှုတ်ခမ်း၊ အသားအရေ၊ လက်ဖဝါး ဒါမှမဟုတ် သွားဖုံး ပြာနေတာ၊ မီးခိုးရောင် ဒါမှမဟုတ် အရမ်း ဖြူဖျော့နေတာ | `emergency_now` | emergency now (on brown skin, check palms, soles or gums [S103, S106]) |
| 3 | Out of breath when lying down | လှဲလိုက်ရင် အသက်ရှူ ကျပ်တယ် | `urgent_today` | urgent, today [S106] |
| 4 | Out of breath with everyday activities, such as walking around the house or getting dressed | အိမ်ထဲ လမ်းလျှောက်တာ၊ အဝတ်လဲတာလို နေ့စဉ် လုပ်ရိုးလုပ်စဉ်တွေမှာတောင် မောတယ် | `urgent_today` | urgent, today [S106] |
| 5 | Suddenly more out of breath than usual | ပုံမှန်ထက် ရုတ်တရက် ပိုမောလာတယ် | `urgent_today` | urgent, today [S103] |
| 6 | Coughing up frothy pink phlegm | အမြှုပ်ထနေတဲ့ ပန်းရောင် သလိပ် ချောင်းဆိုးထွက်တယ် | `urgent_today` | urgent, today [S106] |
| 7 | Coughing at night | ညဘက် ချောင်းဆိုးတယ် | `see_soon` | see a doctor soon [S106] |
| 8 | None of these | ဒါတွေ တစ်ခုမှ မဟုတ်ပါ | `—` | see the warning rule |

### `SIGN-COUGH-01` (Inactive container · common · cadence/slot: rule)
- **EN:** How long have you had this cough? Then: do you also have any of these? Tick all that apply.
- **MM:** ဒီချောင်းဆိုးတာ ဘယ်လောက် ကြာပြီလဲ။ ပြီးရင် — အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိသေးလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။

### `SIGN-COUGH-01A` (Active · common · cadence/slot: 7)
- **EN:** How long have you had this cough?
- **MM:** ချောင်းဆိုးနေတာ ဘယ်လောက် ကြာပြီလဲ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[7]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Less than 2 weeks | ၂ ပတ် မပြည့်သေးပါ | `watch` | keep watching unless part B says otherwise |
| 2 | 2 weeks or more | ၂ ပတ် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာပါပြီ | `see_soon` | see a doctor soon, ask for a TB check [S107, S108] |
| 3 | I'm not sure | မသေချာပါ | `watch` | see the warning rule |

### `SIGN-COUGH-01B` (Active · common · cadence/slot: 7)
- **EN:** Do you have any of these with the cough? Tick all that apply.
- **MM:** ချောင်းဆိုးတာနဲ့အတူ အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-COUGH-01A","options":[1,2,3]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Coughing up blood | ချောင်းဆိုးရင် သွေးပါလာတယ် | `urgent_today` | urgent, today (or emergency now via follow-up) [S175, S110] |
| 2 | Fever | ဖျားတယ် | `see_soon` | TB sign [S107] |
| 3 | Sweating a lot at night | ညဘက် ချွေး အများကြီး ထွက်တယ် | `see_soon` | TB sign [S107] |
| 4 | Losing weight without trying | ကြိုးစားတာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျတယ် | `within_2_weeks` | TB sign [S107]; lung sign at 40+ [S110] |
| 5 | Chest pain | ရင်ဘတ် နာတယ် | `within_2_weeks` | TB sign [S107]; lung sign at 40+ [S110]; if tight or squeezing, SIGN-CHEST-01 |
| 6 | Very tired or weak | အရမ်း ပင်ပန်းတယ်၊ အားမရှိဘူး | `see_soon` | TB sign [S107]; lung sign at 40+ [S110] |
| 7 | Short of breath | အသက်ရှူ မဝဘူး | `see_soon` | lung sign at 40+ [S110]; also opens SIGN-BREATH-01 |
| 8 | Someone I live with has TB | အတူနေတဲ့သူ တစ်ယောက်ယောက်မှာ တီဘီ ရှိပါတယ် | `see_soon` | TB contacts are checked first [S108] |
| 9 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | `—` | see the warning rule |

### `SIGN-MOUTH-01` (Active · common · cadence/slot: 7)
- **EN:** What did you notice in your mouth? Tick all that apply. If you can, look inside your mouth with a mirror in good light.
- **MM:** ပါးစပ်ထဲမှာ ဘာတွေ သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ ဖြစ်နိုင်ရင် အလင်းကောင်းကောင်းမှာ မှန်နဲ့ ပါးစပ်ထဲကို ကြည့်ပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[8,9]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | A sore (ulcer) in the mouth | ပါးစပ်ထဲမှာ အနာပေါက်တာ | `within_2_weeks` | see the follow-up; 3 weeks or more → urgent, within 2 weeks [S110, S112] |
| 2 | A red patch, or a patch that is red and white | အနီကွက်၊ ဒါမှမဟုတ် အနီနဲ့ အဖြူ ရောနေတဲ့ အကွက် | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 3 | A white patch | အဖြူကွက် | `see_soon` | see a doctor soon [S112] |
| 4 | A lump inside the mouth or on the lip | ပါးစပ်ထဲ ဒါမှမဟုတ် နှုတ်ခမ်းပေါ်မှာ အဖု | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 5 | Pain in the mouth that is not going away | မပျောက်တဲ့ ပါးစပ်ထဲ နာကျင်မှု | `see_soon` | see a doctor soon [S112] |
| 6 | Strong burning in the mouth when eating spicy food | အစပ်စားရင် ပါးစပ်ထဲ အရမ်း ပူစပ်ပူလောင် ဖြစ်တယ် | `see_soon` | see a doctor soon (bank's level) [S113] |
| 7 | I cannot open my mouth as wide as before | ပါးစပ်ကို အရင်လောက် ကျယ်ကျယ် မဟနိုင်တော့ဘူး | `see_soon` | see a doctor soon (bank's level) [S113] |
| 8 | Bleeding or swollen gums | သွားဖုံး သွေးထွက်တာ ဒါမှမဟုတ် ရောင်တာ | `watch` | gum-disease sign; keep watching [S081] |
| 9 | I'm not sure | မသေချာပါ | `—` | asked again next week |

### `SIGN-THROAT-01` (Active · common · cadence/slot: 7)
- **EN:** Which of these did you notice? Tick all that apply.
- **MM:** အောက်ပါအရာတွေထဲက ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[10]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Food gets stuck, or it is hard to swallow | အစာ တစ်နေတာ၊ ဒါမှမဟုတ် မျိုချရ ခက်တာ | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 2 | A hoarse or croaky voice that does not go away | မပျောက်တဲ့ အသံဝင်တာ ဒါမှမဟုတ် အသံ အက်ကွဲတာ | `within_2_weeks` | 45+ urgent within 2 weeks; under 45 see a doctor soon [S110, S112] |
| 3 | A lump in the neck that does not go away | မပျောက်တဲ့ လည်ပင်းက အဖု | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 4 | Losing weight, with heartburn, indigestion or pain in the upper belly | ရင်ပူတာ၊ အစာမကြေတာ ဒါမှမဟုတ် ဗိုက်အပေါ်ပိုင်း နာတာနဲ့အတူ ကိုယ်အလေးချိန် ကျတာ | `within_2_weeks` | 55+ urgent within 2 weeks [S110] |
| 5 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-BOWEL-01` (Active · common · cadence/slot: 7)
- **EN:** What did you notice? Tick all that apply.
- **MM:** ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[11,12,13]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Vomiting blood | သွေးအန်တာ | `emergency_now` | emergency now if active/with danger signs or cirrhosis; urgent today if stopped alone [S116, S166, S179] |
| 2 | Poo that is black, sticky and like tar | မည်းပြီး ကတ္တရာလို စေးကပ်နေတဲ့ ဝမ်း | `urgent_today` | urgent today; emergency now with cirrhosis, belly pain or vomiting blood [S075, S116, S176, S177, S179] |
| 3 | Red blood in or on the poo | ဝမ်းထဲမှာ ဒါမှမဟုတ် ဝမ်းပေါ်မှာ သွေးနီ ပါတာ | `within_2_weeks` | follow-up checks emergency heavy bleeding / urgent dark-red / FIT stool test [S110, S176] |
| 4 | My poo has changed and has not gone back to normal (looser, harder, more often or less often) | ဝမ်းသွားပုံ ပြောင်းလဲသွားပြီး ပုံမှန် ပြန်မဖြစ်တော့ပါ (ပိုပျော့တာ၊ ပိုမာတာ၊ ပိုခဏခဏ သွားရတာ ဒါမှမဟုတ် ပိုနည်းတာ) | `see_soon` | see a doctor soon, FIT stool test [S110] |
| 5 | Pale, clay-coloured poo | ဖျော့ဖျော့ မြေစေးရောင် ဝမ်း | `see_soon` | opens SIGN-LIVER-01 [S115] |
| 6 | Belly pain together with any of the above | အပေါ်က တစ်ခုခုနဲ့အတူ ဗိုက်နာတာ | `urgent_today` | raises bleeding/black-poo urgency, urgent today in pregnancy, and triggers FIT testing [S110, S177, S179] |
| 7 | Sudden, severe belly pain, green or coffee-ground vomit, or cannot poo or fart at all | ဗိုက်ထဲ ရုတ်တရက် ပြင်းပြင်းထန်ထန် နာတာ၊ အန်ဖတ် အစိမ်းရောင် ဒါမှမဟုတ် ကော်ဖီအမှုန့်လို ဖြစ်တာ၊ ဒါမှမဟုတ် ဝမ်းလည်း မသွားနိုင် လေလည်း မလည်နိုင်တာ | `emergency_now` | emergency now [S177] |
| 8 | A lump or sore around the bottom (anus) that does not go away | စအိုတစ်ဝိုက်မှာ မပျောက်တဲ့ အဖု ဒါမှမဟုတ် အနာ | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 9 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-URINE-01` (Active · common · cadence/slot: 7)
- **EN:** About your pee: tick everything that is true.
- **MM:** သင့်ရဲ့ ဆီးနဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[14,15,16,17,18,19]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Blood in my pee: pink, red or dark brown | ဆီးထဲ သွေးပါတာ — ပန်းရောင်၊ အနီ ဒါမှမဟုတ် အညိုရင့် | `urgent_today` | urgent, today [S123] |
| 2 | Pain or burning when I pee | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ | `see_soon` | possible urine infection; level by group [S124] |
| 3 | Peeing much less than usual | ပုံမှန်ထက် ဆီး အများကြီး နည်းသွားတာ | `urgent_today` | urgent, today [S122] |
| 4 | I cannot pee at all | ဆီး လုံးဝ မသွားနိုင်တာ | `urgent_today` | urgent, today; emergency now with belly pain [S125, S177] |
| 5 | (men) Weak flow, straining, or stopping and starting | (အမျိုးသားများ) ဆီးထွက်အား ပျော့တာ၊ ညှစ်ပြီး သွားရတာ ဒါမှမဟုတ် ရပ်လိုက် ပြန်ထွက်လိုက် ဖြစ်တာ | `see_soon` | see a doctor soon [S125] |
| 6 | Getting up at night to pee more often than before | ညဘက် ဆီးသွားဖို့ အရင်ကထက် ပိုခဏခဏ ထရတာ | `see_soon` | see a doctor soon [S125, S119, S126] |
| 7 | Foamy pee (lots of bubbles), again and again | ဆီးမှာ အမြှုပ်တွေ အများကြီး ထတာ၊ ခဏခဏ ဖြစ်တာ | `see_soon` | see a doctor soon, urine test [S121] |
| 8 | Fever, shivering, pain in the lower belly, or pain in the back just under the ribs | ဖျားတာ၊ ချမ်းတုန်တာ၊ ဗိုက်အောက်ပိုင်း နာတာ ဒါမှမဟုတ် နံရိုးအောက် ကျောဘက်မှာ နာတာ | `urgent_today` | with option 2, or fever + back pain under ribs: urgent, today [S124] |
| 9 | Confused, very drowsy, or finding it hard to speak | စိတ်ရှုပ်ထွေးတာ၊ အရမ်း အိပ်ငိုက်တာ ဒါမှမဟုတ် စကားပြောရ ခက်တာ | `emergency_now` | emergency now [S124] |
| 10 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-LIVER-01` (Active · common · cadence/slot: 7)
- **EN:** Look at the white part of your eyes in daylight. Tick everything that is true.
- **MM:** နေ့အလင်းရောင်မှာ မျက်လုံးအဖြူသားကို ကြည့်ပါ။ ကိုက်ညီတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[20]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | The white part of my eyes looks yellow | မျက်လုံးအဖြူသား ဝါနေတယ် | `urgent_today` | urgent, today [S115] |
| 2 | My skin looks yellow | အသားအရေ ဝါနေတယ် | `urgent_today` | urgent, today [S115] |
| 3 | My pee is darker than usual | ဆီး ပုံမှန်ထက် ပိုရင့်တယ် | `see_soon` | companion sign [S115, S117] |
| 4 | My poo is paler than usual | ဝမ်း ပုံမှန်ထက် ပိုဖျော့တယ် | `see_soon` | companion sign [S115] |
| 5 | Itchy skin | အရေပြား ယားတယ် | `see_soon` | companion sign [S115] |
| 6 | My belly is getting bigger or swollen | ဗိုက် ကြီးလာတာ ဒါမှမဟုတ် ရောင်လာတာ | `see_soon` | opens SIGN-SWELL-01 [S116] |
| 7 | Sudden confusion or slurred speech | ရုတ်တရက် စိတ်ရှုပ်ထွေးတာ ဒါမှမဟုတ် စကား ဝါးတာ | `emergency_now` | emergency now [S116, S099] |
| 8 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-SWELL-01` (Active · common · cadence/slot: 7)
- **EN:** Where is the swelling? Tick all that apply.
- **MM:** ဘယ်နေရာတွေမှာ ရောင်နေပါသလဲ။ ရောင်နေတဲ့ နေရာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[21]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Feet, ankles or legs | ခြေထောက်၊ ခြေချင်းဝတ်၊ ခြေသလုံး ဒါမှမဟုတ် ပေါင် | `see_soon` | follow-up checks emergency blood clot / urgent signs; otherwise see a doctor soon [S106, S119, S121, S178] |
| 2 | Hands | လက် | `see_soon` | see a doctor soon [S119] |
| 3 | Around the eyes when I wake up | မနက် နိုးလာရင် မျက်လုံးတစ်ဝိုက် ဖောင်းနေတာ | `see_soon` | see a doctor soon, urine test [S121] |
| 4 | My belly is getting bigger or swollen | ဗိုက် ကြီးလာတာ ဒါမှမဟုတ် ရောင်လာတာ | `see_soon` | see a doctor soon; urgent with cirrhosis or leg swelling [S116, S178] |
| 5 | (pregnant or recently gave birth) Face, hands or feet swelled up suddenly | (ကိုယ်ဝန်ရှိနေသူ ဒါမှမဟုတ် မကြာသေးခင်က မွေးဖွားထားသူ) မျက်နှာ၊ လက် ဒါမှမဟုတ် ခြေထောက် ရုတ်တရက် ရောင်လာတာ | `urgent_today` | urgent, get checked immediately [S150] |
| 6 | I'm not sure | မသေချာပါ | `—` | asked again next week |

### `SIGN-SKIN-01` (Active · common · cadence/slot: 7)
- **EN:** What did you notice? Tick all that apply.
- **MM:** ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[22]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Unexplained bruises or bleeding (from gums or nose) without a knock or fever | ထိခိုက်မိတာ ဒါမှမဟုတ် ဖျားတာ မရှိဘဲ အညိုအမည်းစွဲတာ ဒါမှမဟုတ် သွားဖုံး၊ နှာခေါင်းက သွေးထွက်တာ | `within_2_days` | very urgent, within 2 days [S110, S111] |
| 2 | Tiny red or purple spots on the skin that do not fade when pressed | ဖိကြည့်ရင် မပျောက်တဲ့ အရေပြားပေါ်က အနီ ဒါမှမဟုတ် ခရမ်းရောင် အစက်သေးသေးလေးတွေ | `within_2_days` | very urgent, within 2 days [S110, S111] |
| 3 | A mole or dark skin patch that changed in size, shape or colour, or is oozing or itching | မှဲ့ ဒါမှမဟုတ် အသားအရေ အမည်းကွက် အရွယ်အစား၊ ပုံသဏ္ဌာန် ဒါမှမဟုတ် အရောင် ပြောင်းလဲတာ၊ အရည်ထွက်တာ ဒါမှမဟုတ် ယားတာ | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 4 | An unexplained lump anywhere on the body that is getting bigger | ခန္ဓာကိုယ် ဘယ်နေရာမဆို အကြောင်းရင်း မသိဘဲ တဖြည်းဖြည်း ကြီးလာတဲ့ အဖု | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 5 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-WEIGHT-01` (Active · common · cadence/slot: 7)
- **EN:** About your weight and appetite: tick everything that is true.
- **MM:** သင့်ရဲ့ ကိုယ်အလေးချိန်နဲ့ စားချင်စိတ်နဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[23]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | I lost weight without trying (clothes got looser, or the scale shows less) | ကြိုးစားလျှော့တာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျသွားတယ် (အဝတ်အစား ချောင်လာတာ ဒါမှမဟုတ် ချိန်ခွင်မှာ လျော့ပြနေတာ) | `within_2_weeks` | see the follow-up and the warning rule [S110, S107, S126] |
| 2 | I lost my appetite, and I don't know why | ဘာကြောင့်လဲ မသိဘဲ စားချင်စိတ် ပျောက်သွားတယ် | `within_2_weeks` | urgent, within 2 weeks (needs a doctor's check) [S110] |
| 3 | Together with weight loss: heartburn, indigestion, or pain in the upper belly | ကိုယ်အလေးချိန် ကျတာနဲ့အတူ ရင်ပူတာ၊ အစာမကြေတာ ဒါမှမဟုတ် ဗိုက်အပေါ်ပိုင်း နာတာ | `within_2_weeks` | 55+ urgent within 2 weeks [S110] |
| 4 | I'm not sure | မသေချာပါ | `—` | asked again next month |

### `SIGN-SUGAR-01` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, which of these did you have? Tick all that apply.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[24]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Very thirsty all the time | အမြဲတမ်း အရမ်း ရေငတ်တယ် | `see_soon` | high-sugar sign [S126, S128] |
| 2 | Peeing more than usual | ပုံမှန်ထက် ဆီး ပိုသွားတယ် | `see_soon` | high-sugar sign [S126, S128] |
| 3 | Very tired or weak | အရမ်း ပင်ပန်းတယ်၊ အားမရှိဘူး | `see_soon` | high-sugar sign [S126, S128] |
| 4 | Blurred vision | အမြင် ဝါးတယ် | `see_soon` | high-sugar sign [S126, S128] |
| 5 | Cuts or wounds take longer to heal | ရှနာ ဒါမှမဟုတ် ဒဏ်ရာ ကျက်ဖို့ ပုံမှန်ထက် ကြာတယ် | `see_soon` | diabetes sign [S126] |
| 6 | Itching around the private parts, or thrush that keeps coming back | လိင်အင်္ဂါ တစ်ဝိုက် ယားတာ၊ ဒါမှမဟုတ် မှိုပိုး ခဏခဏ ပြန်ဖြစ်တာ | `see_soon` | diabetes sign [S126]; optional, with "prefer not to answer" |
| 7 | Losing weight without trying | ကြိုးစားတာ မဟုတ်ဘဲ ကိုယ်အလေးချိန် ကျတယ် | `within_2_weeks` | diabetes sign [S126, S128]; opens SIGN-WEIGHT-01 |
| 8 | Feeling sick, vomiting, or stomach pain | ပျို့တာ၊ အန်တာ ဒါမှမဟုတ် ဗိုက်နာတာ | `emergency_now` | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] |
| 9 | Breathing faster, or heart beating faster, than usual | ပုံမှန်ထက် အသက်ရှူ မြန်တာ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ | `emergency_now` | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] |
| 10 | Very drowsy, struggling to stay awake | အရမ်း အိပ်ငိုက်ပြီး နိုးနိုးကြားကြား နေရ ခက်တာ | `emergency_now` | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] |
| 11 | Breath smells fruity, like sweets | အသက်ရှူရင် သကြားလုံးလို သစ်သီးနံ့ ချိုချို ထွက်တာ | `emergency_now` | emergency now [S128] |
| 12 | Confused, or hard to concentrate | စိတ်ရှုပ်ထွေးတာ ဒါမှမဟုတ် အာရုံ မစူးစိုက်နိုင်တာ | `emergency_now` | with diabetes, screen option 24, options 1–4 or high reading: emergency now [S128] |
| 13 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-SUGAR-02` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, did you have a low blood sugar (a "hypo")? The signs are shaking, sweating, feeling very hungry, dizzy or confused.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးချို ကျတာ ဖြစ်ခဲ့ပါသလား။ လက္ခဏာတွေက တုန်တာ၊ ချွေးထွက်တာ၊ အရမ်း ဗိုက်ဆာတာ၊ မူးတာ ဒါမှမဟုတ် စိတ်ရှုပ်ထွေးတာ ဖြစ်ပါတယ်။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[28]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | No | မဖြစ်ခဲ့ပါ | `—` | no hypo reported |
| 2 | Yes, once, and I treated it myself | တစ်ကြိမ် ဖြစ်ခဲ့ပြီး ကိုယ်တိုင် သကြားစားသောက် ထိန်းနိုင်ခဲ့ပါတယ် | `watch` | keep watching, tip card [S127] |
| 3 | Yes, more than once | တစ်ကြိမ်ထက် ပို ဖြစ်ခဲ့ပါတယ် | `see_soon` | see a doctor soon [S127] |
| 4 | Yes, at night | ညဘက်မှာ ဖြစ်ခဲ့ပါတယ် | `see_soon` | see a doctor soon [S127] |
| 5 | Yes, and someone had to help me, or I passed out or had a fit | ဖြစ်ခဲ့ပြီး တခြားသူ ကူညီပေးရတယ်၊ ဒါမှမဟုတ် သတိလစ်သွားတာ ဒါမှမဟုတ် တက်တာ ဖြစ်ခဲ့ပါတယ် | `see_soon` | severe hypo; see a doctor soon [S127] |
| 6 | I'm not sure, or I don't always notice them | မသေချာပါ၊ ဒါမှမဟုတ် ဖြစ်တာကို အမြဲ သတိမထားမိပါ | `see_soon` | see a doctor soon [S127] |

### `SIGN-FEVER-01` (Inactive container · common · cadence/slot: rule)
- **EN:** Do you still have the fever, and for how long? Then: do you have any of these now, or since the fever went down? Tick all that apply.
- **MM:** အခုထိ ဖျားနေတုန်းလား၊ ဘယ်လောက် ကြာပြီလဲ။ ပြီးရင် — အခု ဒါမှမဟုတ် အဖျား ကျသွားပြီးနောက်ပိုင်း အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။

### `SIGN-FEVER-01A` (Active · common · cadence/slot: 1)
- **EN:** Do you still have the fever, and for how long?
- **MM:** အခုထိ ဖျားနေတုန်းလား၊ ဘယ်လောက် ကြာပြီလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | I have a fever now; it started less than 7 days ago and is improving or new | အခု ဖျားနေတယ်၊ စဖျားတာ ၇ ရက် မပြည့်သေးဘူး | `watch` | keep watching unless part B says otherwise [S166] |
| 2 | I have had a fever for 7 days or more, or treated it at home and it is not getting better or is getting worse | အဖျား ၇ ရက် ဒါမှမဟုတ် အဲဒီထက် ပိုကြာနေပြီ၊ ဒါမှမဟုတ် အိမ်မှာ ဆေးသောက်ပေမယ့် မသက်သာဘဲ ပိုဆိုးလာတယ် | `urgent_today` | urgent, today [S181]; check TB [S107] |
| 3 | I had a fever in the past 7 days, and it has gone now | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ဖျားခဲ့တယ်၊ အခု အဖျား ကျသွားပြီ | `watch` | watch for the part-B signs: they often come after the fever goes [S166] |
| 4 | I'm not sure | မသေချာပါ | `watch` | as A1 |

### `SIGN-FEVER-01B` (Active · common · cadence/slot: 1)
- **EN:** Do you have any of these now, or since the fever went down? Tick all that apply.
- **MM:** အခု ဒါမှမဟုတ် အဖျား ကျသွားပြီးနောက်ပိုင်း အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ရှိပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Severe pain in the belly | ဗိုက် အရမ်း ပြင်းပြင်းထန်ထန် နာတယ် | `emergency_now` | emergency now [S166] |
| 2 | Vomiting again and again | ခဏခဏ အန်နေတယ်၊ မရပ်ဘူး | `emergency_now` | emergency now [S166] |
| 3 | Breathing fast | အသက်ရှူ မြန်နေတယ် | `emergency_now` | emergency now [S166] |
| 4 | Bleeding from the gums or the nose | သွားဖုံးက ဒါမှမဟုတ် နှာခေါင်းက သွေးထွက်တယ် | `emergency_now` | emergency now [S166] |
| 5 | Blood in vomit or in poo | အန်ဖတ်ထဲမှာ ဒါမှမဟုတ် ဝမ်းထဲမှာ သွေးပါတယ် | `emergency_now` | emergency now [S166] |
| 6 | Very tired, weak, or restless | အရမ်း ပင်ပန်းတယ်၊ အားမရှိဘူး ဒါမှမဟုတ် ဂနာမငြိမ် ဖြစ်တယ် | `emergency_now` | emergency now [S166] |
| 7 | Very thirsty | အရမ်း ရေငတ်တယ် | `emergency_now` | emergency now [S166] |
| 8 | Skin pale and cold (on brown skin, check palms, lips or soles) | အသားအရေ ဖြူဖျော့ပြီး အေးစက်နေတယ် (လက်ဖဝါး၊ နှုတ်ခမ်း ဒါမှမဟုတ် ခြေဖဝါးကို ကြည့်ပါ) | `emergency_now` | emergency now [S166] |
| 9 | A cough | ချောင်းဆိုးတယ် | `see_soon` | opens SIGN-COUGH-01 [S107] |
| 10 | Pain or burning when peeing, or pain in the back just under the ribs | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ၊ ဒါမှမဟုတ် နံရိုးအောက် ကျောဘက်မှာ နာတာ | `urgent_today` | urgent, today (possible kidney infection) and opens SIGN-URINE-01 [S124] |
| 11 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | `—` | see the warning rule |

### `SIGN-HEAT-01` (Inactive container · common · cadence/slot: rule)
- **EN:** Is this happening now or today? Then tick everything that is true.
- **MM:** ဒီလက္ခဏာတွေ အခု ဒါမှမဟုတ် ဒီနေ့ ဖြစ်နေတာလား။ ပြီးရင် ကိုက်ညီတာ အားလုံးကို ရွေးပါ။

### `SIGN-HEAT-01A` (Active · common · cadence/slot: 7)
- **EN:** When did you feel unwell after being in the heat?
- **MM:** အပူထဲ နေပြီးနောက် နေမကောင်းဖြစ်တာ ဘယ်အချိန်ကလဲ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[26]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Now, or earlier today | အခု ဒါမှမဟုတ် ဒီနေ့ စောစောက | `—` | part B decides the level |
| 2 | Earlier in the past 7 days, and I feel better now | လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ဖြစ်ခဲ့ပြီး အခု သက်သာသွားပါပြီ | `watch` | see the warning rule |

### `SIGN-HEAT-01B` (Active · common · cadence/slot: 7)
- **EN:** Which of these signs did you have after being in the heat? Tick all that apply.
- **MM:** အပူထဲ နေပြီးနောက် အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-HEAT-01A","options":[1,2]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Confused, slurred speech, or acting strangely | စိတ်ရှုပ်ထွေးတာ၊ စကား ဝါးတာ ဒါမှမဟုတ် ထူးထူးဆန်းဆန်း ပြုမူတာ | `emergency_now` | heat-stroke sign; emergency now [S084, S182] |
| 2 | Not waking up / unconscious | သတိလစ်ပြီး မနိုးလာတာ | `emergency_now` | heat-stroke sign; emergency now [S084, S182] |
| 22 | Fainted and quickly woke up | ခဏ မေ့လဲသွားပြီး ပြန်နိုးလာတာ | `urgent_today` | urgent today (safe choice, needs a doctor's check; opens SIGN-FAINT-01 [S084, S180]) |
| 3 | A fit (seizure) | တက်တာ (အကြောဆွဲတာ) | `emergency_now` | heat-stroke sign; emergency now [S084, S182] |
| 4 | Body burning hot to the touch, with dry hot skin or heavy sweating | ကိုယ်ကို ထိကြည့်ရင် မီးလို ပူနေတာ (အသားအရေ ခြောက်ပြီး ပူနေတာ ဒါမှမဟုတ် ချွေး ရွှဲနေတာ) | `emergency_now` | heat-stroke sign (very high body temperature); emergency now [S084, S182] |
| 5 | Fast breathing or shortness of breath, or a fast heartbeat | အသက်ရှူ မြန်တာ ဒါမှမဟုတ် မောတာ၊ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ | `emergency_now` | heat-stroke sign; emergency now [S182] |
| 6 | Headache, dizziness, or feeling sick | ခေါင်းကိုက်တာ၊ မူးတာ ဒါမှမဟုတ် ပျို့တာ | `watch` | heat-exhaustion sign [S084, S182] |
| 7 | Very weak, very thirsty, cramps, or easily annoyed | အရမ်း အားမရှိတာ၊ အရမ်း ရေငတ်တာ၊ ကြွက်တက်တာ ဒါမှမဟုတ် စိတ်တိုလွယ်တာ | `watch` | heat-exhaustion sign [S084, S182] |
| 8 | Sweating heavily, pale and clammy skin | ချွေး အရမ်းများများ ထွက်တာ၊ အသားအရေ ဖြူဖျော့ စေးကပ်နေတာ | `watch` | heat-exhaustion sign [S084, S182] |
| 9 | Peeing much less than usual | ပုံမှန်ထက် ဆီး အများကြီး နည်းသွားတာ | `urgent_today` | heat-exhaustion sign [S084]; opens SIGN-URINE-01 [S122] |
| 10 | Still unwell after 30 minutes of resting in a cool place, cooling and drinking fluids | အေးတဲ့နေရာမှာ နားပြီး ရေအေးနဲ့ အပူချိန်ချ၊ ရေသောက်တာ မိနစ် ၃၀ ကြာပြီးတာတောင် မသက်သာသေးတာ | `emergency_now` | heat-stroke sign; emergency now [S182] |
| 11 | None of these now | အခု ဒါတွေ တစ်ခုမှ မရှိတော့ပါ | `—` | keep watching |

### `SIGN-FAINT-01` (Active · common · cadence/slot: 7)
- **EN:** About the fainting: tick everything that happened.
- **MM:** မေ့လဲသွားတာနဲ့ ပတ်သက်ပြီး ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[27]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Not breathing, or could not be woken up within 1 minute | အသက် မရှူတာ ဒါမှမဟုတ် ၁ မိနစ်အတွင်း ပြန်မနိုးလာတာ | `emergency_now` | emergency now [S180] |
| 2 | Has not fully recovered, or has trouble speaking or moving | ပြန်လည် မသက်သာသေးတာ၊ ဒါမှမဟုတ် စကားပြောရ လှုပ်ရှားရ ခက်တာ | `emergency_now` | emergency now [S180] |
| 3 | Chest pain, or a pounding, fluttering or irregular heartbeat | ရင်ဘတ် နာတာ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ၊ တဖျပ်ဖျပ် ခုန်မမှန်တာ | `emergency_now` | emergency now [S180] |
| 4 | Shaking or jerking (had a seizure or fit) | တက်တာ ဒါမှမဟုတ် အကြောဆွဲတာ | `emergency_now` | emergency now [S180] |
| 5 | Fainted while exercising, or while lying down | လေ့ကျင့်ခန်း လုပ်နေတုန်း ဒါမှမဟုတ် လှဲနေတုန်း မေ့လဲတာ | `emergency_now` | emergency now [S180] |
| 6 | Seriously hurt yourself before or after fainting | မေ့လဲခင် ဒါမှမဟုတ် လဲကျပြီး ပြင်းပြင်းထန်ထန် ဒဏ်ရာရသွားတာ | `emergency_now` | emergency now [S180] |
| 7 | None of options 1–6, and happened in hot weather | အပေါ်က ၁–၆ မပါဘဲ ပူတဲ့ရာသီဥတုထဲမှာ ဖြစ်တာ | `watch` | opens SIGN-HEAT-01 [S182] |
| 8 | None of options 1–7 (fainted and woke up quickly) | အပေါ်က ၁–၇ မဟုတ်ပါ (မေ့လဲပြီး မြန်မြန် ပြန်နိုးလာတာ) | `see_soon` | see a doctor soon [S180] |

### `SIGN-PREG-01` (Inactive container · common · cadence/slot: rule)
- **EN:** Are you pregnant now, or did you give birth in the last few weeks? Then: which of these do you have now, or had in the past 7 days? Tick all that apply.
- **MM:** အခု ကိုယ်ဝန် ရှိနေပါသလား၊ ဒါမှမဟုတ် ပြီးခဲ့တဲ့ ရက်သတ္တပတ် အနည်းငယ်အတွင်း ကလေး မွေးခဲ့ပါသလား။ ပြီးရင် — အခု ဒါမှမဟုတ် လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ဖြစ်ခဲ့တာ အားလုံးကို ရွေးပါ။

### `SIGN-PREG-01A` (Active · female · cadence/slot: 7)
- **EN:** Are you pregnant now, or did you give birth in the last few weeks?
- **MM:** အခု ကိုယ်ဝန် ရှိနေပါသလား၊ ဒါမှမဟုတ် လွန်ခဲ့တဲ့ ရက်သတ္တပတ်အနည်းငယ်အတွင်း ကလေးမွေးထားပါသလား။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[29]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | I am pregnant now | အခု ကိုယ်ဝန် ရှိနေပါတယ် | `—` | part B is asked; offered as a profile update |
| 2 | I gave birth in the last few weeks | ပြီးခဲ့တဲ့ ရက်သတ္တပတ် အနည်းငယ်အတွင်း ကလေး မွေးခဲ့ပါတယ် | `—` | part B is asked [S150] |
| 3 | Neither | နှစ်ခုလုံး မဟုတ်ပါ | `—` | part B is not asked |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | part B is still asked (safe wording) |

### `SIGN-PREG-01B` (Active · female · cadence/slot: 7)
- **EN:** Do you have any of these danger signs? Tick all that apply.
- **MM:** အောက်ပါ အန္တရာယ် လက္ခဏာတွေထဲက ဘာတွေ ရှိပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-PREG-01A","options":[1,2,4],"or_pregnant_parent":{"code":"SIGN-SCREEN-01","options":[29]}}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | A severe headache that does not go away with a painkiller such as paracetamol | ပါရာစီတမောလို အကိုက်အခဲပျောက်ဆေး သောက်တာတောင် မပျောက်တဲ့ ပြင်းထန်တဲ့ ခေါင်းကိုက်တာ | `urgent_today` | urgent, get checked immediately [S150, S151] |
| 2 | Blurred vision, flashing lights, or seeing spots | အမြင် ဝါးတာ၊ မီးလက်သလို မြင်တာ ဒါမှမဟုတ် အစက်အပြောက်တွေ မြင်တာ | `urgent_today` | urgent, get checked immediately [S150, S151] |
| 3 | Pain below the ribs (upper belly) | နံရိုးအောက် (ဗိုက်အပေါ်ပိုင်း) မှာ နာတာ | `urgent_today` | urgent, get checked immediately [S150, S151] |
| 4 | Sudden swelling of the face, hands or feet | မျက်နှာ၊ လက် ဒါမှမဟုတ် ခြေထောက် ရုတ်တရက် ရောင်လာတာ | `urgent_today` | urgent, get checked immediately [S150, S151] |
| 5 | Feeling very unwell | အရမ်း နေမကောင်း ဖြစ်တာ | `urgent_today` | urgent, get checked immediately [S150] |
| 6 | Heartburn that does not go away with heartburn medicine | ရင်ပူဆေး သောက်တာတောင် မပျောက်တဲ့ ရင်ပူတာ | `urgent_today` | urgent, get checked immediately [S150] |
| 7 | Vomiting | အန်တာ | `urgent_today` | urgent, get checked immediately [S150]; see the warning rule [S151] |
| 8 | A fit (seizure) | တက်တာ (အကြောဆွဲတာ) | `emergency_now` | emergency now (bank's mapping) [S150, S151] |
| 9 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | see the warning rule |

### `SIGN-WOMEN-01` (Active · female · cadence/slot: 7 · **Sensitive**)
- **EN:** About the bleeding: tick everything that is true. You can skip this question.
- **MM:** သွေးဆင်းတာနဲ့ ပတ်သက်ပြီး ကိုက်ညီတာ အားလုံးကို ရွေးပါ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[30]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Bleeding after my periods stopped for good (after the menopause), even a little or only once | ရာသီ လုံးဝ ဆုံးသွားပြီးနောက် (သွေးဆုံးပြီးနောက်) သွေးဆင်းတာ — နည်းနည်းလေး ဒါမှမဟုတ် တစ်ခါပဲ ဖြစ်ရင်တောင် | `within_2_weeks` | 55+ and under 55: urgent within 2 weeks [S129, S132] |
| 2 | Bleeding between periods | ရာသီ နှစ်ခါကြား ရက်တွေမှာ သွေးဆင်းတာ | `see_soon` | see a doctor soon [S130, S131] |
| 3 | Bleeding during or after sex | လိင်ဆက်ဆံနေစဉ် ဒါမှမဟုတ် ပြီးနောက် သွေးဆင်းတာ | `see_soon` | see a doctor soon [S130, S131] |
| 4 | Very heavy periods: changing a pad every 1 to 2 hours, periods lasting more than 7 days, clots bigger than about 2.5 cm, or blood coming through to clothes or bedding | ရာသီသွေး အရမ်းများတာ — ၁ နာရီ ဒါမှမဟုတ် ၂ နာရီတိုင်း အမျိုးသမီးသုံး ပက်ဒ် လဲရတာ၊ ရာသီ ၇ ရက်ထက် ပိုကြာတာ၊ ၂.၅ စင်တီမီတာလောက်ထက် ကြီးတဲ့ သွေးခဲတွေ ပါတာ၊ ဒါမှမဟုတ် အဝတ်အစား ဒါမှမဟုတ် အိပ်ရာကို သွေး ပေါက်ထွက်တာ | `see_soon` | see a doctor soon [S133] |
| 5 | My period is late or missed, and I have bleeding and pain in my belly | ရာသီ နောက်ကျနေတာ ဒါမှမဟုတ် မလာတာ၊ ပြီးတော့ သွေးဆင်းပြီး ဗိုက်ထဲ နာတယ် | `urgent_today` | follow-up checks emergency signs; else urgent today (possible ectopic pregnancy) [S131, S184] |
| 6 | I am pregnant and bleeding | ကိုယ်ဝန် ရှိနေပြီး သွေးဆင်းနေတယ် | `urgent_today` | follow-up checks emergency signs; else urgent today [S183] |
| 7 | Prefer not to answer | မဖြေလိုပါ | `—` | stores nothing |
| 8 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-WOMEN-02` (Inactive container · common · cadence/slot: rule)
- **EN:** In the past month, which of these did you have? Then: how often? You can skip this question.
- **MM:** လွန်ခဲ့တဲ့ ၁ လအတွင်း အောက်ပါအရာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ပြီးရင် — ဘယ်လောက် ခဏခဏ ဖြစ်ခဲ့ပါသလဲ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။

### `SIGN-WOMEN-02A` (Active · female · cadence/slot: 7 · **Sensitive**)
- **EN:** Which of these have you had? Tick all that apply.
- **MM:** အောက်ပါ လက္ခဏာတွေထဲက ဘာတွေ ဖြစ်ခဲ့ပါသလဲ။ ရှိတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[32]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | A bloated, swollen-feeling belly that does not go down | ဗိုက်ပွပြီး ဖောင်းနေသလို ခံစားရတာ၊ ပြန်မကျသွားဘူး | `—` | ovarian-cancer sign when it keeps happening [S129] |
| 2 | Feeling full quickly when eating | နည်းနည်း စားရုံနဲ့ ဗိုက် မြန်မြန် ပြည့်တာ | `—` | as A1 [S129] |
| 3 | Losing my appetite | စားချင်စိတ် ပျောက်တာ | `—` | as A1 [S129]; opens SIGN-WEIGHT-01 [S110] |
| 4 | Pain in the lower belly or the pelvis | ဗိုက်အောက်ပိုင်း ဒါမှမဟုတ် ဆီးစပ်ပိုင်းမှာ နာတာ | `—` | as A1 [S129] |
| 5 | Needing to pee more often or more urgently | ဆီး ပိုခဏခဏ သွားချင်တာ ဒါမှမဟုတ် ဆီး မအောင့်နိုင်တာ | `—` | as A1 [S129] |
| 6 | Prefer not to answer | မဖြေလိုပါ | `—` | stores nothing |
| 7 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | `—` | asked again next month |

### `SIGN-WOMEN-02B` (Active · female · cadence/slot: 7 · **Sensitive**)
- **EN:** How often has this happened in the past month?
- **MM:** လွန်ခဲ့တဲ့ တစ်လအတွင်း ဒီလက္ခဏာတွေ ဘယ်နှကြိမ်လောက် ဖြစ်ခဲ့ပါသလဲ။
- **Trigger:** `{"code":"SIGN-WOMEN-02A","options":[1,2,3,4,5]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | More than 12 times in the past month, or nearly all the time | လွန်ခဲ့တဲ့ ၁ လအတွင်း ၁၂ ကြိမ်ထက် ပိုဖြစ်တယ်၊ ဒါမှမဟုတ် အမြဲလိုလို ဖြစ်နေတယ် | `see_soon` | see a doctor soon, ask about tests [S129] |
| 2 | 12 times or fewer | ၁၂ ကြိမ် ဒါမှမဟုတ် အဲဒီထက် နည်းတယ် | `watch` | 50+ see a doctor soon; under 50 keep watching [S129] |
| 3 | I'm not sure | မသေချာပါ | `watch` | as B2 |

### `SIGN-BREAST-01` (Active · female · cadence/slot: 7 · **Sensitive**)
- **EN:** What did you notice in your breast or armpit? Tick all that apply. You can skip this question.
- **MM:** ရင်သား ဒါမှမဟုတ် ချိုင်းမှာ ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[31]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | A lump or swelling in the breast or chest | ရင်သား ဒါမှမဟုတ် ရင်ဘတ်မှာ အဖု ဒါမှမဟုတ် ရောင်တာ | `within_2_weeks` | 30+ urgent within 2 weeks; under 30 see a doctor soon [S129, S134] |
| 2 | A lump or swelling in the armpit | ချိုင်းမှာ အဖု ဒါမှမဟုတ် ရောင်တာ | `within_2_weeks` | 30+ urgent within 2 weeks; under 30 see a doctor soon [S129, S134] |
| 3 | The skin of the breast has changed: dimpled like orange peel, or darker or redder than usual | ရင်သားက အသားအရေ ပြောင်းလဲတာ — လိမ္မော်သီးအခွံလို အပေါက်သေးသေးလေးတွေ ချိုင့်နေတာ၊ ဒါမှမဟုတ် ပုံမှန်ထက် ညိုလာတာ နီလာတာ | `within_2_weeks` | urgent, within 2 weeks [S129, S134] |
| 4 | One or both breasts changed in size or shape | ရင်သား တစ်ဖက် ဒါမှမဟုတ် နှစ်ဖက်လုံး အရွယ်အစား ဒါမှမဟုတ် ပုံသဏ္ဌာန် ပြောင်းလဲတာ | `see_soon` | see a doctor soon [S134] |
| 5 | A change in a nipple: liquid coming out when not pregnant or breastfeeding (it may have blood in it), the nipple turning inwards, or a rash on it | နို့သီးခေါင်း ပြောင်းလဲတာ — ကိုယ်ဝန်မရှိ၊ နို့မတိုက်ဘဲ အရည် ထွက်တာ (သွေး ပါနိုင်တယ်)၊ နို့သီးခေါင်း အထဲကို ချိုင့်ဝင်သွားတာ ဒါမှမဟုတ် အနီကွက် အဖုအပိမ့် ထွက်တာ | `within_2_weeks` | see the follow-up [S129, S134] |
| 6 | Pain in the breast or armpit, and nothing else | တခြား ဘာမှ မရှိဘဲ ရင်သား ဒါမှမဟုတ် ချိုင်းမှာ နာတာ | `watch` | keep watching; see the warning rule [S134] |
| 7 | Prefer not to answer | မဖြေလိုပါ | `—` | stores nothing |
| 8 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week |

### `SIGN-MEN-01` (Active · male · cadence/slot: 7 · **Sensitive**)
- **EN:** In the past month, how often did you have trouble getting an erection or keeping it? You can skip this question.
- **MM:** လွန်ခဲ့တဲ့ ၁ လအတွင်း လိင်တံ မတောင်တာ ဒါမှမဟုတ် ကြာကြာ မတောင်နိုင်တာ ဘယ်လောက် ခဏခဏ ဖြစ်ခဲ့ပါသလဲ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[33]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Never | မဖြစ်ခဲ့ပါ | `—` | no sign |
| 2 | Only now and then (for example when tired, stressed, or after drinking alcohol) | တစ်ခါတလေပဲ (ဥပမာ — ပင်ပန်းတဲ့အခါ၊ စိတ်ဖိစီးတဲ့အခါ ဒါမှမဟုတ် အရက် သောက်ပြီးတဲ့အခါ) | `watch` | keep watching [S135] |
| 3 | It keeps happening (most times, or again and again) | ခဏခဏ ဖြစ်နေတယ် (အကြိမ်တော်တော်များများ) | `see_soon` | see a doctor soon for a heart and blood-vessel check [S135, S136, S138] |
| 4 | I'm not sure | မသေချာပါ | `—` | asked again next month |
| 5 | Prefer not to answer | မဖြေလိုပါ | `—` | stores nothing |

### `SIGN-GENITAL-01` (Active · common · cadence/slot: 7 · **Sensitive**)
- **EN:** What did you notice on or around your private parts? Tick all that apply. You can skip this question.
- **MM:** လိင်အင်္ဂါ ဒါမှမဟုတ် အနားတစ်ဝိုက်မှာ ဘာတွေကို သတိထားမိပါသလဲ။ ဖြစ်တာ အားလုံးကို ရွေးပါ။ ဒီမေးခွန်းကို မဖြေဘဲ ကျော်လို့ ရပါတယ်။
- **Trigger:** `{"code":"SIGN-SCREEN-01","options":[34,35]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Sores or ulcers | အနာ ဒါမှမဟုတ် အနာပေါက် | `within_2_weeks` | see a doctor soon; urgent within 2 weeks if persistent/unhealed [S110, S129, S139, S140] |
| 2 | Blisters | အရည်ကြည်ဖု | `see_soon` | see a doctor soon [S140] |
| 3 | Warts, lumps or skin growths | ကြွက်နို့၊ အဖု ဒါမှမဟုတ် အသားပို ထွက်တာ | `within_2_weeks` | see a doctor soon; urgent within 2 weeks if persistent/unexplained [S110, S129, S140] |
| 4 | Unusual discharge from the vagina, penis or bottom | မိန်းမကိုယ်၊ လိင်တံ ဒါမှမဟုတ် စအိုက ပုံမှန်မဟုတ်တဲ့ အရည် ထွက်တာ | `see_soon` | see a doctor soon; women 55+ first-time urgent within 2 weeks [S129, S139, S140] |
| 5 | Itching, or thrush that keeps coming back | ယားတာ ဒါမှမဟုတ် မှိုပိုး ခဏခဏ ပြန်ဖြစ်တာ | `see_soon` | see a doctor soon; blood-sugar test [S126, S140] |
| 6 | A rash | အနီကွက် အဖုအပိမ့် ထွက်တာ | `see_soon` | see a doctor soon [S140] |
| 7 | Pain or burning when peeing | ဆီးသွားရင် နာတာ ဒါမှမဟုတ် ပူစပ်တာ | `see_soon` | opens SIGN-URINE-01 [S124] AND keeps STI test reminder [S140] |
| 8 | (men) A painless lump, swelling, or change in shape or feel of a testicle | (အမျိုးသားများ) ဝှေးစေ့မှာ နာကျင်မှု မရှိဘဲ အဖုထွက်တာ၊ ရောင်တာ ဒါမှမဟုတ် ပုံသဏ္ဌာန်၊ အထိအတွေ့ ပြောင်းလဲတာ | `within_2_weeks` | urgent, within 2 weeks [S110] |
| 9 | Prefer not to answer | မဖြေလိုပါ | `—` | stores nothing |
| 10 | None of these, or I'm not sure | ဒါတွေ တစ်ခုမှ မရှိပါ၊ ဒါမှမဟုတ် မသေချာပါ | `—` | asked again next week; most STIs give no signs [S139, S140] |

### `TREND-WEIGHT-01` (Active · common · cadence/slot: 30)
- **EN:** How much do you weigh? Use a reading from a scale in the past 7 days.
- **MM:** သင့် ကိုယ်အလေးချိန် ဘယ်လောက် ရှိပါသလဲ။ လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း ချိန်ခွင်နဲ့ ချိန်ထားတဲ့ အလေးချိန်ကို ဖြည့်ပါ။

### `TREND-WEIGHT-01B` (Active · common · cadence/slot: 30)
- **EN:** Did this weight gain come on suddenly, over a few days?
- **MM:** ဒီကိုယ်အလေးချိန်က ရက်အနည်းငယ်အတွင်း ရုတ်တရက် တက်လာတာလား။
- **Trigger:** `{"code":"TREND-WEIGHT-01","condition":"heart_failure_gain"}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့ | `urgent_today` | sudden weight gain in heart failure: urgent_today [S106] |
| 2 | No | မဟုတ်ပါ | `—` | not sudden |
| 3 | I don't know | မသိပါ | `—` | no information |

### `TREND-WAIST-01` (Active · common · cadence/slot: 90)
- **EN:** Please measure your waist with a tape measure. Find the bottom of your ribs and the top of your hip bone, and measure in the middle between them. For many people this is at the belly button. Do not use your trouser size. What is your waist size?
- **MM:** ပေကြိုး (တိုင်းကြိုး) နဲ့ ခါးလုံးပတ်ကို တိုင်းပေးပါ။ နံရိုး အောက်ဆုံးနဲ့ တင်ပဆုံရိုး ထိပ်ကို စမ်းကြည့်ပြီး နှစ်ခုရဲ့ အလယ်မှာ ပတ်တိုင်းပါ။ လူအများစုအတွက် ဒီနေရာက ချက်နေရာ ဖြစ်ပါတယ်။ ဘောင်းဘီ ဆိုဒ်ကို မသုံးပါနဲ့။ ခါးလုံးပတ် ဘယ်လောက် ရှိပါသလဲ။

### `TREND-BP-01` (Inactive container · common · cadence/slot: rule)
- **EN:** In the past 7 days, was your blood pressure measured? If yes, write the numbers from the last time.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးပေါင်ချိန် တိုင်းခဲ့ပါသလား။ တိုင်းခဲ့ရင် နောက်ဆုံး တိုင်းခဲ့တဲ့ ကိန်းဂဏန်းတွေကို ဖြည့်ပါ။

### `TREND-BP-01A` (Active · common · cadence/slot: 30)
- **EN:** In the past 7 days, was your blood pressure measured? If yes, write the numbers from the last time.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးပေါင်ချိန် တိုင်းခဲ့ပါသလား။ တိုင်းခဲ့ရင် နောက်ဆုံး တိုင်းခဲ့တဲ့ ကိန်းဂဏန်းတွေကို ဖြည့်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes, at home with my own machine | ဟုတ်ကဲ့၊ အိမ်မှာ ကိုယ်ပိုင် စက်နဲ့ တိုင်းခဲ့ပါတယ် | `—` | home reading; high at 135/85 or more [S148]; part B is asked |
| 2 | Yes, by a health worker, at a clinic or at a pharmacy | ဟုတ်ကဲ့၊ ကျန်းမာရေးဝန်ထမ်း၊ ဆေးခန်း ဒါမှမဟုတ် ဆေးဆိုင်မှာ တိုင်းခဲ့ပါတယ် | `—` | high at 140/90 or more [S147, S148]; part B is asked |
| 3 | No, I don't have a machine | မတိုင်းခဲ့ပါ၊ စက် မရှိပါ | `—` | no reading; see warning rule (g) [S148] |
| 4 | No, not in the past 7 days | မတိုင်းခဲ့ပါ၊ ဒီ ၇ ရက်အတွင်း မတိုင်းဖြစ်ပါ | `—` | no reading; see warning rule (g) |
| 5 | I don't know | မသိပါ | `—` | no information |

### `TREND-BP-01C` (Active · common · cadence/slot: 30)
- **EN:** Your reading is 180/120 or higher. Do you have any of these now? Tick all that apply.
- **MM:** သင့် သွေးပေါင်ချိန်က ၁၈၀/၁၂၀ သို့မဟုတ် အဲဒီထက် မြင့်နေပါတယ်။ အခု အောက်ပါအရာတွေထဲက တစ်ခုခု ဖြစ်နေပါသလား။ ဖြစ်နေတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"TREND-BP-01B","any_row_min":{"opt_1":180,"opt_2":120,"opt_3":180,"opt_4":120}}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | A severe headache | ပြင်းပြင်းထန်ထန် ခေါင်းကိုက်တာ | `emergency_now` | emergency now with the reading [S147] |
| 2 | Chest pain | ရင်ဘတ် နာတာ | `emergency_now` | emergency now with the reading [S147, S152] |
| 3 | Dizziness | မူးဝေတာ | `emergency_now` | emergency now with the reading [S147] |
| 4 | Hard to breathe | အသက်ရှူရ ခက်တာ | `emergency_now` | emergency now with the reading [S147] |
| 5 | Feeling sick or vomiting | ပျို့တာ ဒါမှမဟုတ် အန်တာ | `emergency_now` | emergency now with the reading [S147] |
| 6 | Blurred vision or other changes in seeing | အမြင် ဝါးတာ ဒါမှမဟုတ် အမြင် တခြားပုံ ပြောင်းတာ | `emergency_now` | emergency now with the reading [S147] |
| 7 | Feeling very anxious | အရမ်း စိုးရိမ် ပူပန်နေတာ | `emergency_now` | emergency now with the reading [S147]; on WHO's list, the doctor may decide to narrow it |
| 8 | Confused | စိတ်ရှုပ်ထွေးတာ | `emergency_now` | emergency now with the reading [S147, S152] |
| 9 | Buzzing in the ears | နားထဲမှာ တဝီဝီ မြည်နေတာ | `emergency_now` | emergency now with the reading [S147] |
| 10 | A nosebleed | နှာခေါင်း သွေးလျှံတာ | `emergency_now` | emergency now with the reading [S147] |
| 11 | The heartbeat feels irregular | နှလုံးခုန်တာ မမှန်ဘူးလို့ ခံစားရတာ | `emergency_now` | emergency now with the reading [S147] |
| 12 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | `—` | warning rule (b): rest 5 minutes and measure again [S149] |

### `TREND-BP-01D` (Active · common · cadence/slot: 30)
- **EN:** In the past month, did you feel dizzy, or fall, when you stood up?
- **MM:** လွန်ခဲ့တဲ့ တစ်လအတွင်း ထိုင်ရာ ဒါမှမဟုတ် လှဲရာက ထရပ်လိုက်တဲ့အခါ မူးတာ ဒါမှမဟုတ် လဲကျတာ ဖြစ်ခဲ့ပါသလား။
- **Trigger:** `{"code":"TREND-BP-01B","any_row_lt":{"opt_1":90,"opt_2":60,"opt_3":90,"opt_4":60},"or_profile":"bp_standing_risk"}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | No | မဖြစ်ခဲ့ပါ | `—` | — |
| 2 | Yes | ဖြစ်ခဲ့ပါတယ် | `see_soon` | see a doctor soon; ask for a standing blood-pressure check [S152] |
| 3 | I don't know | မသိပါ | `—` | asked again next month |

### `TREND-BP-01B` (Active · common · cadence/slot: 30)
- **EN:** Write your blood pressure numbers (mmHg). If you measured twice 1–2 minutes apart, you can add the second reading too.
- **MM:** သင့် သွေးပေါင်ချိန် ကိန်းဂဏန်းများ (mmHg) ကို ရိုက်ထည့်ပါ။ ၁-၂ မိနစ်ခြားပြီး နှစ်ကြိမ် တိုင်းထားပါက ဒုတိယအကြိမ် တိုင်းတာချက်ကိုပါ ထည့်နိုင်ပါသည်။
- **Trigger:** `{"code":"TREND-BP-01A","options":[1,2]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Reading 1 — Top number (systolic) | ပထမအကြိမ် — အပေါ်သွေး (systolic) | `—` | systolic mmHg [S147, S149] |
| 2 | Reading 1 — Bottom number (diastolic) | ပထမအကြိမ် — အောက်သွေး (diastolic) | `—` | diastolic mmHg [S147, S149] |
| 3 | Reading 2 — Top number (optional) | ဒုတိယအကြိမ် — အပေါ်သွေး (ထည့်လိုက ထည့်ရန်) | `—` | optional second systolic reading [S149, S152] |
| 4 | Reading 2 — Bottom number (optional) | ဒုတိယအကြိမ် — အောက်သွေး (ထည့်လိုက ထည့်ရန်) | `—` | optional second diastolic reading [S149, S152] |

### `TREND-SUGAR-01` (Inactive container · common · cadence/slot: rule)
- **EN:** In the past 7 days, did you check your blood sugar with a meter? If yes, write your last reading and when you took it.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးချိုတိုင်းစက်နဲ့ သွေးထဲက သကြားဓာတ်ကို တိုင်းခဲ့ပါသလား။ တိုင်းခဲ့ရင် နောက်ဆုံး တိုင်းခဲ့တဲ့ ကိန်းဂဏန်းနဲ့ ဘယ်အချိန်မှာ တိုင်းခဲ့လဲဆိုတာကို ဖြည့်ပါ။

### `TREND-SUGAR-01A` (Active · common · cadence/slot: 7)
- **EN:** In the past 7 days, did you check your blood sugar with a meter? If yes, write your last reading and when you took it.
- **MM:** လွန်ခဲ့တဲ့ ၇ ရက်အတွင်း သွေးချိုတိုင်းစက်နဲ့ သွေးထဲက သကြားဓာတ်ကို တိုင်းခဲ့ပါသလား။ တိုင်းခဲ့ရင် နောက်ဆုံး တိုင်းခဲ့တဲ့ ကိန်းဂဏန်းနဲ့ ဘယ်အချိန်မှာ တိုင်းခဲ့လဲဆိုတာကို ဖြည့်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ တိုင်းခဲ့ပါတယ် | `—` | part B is asked |
| 2 | No, my doctor has not asked me to check at home | မတိုင်းခဲ့ပါ၊ အိမ်မှာ တိုင်းဖို့ ဆရာဝန်က မပြောထားပါ | `—` | no reading; the doctor sets when to check [S158] |
| 3 | No, I don't have a meter | မတိုင်းခဲ့ပါ၊ သွေးချိုတိုင်းစက် မရှိပါ | `—` | no reading [S158] |
| 4 | No, not in the past 7 days | မတိုင်းခဲ့ပါ၊ ဒီ ၇ ရက်အတွင်း မတိုင်းဖြစ်ပါ | `—` | no reading |
| 5 | I don't know | မသိပါ | `—` | no information |

### `TREND-SUGAR-01B` (Active · common · cadence/slot: 7)
- **EN:** When was your blood sugar reading taken?
- **MM:** သွေးချို ဘယ်အချိန်မှာ တိုင်းခဲ့ပါသလဲ။
- **Trigger:** `{"code":"TREND-SUGAR-01A","options":[1]}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Before eating (in the morning before food, or before a meal) | အစာ မစားခင် (မနက် ဘာမှ မစားခင် ဒါမှမဟုတ် ထမင်း မစားခင်) | `—` | target 80–130 mg/dL [S158] |
| 2 | 1 to 2 hours after a meal | ထမင်းစားပြီး ၁ နာရီကနေ ၂ နာရီအတွင်း | `—` | target below 180 mg/dL [S158] |
| 3 | At another time | တခြား အချိန်မှာ | `—` | no target band; the low rule still applies [S157] |
| 4 | I don't remember | မမှတ်မိပါ | `—` | no target band; the low rule still applies [S157] |

### `TREND-SUGAR-01C` (Active · common · cadence/slot: 7)
- **EN:** Your reading is above target. Do you have any of these now? Tick all that apply.
- **MM:** သင့် သွေးချိုက သတ်မှတ်ပမာဏထက် များနေပါတယ်။ အခု အောက်ပါအရာတွေထဲက တစ်ခုခု ဖြစ်နေပါသလား။ ဖြစ်နေတာ အားလုံးကို ရွေးပါ။
- **Trigger:** `{"code":"TREND-SUGAR-01R","sugar_above_target_ref":"TREND-SUGAR-01B"}`

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Feeling sick, vomiting, or stomach pain | ပျို့တာ၊ အန်တာ ဒါမှမဟုတ် ဗိုက်နာတာ | `emergency_now` | emergency now with a high reading [S128] |
| 2 | Breathing faster, or heart beating faster, than usual | ပုံမှန်ထက် အသက်ရှူ မြန်တာ ဒါမှမဟုတ် နှလုံးခုန် မြန်တာ | `emergency_now` | emergency now with a high reading [S128] |
| 3 | Very drowsy, struggling to stay awake | အရမ်း အိပ်ငိုက်ပြီး နိုးနိုးကြားကြား နေရ ခက်တာ | `emergency_now` | emergency now with a high reading [S128] |
| 4 | Breath smells fruity, like sweets | အသက်ရှူရင် သကြားလုံးလို သစ်သီးနံ့ ချိုချို ထွက်တာ | `emergency_now` | emergency now with a high reading [S128] |
| 5 | Confused, or hard to concentrate | စိတ်ရှုပ်ထွေးတာ ဒါမှမဟုတ် အာရုံ မစူးစိုက်နိုင်တာ | `emergency_now` | emergency now with a high reading [S128] |
| 6 | None of these | ဒါတွေ တစ်ခုမှ မရှိပါ | `—` | warning rule (b) |

### `TREND-SUGAR-01R` (Active · common · cadence/slot: 7)
- **EN:** Write your blood sugar reading (you can switch between mg/dL and mmol/L).
- **MM:** သင့် သွေးချို တိုင်းတာချက် ကိန်းဂဏန်းကို ရိုက်ထည့်ပါ (mg/dL နှင့် mmol/L ပြောင်း၍ ရွေးနိုင်ပါသည်)။
- **Trigger:** `{"code":"TREND-SUGAR-01B","options":[1,2,3,4]}`

### `TREND-SUGAR-02` (Active · common · cadence/slot: 180)
- **EN:** In the past 6 months, did you have an HbA1c blood test (the "3-month average" sugar test in your profile)? If yes, what was the result?
- **MM:** လွန်ခဲ့တဲ့ ၆ လအတွင်း HbA1c သွေးစစ်ဆေးချက် (ပရိုဖိုင်ထဲက "၃ လ ပျမ်းမျှ သကြား" စစ်ဆေးချက်) စစ်ခဲ့ပါသလား။ စစ်ခဲ့ရင် အဖြေ ဘယ်လောက် ရခဲ့ပါသလဲ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ စစ်ခဲ့ပါတယ် | `—` | the result is asked; offered as a profile update |
| 2 | No | မစစ်ခဲ့ပါ | `—` | reminder: at least twice a year [S158] |
| 3 | I don't know what this test is | ဒီစစ်ဆေးချက်ကို မသိပါ | `—` | a one-line explanation and the reminder [S158] |

### `TREND-SUGAR-02B` (Active · common · cadence/slot: 180)
- **EN:** What was your HbA1c result (%)?
- **MM:** HbA1c စစ်ဆေးချက် အဖြေ ဘယ်လောက် (%) ရခဲ့ပါသလဲ။
- **Trigger:** `{"code":"TREND-SUGAR-02","options":[1]}`

### `GATE-PREG-01` (Active · female · cadence/slot: 90)
- **EN:** Are you pregnant now?
- **MM:** အခု ကိုယ်ဝန် ရှိနေပါသလား။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ ကိုယ်ဝန် ရှိပါတယ် | `—` | pregnancy versions; weeks asked; offered as a profile update |
| 2 | No | မရှိပါ | `—` | usual versions; offered as a profile update |
| 3 | Not sure | မသေချာပါ | `—` | safe-for-everyone wording |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | safe-for-everyone wording; stores nothing |

### `GATE-PREG-01B` (Active · female · cadence/slot: 90)
- **EN:** How many weeks pregnant are you?
- **MM:** ကိုယ်ဝန် ဘယ်နှပတ် ရှိပြီလဲ။
- **Trigger:** `{"code":"GATE-PREG-01","options":[1]}`

### `GATE-TOB-01` (Active · common · cadence/slot: 90 · **Sensitive**)
- **EN:** Do you smoke now? Count cigarettes, cheroots, a pipe or cigars.
- **MM:** အခု ဆေးလိပ် သောက်ပါသလား။ စီးကရက်၊ ဆေးပေါ့လိပ်၊ ဆေးပြင်းလိပ် ဒါမှမဟုတ် ဆေးတံ အားလုံး ထည့်တွက်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Never | ဘယ်တုန်းကမှ မသောက်ဖူးပါ | `—` | no tobacco entries; offered as a profile update |
| 2 | I used to, but I have stopped | အရင်က သောက်ဖူးပေမဲ့ အခု ရပ်လိုက်ပါပြီ | `—` | "ever smoked" rules [S110, S112]; offered as a profile update |
| 3 | Now | အခု သောက်နေပါတယ် | `—` | ACT-TOB-01 and the "ever smoked" rules; offered as a profile update |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | see Applies to; stores nothing |

### `GATE-BETEL-01` (Active · common · cadence/slot: 90 · **Sensitive**)
- **EN:** Do you chew betel quid now, with or without tobacco?
- **MM:** အခု ကွမ်း စားပါသလား။ ဆေးရွက်ကြီး ပါတာ မပါတာ နှစ်မျိုးလုံး ထည့်တွက်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Never | ဘယ်တုန်းကမှ မစားဖူးပါ | `—` | no betel entries; offered as a profile update |
| 2 | I used to, but I have stopped | အရင်က စားဖူးပေမဲ့ အခု ရပ်လိုက်ပါပြီ | `—` | mirror prompt [S112]; offered as a profile update |
| 3 | Now | အခု စားနေပါတယ် | `—` | ACT-BETEL-01 and the mirror prompt; offered as a profile update |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | see Applies to; stores nothing |

### `GATE-ALC-01` (Active · common · cadence/slot: 90 · **Sensitive**)
- **EN:** Do you drink alcohol now? Count beer, wine, spirits, palm toddy and home-made liquor.
- **MM:** အခု အရက် သောက်ပါသလား။ ဘီယာ၊ ဝိုင်၊ အရက်ပြင်း၊ ထန်းရည်နဲ့ အိမ်ချက်အရက် (တောအရက်) အားလုံး ထည့်တွက်ပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Never | ဘယ်တုန်းကမှ မသောက်ဖူးပါ | `—` | no alcohol entries; offered as a profile update |
| 2 | I used to, but I have stopped | အရင်က သောက်ဖူးပေမဲ့ အခု ရပ်လိုက်ပါပြီ | `—` | no alcohol entries; offered as a profile update |
| 3 | Now | အခု သောက်နေပါတယ် | `—` | ACT-ALC-01; offered as a profile update |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | see Applies to; stores nothing |

### `GATE-MED-01` (Active · common · cadence/slot: 90)
- **EN:** Do you take any medicine regularly, every day or most days, that a doctor or health worker gave you?
- **MM:** ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်း ပေးထားတဲ့ ဆေးကို နေ့တိုင်း ဒါမှမဟုတ် ရက်တော်တော်များများ ပုံမှန် သုံးနေပါသလား။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes, I take it | ဟုတ်ကဲ့၊ သုံးနေပါတယ် | `—` | opens the profile's medicine list |
| 2 | No regular medicine prescribed | ပုံမှန်သုံးရမယ့် ဆေး မရှိပါ | `—` | ACT-MED-01 not asked; offered as a profile update |
| 3 | I don't know | မသိပါ | `—` | general wording |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | general wording; stores nothing |
| 5 | A doctor prescribed it, but I stopped / don't take it | ဆေးပေးထားပေမယ့် မသုံးဖြစ်/ရပ်ထားပါတယ် | `—` | prescribed regular medicine, stopped or not taking; asks ACT-MED-01 adherence |

### `GATE-DIAB-01` (Active · common · cadence/slot: 90)
- **EN:** Has a doctor or health worker ever told you that you have diabetes (high blood sugar)?
- **MM:** ဆရာဝန် ဒါမှမဟုတ် ကျန်းမာရေးဝန်ထမ်းက သင့်ကို ဆီးချို (သွေးထဲမှာ သကြားဓာတ် များတဲ့ ရောဂါ) ရှိတယ်လို့ ပြောဖူးပါသလား။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes | ဟုတ်ကဲ့၊ ပြောဖူးပါတယ် | `—` | diabetes versions; follow-ups (a) and (b); offered as a profile update |
| 2 | No | မပြောဖူးပါ | `—` | no diabetes entries; offered as a profile update |
| 3 | Not sure | မသေချာပါ | `—` | without-diagnosis versions; test suggestion [S153] |
| 4 | Prefer not to answer | မဖြေလိုပါ | `—` | without-diagnosis versions; stores nothing |

### `GATE-BPDEV-01` (Active · common · cadence/slot: 90)
- **EN:** Can you get your blood pressure measured? Choose the answer that fits best.
- **MM:** သွေးပေါင်ချိန်ကို တိုင်းလို့ ရပါသလား။ အကိုက်ညီဆုံး အဖြေ တစ်ခုကို ရွေးပါ။

| # | English | Burmese | Warning Level | Research Note |
|---|---|---|---|---|
| 1 | Yes, I have a blood pressure machine at home | ဟုတ်ကဲ့၊ အိမ်မှာ သွေးပေါင်ချိန် တိုင်းစက် ရှိပါတယ် | `—` | TREND-BP-01 weekly; home band [S148, S149] |
| 2 | I can get it measured nearby (health worker, clinic or pharmacy) | အနီးနားမှာ (ကျန်းမာရေးဝန်ထမ်း၊ ဆေးခန်း ဒါမှမဟုတ် ဆေးဆိုင်မှာ) တိုင်းလို့ ရပါတယ် | `—` | TREND-BP-01 monthly [S147] |
| 3 | No | မရပါ | `—` | TREND-BP-01 monthly with the check suggestion [S148] |
| 4 | I don't know | မသိပါ | `—` | as option 3 |

## 3. Habit-to-Organ Links (`check_in_links.json`)

| Code | Effect | Strength | Organ | English Reason | Burmese Reason |
|---|---|---|---|---|---|
| `ACT-SLEEP-04` | harms | moderate | Uterus | Research suggests falling asleep on the back after 28 weeks of pregnancy raises stillbirth risk; side-sleeping is safest. | ကိုယ်ဝန် ၂၈ ပတ်နောက်ပိုင်း ပက်လက် အိပ်ပျော်ခြင်းက အန္တရာယ် ရှိနိုင်သဖြင့် ဘေးတစ်စောင်း အိပ်ခြင်းက အလုံခြုံဆုံး ဖြစ်ပါတယ်။ |
| `ACT-SLEEP-01` | harms | moderate | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-SLEEP-01` | harms | moderate | Blood Vessels | Can raise the risk of high blood pressure and stroke. | သွေးတိုးနှင့် လေဖြတ်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-SLEEP-01` | harms | moderate | Brain | Can raise the risk of stroke and depression. | လေဖြတ်ခြင်းနှင့် စိတ်ကျရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-SLEEP-01` | harms | moderate | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | harms | moderate | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | harms | moderate | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | harms | weak | Liver | Can raise the risk of fatty liver. | အသည်းအဆီဖုံးခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | harms | moderate | Mouth & Teeth | Can raise the risk of tooth decay and worn tooth enamel. | သွားပိုးစားခြင်းနှင့် သွားကြွေလွှာ ပျက်စီးခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | harms | weak | Eyes | High sugar over time raises diabetes risk, which can slowly harm tiny blood vessels in the eyes. | အချိုရည်များက ဆီးချိုဖြစ်နိုင်ခြေ တိုးစေပြီး မျက်လုံးရှိ သွေးကြောငယ်များကို တဖြည်းဖြည်း ထိခိုက်စေနိုင်ပါတယ်။ |
| `ACT-FOOD-01` | helps | moderate | Heart | Can lower the risk of heart disease. | နှလုံးရောဂါနိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-FOOD-01` | helps | moderate | Blood Vessels | Can lower the risk of blood-vessel disease. | သွေးကြောရောဂါနိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-FOOD-01` | helps | moderate | Intestine | Can lower the risk of bowel cancer and constipation. | အူမကြီးကင်ဆာနှင့် ဝမ်းချုပ်နိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-FOOD-01` | helps | weak | Pancreas | Can lower the risk of type 2 diabetes. | ဆီးချိုဖြစ်နိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-FOOD-02` | harms | weak | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-03` | harms | weak | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-03` | harms | weak | Gall Bladder | Can raise the risk of gallstones. | သည်းခြေကျောက် ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | strong | Blood Vessels | Can raise the risk of high blood pressure. | သွေးတိုး ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | strong | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | moderate | Kidney | Can raise the risk of kidney disease. | ကျောက်ကပ်ရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | moderate | Stomach | Can raise the risk of stomach cancer. | အစာအိမ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | moderate | Bone | Can raise the risk of weak bones (osteoporosis). | အရိုးပွရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | weak | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | harms | weak | Eyes | Extra salt raises blood pressure, which can put strain on tiny blood vessels in the eyes. | ဆားပိုစားခြင်းက သွေးတိုးစေပြီး မျက်လုံးရှိ သွေးကြောငယ်များကို ဖိအားများစေကာ ထိခိုက်နိုင်ခြေ တိုးစေပါတယ်။ |
| `ACT-FOOD-06` | harms | weak | Blood Vessels | Can raise the risk of high blood pressure. | သွေးတိုး ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-06` | harms | weak | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-06` | harms | weak | Kidney | Can raise the risk of kidney disease. | ကျောက်ကပ်ရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-FOOD-07` | harms | strong | Intestine | Can raise the risk of bowel cancer. | အူမကြီးကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-MOVE-01` | helps | strong | Heart | Can lower the risk of death from heart disease. | နှလုံးရောဂါကြောင့် သေဆုံးနိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-MOVE-01` | helps | strong | Blood Vessels | Can lower the risk of high blood pressure. | သွေးတိုးနိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-MOVE-01` | helps | strong | Pancreas | Can lower the risk of type 2 diabetes. | ဆီးချိုဖြစ်နိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-MOVE-01` | helps | strong | Brain | Can help mood, thinking and sleep. | စိတ်အခြေအနေ၊ စဉ်းစားနိုင်စွမ်းနှင့် အိပ်စက်ခြင်းကို ကူညီနိုင်ပါတယ်။ |
| `ACT-MOVE-01` | helps | strong | Breasts | Regular daily movement helps lower long-term breast cancer risk. | နေ့စဉ် ပုံမှန် လှုပ်ရှားမှုပြုလုပ်ခြင်းက ရေရှည် ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-MOVE-02` | helps | moderate | Muscles | Can keep your strength for daily tasks. | နေ့စဉ်အလုပ်များအတွက် ခွန်အားကို ထိန်းပေးနိုင်ပါတယ်။ |
| `ACT-SIT-01` | harms | moderate | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-SIT-01` | harms | moderate | Blood Vessels | Can raise the risk of heart and blood-vessel disease. | နှလုံးနှင့် သွေးကြောရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-SIT-01` | harms | moderate | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Lungs | Can raise the risk of lung disease, lung cancer and TB. | အဆုတ်ရောဂါ၊ အဆုတ်ကင်ဆာနှင့် တီဘီ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Brain | Can raise the risk of stroke. | လေဖြတ်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Blood Vessels | Can raise the risk of stroke. | လေဖြတ်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Stomach | Can raise the risk of stomach cancer. | အစာအိမ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Liver | Can raise the risk of liver cancer. | အသည်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Kidney | Can raise the risk of kidney cancer. | ကျောက်ကပ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Bladder | Can raise the risk of bladder cancer. | ဆီးအိမ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Intestine | Can raise the risk of bowel cancer. | အူမကြီးကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Uterus | Can raise the risk of cervical cancer. | သားအိမ်ခေါင်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Mouth & Teeth | Can raise the risk of gum disease, tooth loss, and mouth cancer. | သွားဖုံးရောဂါ၊ သွားကျွတ်ခြင်းနှင့် ခံတွင်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | strong | Eyes | Can raise the risk of cloudy vision (cataracts) and damage to the light-sensitive lining at the back of the eye. | မျက်စိတိမ်စွဲခြင်းနှင့် မျက်စိအတွင်းပိုင်း မြင်လွှာ ပျက်စီးခြင်း ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` | harms | weak | Breasts | Smoking may modestly add to long-term breast cancer risk. | ဆေးလိပ်သောက်ခြင်းက ရေရှည် ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို အနည်းငယ် ထပ်တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Lungs | Can raise the risk of lung disease, lung cancer and TB. | အဆုတ်ရောဂါ၊ အဆုတ်ကင်ဆာနှင့် တီဘီ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Brain | Can raise the risk of stroke. | လေဖြတ်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Blood Vessels | Can raise the risk of stroke. | လေဖြတ်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Stomach | Can raise the risk of stomach cancer. | အစာအိမ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Liver | Can raise the risk of liver cancer. | အသည်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Kidney | Can raise the risk of kidney cancer. | ကျောက်ကပ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Bladder | Can raise the risk of bladder cancer. | ဆီးအိမ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Intestine | Can raise the risk of bowel cancer. | အူမကြီးကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Uterus | Can raise the risk of cervical cancer. | သားအိမ်ခေါင်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Mouth & Teeth | Can raise the risk of gum disease, tooth loss, and mouth cancer. | သွားဖုံးရောဂါ၊ သွားကျွတ်ခြင်းနှင့် ခံတွင်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | strong | Eyes | Can raise the risk of cloudy vision (cataracts) and damage to the light-sensitive lining at the back of the eye. | မျက်စိတိမ်စွဲခြင်းနှင့် မျက်စိအတွင်းပိုင်း မြင်လွှာ ပျက်စီးခြင်း ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပါတယ်။ |
| `GATE-TOB-01` | harms | weak | Breasts | Smoking may modestly add to long-term breast cancer risk. | ဆေးလိပ်သောက်ခြင်းက ရေရှည် ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို အနည်းငယ် ထပ်တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-02` | harms | weak | Lungs | Can raise the risk of lung disorders. | အဆုတ်ပြဿနာများ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-02` | harms | weak | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-02` | harms | moderate | Uterus | Can raise the risk of harm to the baby during pregnancy. | ကိုယ်ဝန်ဆောင်စဉ် ကလေးကို ထိခိုက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-02` | harms | weak | Mouth & Teeth | Can irritate gums and the lining of the mouth and add to dry mouth. | သွားဖုံးနှင့် ခံတွင်းအတွင်းသားကို ရောင်ရမ်းစပ်ဖျဉ်းစေပြီး ခံတွင်းခြောက်စေနိုင်ပါတယ်။ |
| `ACT-TOB-03` | harms | strong | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-03` | harms | strong | Lungs | Can raise the risk of lung disease and lung cancer. | အဆုတ်ရောဂါနှင့် အဆုတ်ကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-03` | harms | strong | Uterus | Can raise the risk of harm to the baby during pregnancy. | ကိုယ်ဝန်ဆောင်စဉ် ကလေးကို ထိခိုက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-BETEL-01` | harms | weak | Pancreas | Can raise the risk of type 2 diabetes. | ဆီးချို (အမျိုးအစား ၂) ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-BETEL-01` | harms | weak | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-BETEL-01` | harms | weak | Blood Vessels | Can raise the risk of heart and blood-vessel disease. | နှလုံးနှင့် သွေးကြောရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-BETEL-01` | harms | strong | Mouth & Teeth | Can raise the risk of mouth cancer, gum disease, and stiffness when opening your mouth. | ခံတွင်းကင်ဆာ၊ သွားဖုံးရောဂါနှင့် ပါးစပ် ကျယ်ကျယ်ဟရ ခက်လာခြင်း ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Liver | Can raise the risk of liver disease and liver cancer. | အသည်းရောဂါနှင့် အသည်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Heart | Can raise the risk of heart disease. | နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | moderate | Blood Vessels | Can raise the risk of high blood pressure. | သွေးတိုး ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Brain | Can raise the risk of stroke, depression and anxiety. | လေဖြတ်ခြင်း၊ စိတ်ကျခြင်းနှင့် စိုးရိမ်စိတ် ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | moderate | Pancreas | Can raise the risk of swelling of the pancreas (pancreatitis). | ပန်ကရိယ ရောင်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | moderate | Stomach | Can raise the risk of bleeding and reflux. | သွေးယိုခြင်းနှင့် လေချဉ်ပြန်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Intestine | Can raise the risk of bowel cancer. | အူမကြီးကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | moderate | Lungs | Can raise the risk of TB and pneumonia. | တီဘီနှင့် အဆုတ်ရောင်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Uterus | Can raise the risk of harm to the baby during pregnancy. | ကိုယ်ဝန်ဆောင်စဉ် ကလေးကို ထိခိုက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Mouth & Teeth | Can raise the risk of mouth and throat cancer, especially alongside tobacco or betel quid. | ခံတွင်းနှင့် လည်ချောင်းကင်ဆာ ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပြီး ဆေးလိပ် သို့မဟုတ် ကွမ်းယာနှင့် တွဲသုံးပါက ပိုမိုအန္တရာယ်များပါတယ်။ |
| `ACT-ALC-01` | harms | strong | Breasts | Drinking alcohol raises breast cancer risk — even small amounts add risk over time. | အရက်သောက်ခြင်းက ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို တိုးစေပါတယ် — ပမာဏနည်းနည်းပင် ရေရှည်တွင် အန္တရာယ်တိုးစေနိုင်ပါတယ်။ |
| `ACT-PAIN-01` | harms | moderate | Stomach | Can raise the risk of stomach ulcers and bleeding. | အစာအိမ်အနာနှင့် သွေးယိုခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-PAIN-01` | harms | moderate | Kidney | Can raise the risk of kidney damage with long use or high doses. | ကြာကြာ သို့မဟုတ် များများသုံးလျှင် ကျောက်ကပ်ထိခိုက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-PAIN-01` | harms | strong | Uterus | From 20 weeks of pregnancy, ibuprofen-type painkillers can cause rare but serious kidney problems in the unborn baby. | ကိုယ်ဝန် ၂၀ ပတ်မှစ၍ အိုင်ဗျူပရိုဖင် အမျိုးအစား အကိုက်အခဲပျောက်ဆေးများသည် ဗိုက်ထဲက ကလေး၏ ကျောက်ကပ်ကို ထိခိုက်စေနိုင်ပါတယ်။ |
| `ACT-PAIN-02` | harms | moderate | Liver | Can raise the risk of liver damage above the daily limit. | တစ်နေ့ ကန့်သတ်ပမာဏထက် ပိုလျှင် အသည်းပျက်စီးခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HYG-01` | helps | moderate | Intestine | Can lower the risk of diarrhoea infections. | ဝမ်းပျက်ရောဂါကူးစက်နိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-HYG-01` | helps | moderate | Lungs | Can lower the risk of colds and chest infections. | အအေးမိခြင်းနှင့် အသက်ရှူလမ်းရောဂါကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-HYG-02` | harms | weak | Pancreas | Can raise the risk of diabetes, which gum disease affects. | သွားဖုံးရောဂါက သက်ရောက်သော ဆီးချို ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HYG-02` | harms | weak | Heart | Can raise the risk of heart disease linked with gum disease. | သွားဖုံးရောဂါနှင့် ဆက်စပ်သော နှလုံးရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HYG-02` | harms | weak | Blood Vessels | Can raise the risk of blood-vessel disease linked with gum disease. | သွားဖုံးရောဂါနှင့် ဆက်စပ်သော သွေးကြောရောဂါ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HYG-02` | harms | strong | Mouth & Teeth | Can raise the risk of tooth decay and bleeding or swollen gums. | သွားပိုးစားခြင်းနှင့် သွားဖုံးရောင်ခြင်း သို့မဟုတ် သွေးထွက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HEAT-01` | harms | moderate | Heart | Can raise the risk of strain from the heat. | အပူကြောင့် ဝန်ပိခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HEAT-01` | harms | moderate | Kidney | Can raise the risk of kidney injury from heat. | အပူကြောင့် ကျောက်ကပ်ထိခိုက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-HEAT-02` | helps | moderate | Skin | Can lower the risk of skin cancer. | အရေပြားကင်ဆာနိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-HEAT-02` | helps | moderate | Eyes | Shade and wearing a wide-brimmed hat or umbrella help cut down UV light that can cause cataracts. | အရိပ်ခိုခြင်းနှင့် အနားကျယ်ဦးထုပ် သို့မဟုတ် ထီးဆောင်းခြင်းက မျက်စိတိမ်စွဲစေနိုင်သည့် နေရောင်ခြည်ဒဏ်ကို လျှော့ချပေးနိုင်ပါတယ်။ |
