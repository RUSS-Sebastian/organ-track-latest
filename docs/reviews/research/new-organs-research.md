# Research Blueprint: Mouth & Teeth, Eyes, and Breasts

> **Provisional clinical & Burmese notice:** All organ links, warning levels, routine check-up notes, draft symptom questions, and Burmese translations in this document are **provisional — pending clinician and native Burmese review** before any public clinical release. OrganTRACK provides non-diagnostic habit tracking, deterministic red-flag escalation, and general health guidance only — **never numeric scores, grades, or medical diagnoses**.

---

## 1. Overview & Design Decisions

This research blueprint documents the medical evidence, habit links, red-flag warning signs, routine care guidance, draft bilingual symptom checks, and review checklist for expanding OrganTRACK from **16 to 19 organs**:

| Proposed ID | Organ Name (EN) | Organ Name (MM) | Visibility | Image / Icon | Privacy Shield Handling |
|---|---|---|---|---|---|
| `17` | Mouth & Teeth | ခံတွင်းနှင့် သွား | Common (all users) | `mouth3d-removebg-preview.png` / `mouth.svg` | Standard organ; sensitive habit links (betel quid, alcohol, smoking) stay masked when Privacy Shield is on. |
| `18` | Eyes | မျက်လုံး | Common (all users) | `eye3d-removebg-preview.png` / `eye.svg` | Standard organ; sensitive habit links (smoking) stay masked when Privacy Shield is on. |
| `19` | Breasts | ရင်သား | Female (`gender = female`) | `breast3d-removebg-preview.png` / `breast.svg` | **Organ-level mask required:** when Privacy Shield is ON, mask/neutralize the `Breasts` organ card on Home and header/history on Organ Detail (tap to reveal), and use a discreet icon rather than exposing an explicit breast image on shared phones. |

> **Why combine Mouth & Teeth?**  
> Daily habits (brushing, sweet drinks, betel quid, alcohol, smoking) and urgent symptoms (bleeding gums, tooth pain, non-healing mouth sores, white/red patches) overlap tightly inside the oral cavity. Keeping **Mouth & Teeth** as one card prevents empty split tiles while covering dental and oral mucosal health together.

> **Breasts visibility & edge cases:**  
> - If a user's profile gender is unset or `other`, follow the same fallback used for `Uterus` (do not assume female-specific organs unless female is selected or explicitly chosen).  
> - Men's breast signs remain out of scope for now (matching `SIGN-BREAST-01`).  
> - Mastectomy / removed-organ support (`removed` toggle) for Breasts is noted as a future follow-up if needed.

---

## 2. Organ 1: Mouth & Teeth (*ခံတွင်းနှင့် သွား*)

### 2.1 Daily Habit Connections (Reusing Existing Check-In Questions)

All six habit links below reuse questions already in `check_in_bank.json`, formatted cleanly for `check_in_links.json` and `HabitLinksTest`:

| Question Code | Habit | Rule / Targeting | Effect | Strength | Sourced Basis & Why It Matters | Plain Reason (EN) | Plain Reason (MM Draft) |
|---|---|---|---|---|---|---|---|
| `ACT-BETEL-01` | Betel quid (`ကွမ်းယာ`) | `rule: any`, `value: { min: 1 }`, `no_info: [4]`, `ruled_out_by: GATE-BETEL-01` | `harms` | `strong` | WHO/IARC classify betel quid and areca nut (with or without tobacco) as Group 1 human carcinogens; causes oral submucous fibrosis (progressive stiffness opening the mouth) and oral/oropharyngeal cancer, scaling with frequency and duration. | Can raise the risk of mouth cancer, gum disease, and stiffness when opening your mouth. | ခံတွင်းကင်ဆာ၊ သွားဖုံးရောဂါနှင့် ပါးစပ် ကျယ်ကျယ်ဟရ ခက်လာခြင်း ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပါတယ်။ |
| `ACT-ALC-01` | Alcohol | `rule: any`, `value: { min: 1 }`, `no_info: []`, `ruled_out_by: GATE-ALC-01` | `harms` | `strong` | WHO/IARC classify alcohol as a Group 1 carcinogen for oral, pharynx, and oesophageal cancers (also cited in `check-in-questions.md` for head-and-neck risk), strongly synergistic with smoking and betel quid. | Can raise the risk of mouth and throat cancer, especially alongside tobacco or betel quid. | ခံတွင်းနှင့် လည်ချောင်းကင်ဆာ ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပြီး ဆေးလိပ် သို့မဟုတ် ကွမ်းယာနှင့် တွဲသုံးပါက ပိုမိုအန္တရာယ်များပါတယ်။ |
| `ACT-HYG-02` | Brushing teeth less than twice a day | `rule: majority`, `options: [2, 3]`, `no_info: [4, 5]` | `harms` *(harms-only)* | `strong` | NHS recommends brushing twice daily (~2 min) with 1,350–1,500 ppm fluoride toothpaste ("spit, don't rinse"), especially before bed when saliva drops. Prevents tooth decay and gum disease. | Can raise the risk of tooth decay and bleeding or swollen gums. | သွားပိုးစားခြင်းနှင့် သွားဖုံးရောင်ခြင်း သို့မဟုတ် သွေးထွက်ခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-01` / `GATE-TOB-01` | Smoking (cigarettes & cheroots) | `rule: any`; `ACT-TOB-01` `value: { min: 1 }`; **`GATE-TOB-01` `options: [3]` must mirror `ACT-TOB-01` organ links** | `harms` | `strong` | WHO/NHS: tobacco damages oral tissues, lowers gum blood supply, causes periodontal disease and tooth loss, and strongly increases mouth and throat cancer risk. | Can raise the risk of gum disease, tooth loss, and mouth cancer. | သွားဖုံးရောဂါ၊ သွားကျွတ်ခြင်းနှင့် ခံတွင်းကင်ဆာ ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |
| `ACT-TOB-02` | Vaping | `rule: any`, `options: [2, 3, 4]`, `no_info: [5]` | `harms` | `weak` | Early evidence suggests vaping aerosol can irritate gums and dry out oral tissues; kept conservatively at `weak` until long-term oral cancer data mature. | Can irritate gums and the lining of the mouth and add to dry mouth. | သွားဖုံးနှင့် ခံတွင်းအတွင်းသားကို ရောင်ရမ်းစပ်ဖျဉ်းစေပြီး ခံတွင်းခြောက်စေနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | Sweet drinks | `rule: majority`, `options: [1, 2, 5, 6, 8]` *(note: review whether option 7 fruit juice should also link for enamel acid/sugar erosion)* | `harms` | `moderate` | WHO/NHS: free sugars feed acid-producing oral bacteria, accelerating enamel wear and tooth decay. | Can raise the risk of tooth decay and worn tooth enamel. | သွားပိုးစားခြင်းနှင့် သွားကြွေလွှာ ပျက်စီးခြင်း ဖြစ်နိုင်ခြေ တိုးစေနိုင်ပါတယ်။ |

> **Implementation notes for `ACT-HYG-02` (`HabitBuildUpService` & `HabitLinksTest`):**  
> - Keep `ACT-HYG-02` as **`harms`-only** (`options: [2, 3]`) matching its existing title (*"Brushing teeth less than twice a day"*); never attach a `helps` link under that same negative title.  
> - **Full-denture wearers (`option 4`):** Option `4` is rightly in `no_info: [4, 5]`. Make sure `HabitBuildUpService::enough()` does **not** permanently lock older adults with full dentures into `"Not enough answers yet"` on Mouth & Teeth just because `ACT-HYG-02` returns no scored habit!  
> - Also keep `SIGN-MOUTH-01` routed clearly to Mouth & Teeth clinic warnings.

### 2.2 Red-Flag Warning Signs (Aligned with `SIGN-MOUTH-01`, `SIGN-FEVER-01`, and `SIGN-SKIN-01`)

| Urgency Tier | Warning Signs | Action Advice (EN) | Action Advice (MM Draft) |
|---|---|---|---|
| **Emergency Now** (Same hour / A&E) | Rapid swelling of the face, tongue, lips, or throat; trouble breathing or swallowing saliva; heavy uncontrolled mouth bleeding; **OR bleeding gums after a recent fever** (Myanmar dengue warning — opens `SIGN-FEVER-01` / urgent dengue check). | Get emergency care right away — swelling in the mouth or throat can block breathing, and bleeding gums after fever needs an urgent dengue check. | မျက်နှာ၊ လျှာ သို့မဟုတ် လည်ချောင်း ရုတ်တရက် ရောင်ရမ်းလာခြင်း၊ အသက်ရှူရခက်ခြင်း၊ သွေးမတိတ်ခြင်း သို့မဟုတ် မကြာသေးမီက ဖျားပြီးနောက် သွားဖုံးသွေးထွက်ခြင်းဖြစ်ပါက အရေးပေါ်ကုသမှု ချက်ချင်းခံယူပါ။ |
| **Urgent Today / Within 2 Days** | **Bleeding gums together with unexplained easy bruising** on the skin (cross-check blood/platelet conditions via `SIGN-SKIN-01`!). | See a doctor urgently within 2 days to check blood clotting and platelets. | သွားဖုံးသွေးထွက်ခြင်းနှင့်အတူ အကြောင်းရင်းမရှိ အညိုအမည်းစွဲခြင်းများ ရှိပါက ၂ ရက်အတွင်း ဆရာဝန်နှင့် အမြန်ပြသပါ။ |
| **Urgent / See a Dentist or Doctor Within 2 Weeks** | Any mouth ulcer or sore not healed after **3 weeks** (NHS 3-week rule); persistent red or white patches inside cheeks/tongue/gums that do not wipe off; **any persistent unexplained lump** in mouth, jaw, or neck; persistent hoarseness or painful/blocked swallowing; **burning pain with spicy food or progressive jaw stiffness** making it hard to open the mouth wide (oral submucous fibrosis signs in betel users); unexplained loose adult teeth with pain. | Book a check with a dentist or doctor within 2 weeks (never wait if a mouth sore lasts over 3 weeks or a lump stays). | ပါးစပ်အနာ ၃ ပတ်ကျော် မပျောက်ခြင်း၊ သုတ်၍ မပျောက်သော အဖြူကွက် သို့မဟုတ် အနီကွက်များ၊ မပျောက်သော အကျိတ်၊ ပါးစပ် ကျယ်ကျယ်ဟရ ခက်လာခြင်း သို့မဟုတ် အစပ်စားလျှင် ပါးစပ်ထဲ ပူစပ်နာကျင်ခြင်း ရှိပါက ၂ ပတ်အတွင်း သွားဆရာဝန် သို့မဟုတ် ဆရာဝန်နှင့် ပြသပါ။ |
| **See Soon / Routine Care** | Toothache lasting more than 2 days; gums bleeding only occasionally during brushing (without fever or bruising); mouth pain stopping normal eating; swollen cheek/jaw without fever or breathing trouble; *"I don't know"* how long an ulcer has lasted (cautious fallback). | See a dentist soon to find and treat decay or gum infection early. | သွားကိုက်ခြင်း ၂ ရက်ကျော်ကြာခြင်း သို့မဟုတ် သွားတိုက်ချိန်တွင် သွားဖုံးမှ တစ်ခါတစ်ရံ သွေးထွက်ခြင်းဖြစ်ပါက သွားဆရာဝန်နှင့် စောစောပြသပါ။ |

### 2.3 Draft Per-Organ Symptom Checks (Non-Diagnostic Urgency Tiers — No Numeric Scores)

*Outcomes use deterministic red-flag urgency tiers (`emergency_now`, `urgent_2days`, `within_2_weeks`, `see_soon`, `keep_watching`) — never user-facing points or numeric grades:*

1. **Non-healing mouth sore or ulcer** *(Within 2 weeks if 3+ weeks; See soon if unsure)*
   - EN: "Do you have a sore or ulcer in your mouth or on your tongue that has not healed?"
   - MM: "သင့်ပါးစပ် သို့မဟုတ် လျှာပေါ်တွင် မပျောက်သေးသော အနာ ရှိနေပါသလား။"
   - Options: `No (မရှိပါ)` / `Yes, less than 3 weeks (ရှိပါသည် - ၃ ပတ် မပြည့်သေးပါ)` / `Yes, 3 weeks or longer or I am not sure (ရှိပါသည် - ၃ ပတ်နှင့်အထက် သို့မဟုတ် မသေချာပါ)`
2. **White or red patches** *(Within 2 weeks)*
   - EN: "Have you noticed any white or red patches inside your cheeks, gums, or tongue that do not wipe away?"
   - MM: "ပါးစောင်၊ သွားဖုံး သို့မဟုတ် လျှာပေါ်တွင် ပွတ်တိုက်၍ မပျောက်သော အဖြူကွက် သို့မဟုတ် အနီကွက်များ ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Not sure (မသေချာပါ)` / `Yes (ရှိပါသည်)`
3. **Lump or swelling in mouth, jaw, or neck** *(Emergency if rapid/breathing/swallowing trouble; Within 2 weeks for any persistent painless or growing lump)*
   - EN: "Do you have a lump, swelling, or thickened area in your mouth, jaw, or neck?"
   - MM: "ပါးစပ်၊ မေးရိုး သို့မဟုတ် လည်ပင်းတွင် အကျိတ် သို့မဟုတ် ရောင်ရမ်းနေသောနေရာ ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `A persistent lump or mild swelling without breathing trouble (မပျောက်သေးသော အကျိတ် သို့မဟုတ် အနည်းငယ် ရောင်ရမ်းနေသည်)` / `Rapidly growing swelling, or trouble breathing or swallowing (လျင်မြန်စွာ ကြီးလာသော ရောင်ရမ်းမှု သို့မဟုတ် အသက်ရှူနှင့် မျိုချရခက်ခဲသည်)`
4. **Jaw tightness or burning with spicy food** *(Betel-quid fibrosis screen — Within 2 weeks)*
   - EN: "Is it harder than before to open your mouth wide, or do your cheeks burn painfully with spicy food?"
   - MM: "ယခင်ကထက် ပါးစပ်ကို ကျယ်ကျယ် ဟရခက်ခြင်း သို့မဟုတ် အစပ်စားလျှင် ပါးစောင်အတွင်း ပူစပ်နာကျင်ခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Slightly tight or sensitive at times (တစ်ခါတစ်ရံ အနည်းငယ် တင်းကျပ်သည်)` / `Noticeably hard to open wide or burns often with spicy food (သိသာစွာ ဟရခက်သည် သို့မဟုတ် အစပ်စားတိုင်း ပူစပ်နာကျင်သည်)`
5. **Bleeding gums with fever or bruising check** *(Emergency if after fever; Urgent 2 days if with bruising; See soon otherwise)*
   - EN: "Do your gums bleed easily, or have you noticed bleeding gums after a fever or with unexplained bruising?"
   - MM: "သွားဖုံးမှ အလွယ်တကူ သွေးထွက်ခြင်း ရှိပါသလား — ဖျားပြီးနောက် သို့မဟုတ် အညိုအမည်းစွဲခြင်းနှင့်အတူ ဖြစ်ပါသလား။"
   - Options: `No (မရှိပါ)` / `Only mild bleeding when brushing (သွားတိုက်ချိန်တွင်သာ အနည်းငယ် သွေးထွက်သည်)` / `Frequent spontaneous bleeding, or bleeding with recent fever or bruising (မကြာခဏ အလိုလိုသွေးထွက်သည် သို့မဟုတ် ဖျားခြင်းနှင့် အညိုအမည်းစွဲခြင်းပါ တွဲဖြစ်သည်)`
6. **Toothache or sensitivity**
   - EN: "Are you having tooth pain or sharp sensitivity to hot, cold, or sweet foods?"
   - MM: "သွားကိုက်ခြင်း သို့မဟုတ် အပူအအေးနှင့် အချိုစားချိန် သွားကျဉ်ခြင်း ခံစားရပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild brief sensitivity (ခဏတာ အနည်းငယ် ကျဉ်ရုံသာ)` / `Strong or lasting tooth pain over 2 days (၂ ရက်ကျော်ကြာ ပြင်းထန်စွာ သွားကိုက်သည်)`
7. **Painful chewing or trouble swallowing** *(Within 2 weeks if persistent swallowing difficulty)*
   - EN: "Is chewing painful, or does food feel stuck or painful when you swallow?"
   - MM: "အစာဝါးလျှင် နာကျင်ခြင်း သို့မဟုတ် မျိုချချိန်တွင် နာကျင်တစ်ဆို့ခြင်း ခံစားရပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild discomfort when chewing (အစာဝါးချိန် အနည်းငယ် နာကျင်သည်)` / `Painful or difficult to swallow food or drink (အစာနှင့် ရေ မျိုချရ ခက်ခဲနာကျင်သည်)`
8. **Loose adult teeth without injury**
   - EN: "Have any of your adult teeth started feeling loose without an injury?"
   - MM: "ထိခိုက်ဒဏ်ရာ မရှိဘဲ သွားများ ချောင်လာခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Slightly loose (အနည်းငယ် ချောင်သည်)` / `Clearly loose or painful (သိသာစွာ ချောင်ပြီး နာကျင်သည်)`

### 2.4 Routine Care & Myanmar Context
- **Toothbrushing tip:** Brush twice a day (especially before bed) with 1,350–1,500 ppm fluoride toothpaste and **spit without rinsing** so fluoride continues protecting teeth.
- **Betel quid awareness (`ကွမ်းယာ`):** Plain betel quid *even without tobacco (`ဆေးရွက်ကြီး`)* still raises mouth cancer and jaw-stiffness risk. Keep guidance calm and supportive, encouraging cutting down and checking any mouth sore lasting over 3 weeks.
- **Where to seek care:** Dentists or Township Hospital Dental Clinics for toothache, bleeding gums, and persistent sores; urgent hospital/emergency care if swelling blocks breathing/swallowing or bleeding follows a fever.

---

## 3. Organ 2: Eyes (*မျက်လုံး*)

### 3.1 Daily Habit Connections (Reusing Existing Check-In Questions)

| Question Code | Habit | Rule / Targeting | Effect | Strength | Sourced Basis & Why It Matters | Plain Reason (EN) | Plain Reason (MM Draft) |
|---|---|---|---|---|---|---|---|
| `ACT-TOB-01` / `GATE-TOB-01` | Smoking | `rule: any`; `ACT-TOB-01` `value: { min: 1 }`; **`GATE-TOB-01` `options: [3]` must mirror `ACT-TOB-01`** | `harms` | `strong` | WHO/AAO/NHS: smoking accelerates oxidative stress and damages retinal blood vessels and the lens, raising risk of cataracts and age-related macular degeneration (AMD). | Can raise the risk of cloudy vision (cataracts) and damage to the light-sensitive lining at the back of the eye. | မျက်စိတိမ်စွဲခြင်းနှင့် မျက်စိအတွင်းပိုင်း မြင်လွှာ ပျက်စီးခြင်း ဖြစ်နိုင်ခြေကို တိုးစေနိုင်ပါတယ်။ |
| `ACT-HEAT-02` | Protecting from the sun *(broaden shared title from "skin" to sun protection)* | `rule: majority`, **`options: [1, 2, 3]` ONLY** *(shade, avoiding midday sun, wide-brimmed hat/umbrella — do NOT credit clothes `[4]` or sunscreen `[5]` for Eyes)*, `no_info: [6, 8]` | `helps` | `moderate` | WHO/AAO: cumulative UV exposure raises cataract risk. Shade, avoiding midday glare, and wearing a wide-brimmed hat or umbrella help reduce UV reaching the eyes. *(Note: current question options do not include sunglasses yet.)* | Shade and wearing a wide-brimmed hat or umbrella help cut down UV light that can cause cataracts. | အရိပ်ခိုခြင်းနှင့် အနားကျယ်ဦးထုပ် သို့မဟုတ် ထီးဆောင်းခြင်းက မျက်စိတိမ်စွဲစေနိုင်သည့် နေရောင်ခြည်ဒဏ်ကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-DRINK-02` | Sweet drinks | `rule: majority`, `options: [1, 2, 5, 6, 8]`, `no_info: []` | `harms` | `weak` *(indirect via diabetes)* | High sugar drives type 2 diabetes risk; elevated blood sugar slowly damages delicate retinal vessels (diabetic retinopathy), often without early symptoms. | High sugar over time raises diabetes risk, which can slowly harm tiny blood vessels in the eyes. | အချိုရည်များက ဆီးချိုဖြစ်နိုင်ခြေ တိုးစေပြီး မျက်လုံးရှိ သွေးကြောငယ်များကို တဖြည်းဖြည်း ထိခိုက်စေနိုင်ပါတယ်။ |
| `ACT-FOOD-05` | Salt added at meals | `rule: majority`, `options: [2, 3, 4]`, `no_info: [5]` | `harms` | `weak` *(indirect via blood pressure)* | High salt drives high blood pressure (hypertension), which can thicken, narrow, or damage retinal blood vessels. | Extra salt raises blood pressure, which can put strain on tiny blood vessels in the eyes. | ဆားပိုစားခြင်းက သွေးတိုးစေပြီး မျက်လုံးရှိ သွေးကြောငယ်များကို ဖိအားများစေကာ ထိခိုက်နိုင်ခြေ တိုးစေပါတယ်။ |

> **Implementation note on `ACT-HEAT-02`:** Broaden the shared habit title in `check_in_links.json` from *"Protecting your skin from the sun"* to *"Protecting from the sun"* (and Burmese equivalent), while linking **only options `[1, 2, 3]`** to Eyes and keeping `[1, 2, 3, 4, 5]` on Skin.

### 3.2 Red-Flag Warning Signs (Aligned with `symptom_check_v2.json` `eye` Topic)

| Urgency Tier | Warning Signs | Action Advice (EN) | Action Advice (MM Draft) |
|---|---|---|---|
| **Emergency Now** (Same hour / Eye Casualty) | Sudden blurry sight, vision loss, or a dark shadow/curtain across **one or both eyes**; sudden flashes of light or sudden burst/shower of new floaters (retinal tear/detachment); chemical, cleaner, or foreign object hitting/splashing into the eye; severe eye pain with headache, nausea/vomiting, or rainbow halos around lights (acute glaucoma). | Get emergency eye care right away. **Chemical splash first aid:** flush the eye gently with clean running water immediately for at least 15 minutes while seeking urgent help. | မျက်လုံးတစ်ဖက် သို့မဟုတ် နှစ်ဖက်စလုံး ရုတ်တရက် အမြင်ဝါးခြင်း၊ ကွယ်သွားခြင်း၊ အမည်းရောင် ကန့်လန့်ကာလို ဖုံးလာခြင်း၊ အလင်းတန်း သို့မဟုတ် အစက်အသစ်များ ရုတ်တရက် ပေါ်ခြင်း၊ ဓာတုဆေးရည်စဉ်ခြင်း သို့မဟုတ် မျက်စိအလွန်နာပြီး ခေါင်းကိုက်ခြင်း ရှိပါက အရေးပေါ်ကုသမှု ချက်ချင်းခံယူပါ။ ဓာတုဆေးရည် ဝင်ပါက သန့်ရှင်းသော ရေနှင့် ၁၅ မိနစ်ခန့် ချက်ချင်းဆေးချပါ။ |
| **Urgent Today** | Painful, gritty, or red eye in a **contact lens wearer** (`EYE_U2`); **rash or small blisters on the forehead, eyelid, or tip of the nose** with eye discomfort (`EYE_U1` ophthalmic shingles); thick pus/sticky discharge or severe light sensitivity; recent double vision. | See a doctor or eye clinic **today** — never ignore red/painful eyes with contact lenses or blisters near the eye/nose tip. | မျက်ကပ်မှန် တပ်ဆင်သူတွင် မျက်စိနီရဲနာကျင်ခြင်း သို့မဟုတ် နဖူး၊ မျက်ခွံနှင့် နှာခေါင်းထိပ်တို့တွင် အရည်ကြည်ဖုနှင့် အနီစက်များ ထွက်ပြီး မျက်စိမသက်မသာဖြစ်ပါက ယနေ့ ဆရာဝန်နှင့် အမြန်ပြသပါ။ |
| **See Soon / Routine Care** | Gradual cloudy or blurred reading vision, faded colors, ongoing dry gritty feeling without red flags, or double vision only when tired. | Book a non-urgent appointment with an eye specialist or clinic. | အမြင်အာရုံ တဖြည်းဖြည်း ဝါးလာခြင်း သို့မဟုတ် မျက်စိခြောက်သွေ့ယားယံခြင်း မပျောက်ပါက မျက်စိဆရာဝန်နှင့် စစ်ဆေးပါ။ |

### 3.3 Per-Organ Symptom Check Architecture (Reuse `symptom_check_v2.json` `eye` Topic)

> **Architecture decision (avoid duplicate drifting eye checks):**  
> OrganTRACK already has an established `eye` topic in `symptom_check_v2.json` covering `EYE_E1`–`EYE_E3`, `EYE_U1`–`EYE_U3`, and chemical-splash first aid `EYE_N1`. Rather than building a second disconnected Eyes questionnaire, **route Eyes symptom checking to reuse/align 1:1 with `symptom_check_v2.json` (`eye`)** — adding any missing check items (`sudden burst of flashes/new floaters` and `gradual double vision`) directly there under deterministic red-flag tiers (no 0–2 scores):

1. **Sudden blurry sight, vision loss, or dark curtain in one or both eyes** *(Emergency now — unilateral or bilateral)*
   - EN: "In one or both eyes, have you had sudden blurry sight, vision loss, or a dark shadow/curtain across your view?"
   - MM: "မျက်လုံးတစ်ဖက် သို့မဟုတ် နှစ်ဖက်စလုံးတွင် ရုတ်တရက် အမြင်ဝါးခြင်း၊ မမြင်ရတော့ခြင်း သို့မဟုတ် အမည်းရောင် ကန့်လန့်ကာလို ဖုံးလာခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Gradual blur over months (လအနည်းငယ်ကြာ တဖြည်းဖြည်း ဝါးလာသည်)` / `Yes, sudden or recent (ရှိပါသည် - ရုတ်တရက် သို့မဟုတ် မကြာသေးမီက ဖြစ်သည်)`
2. **Sudden flashes of light or shower of new floaters** *(Emergency now)*
   - EN: "Are you seeing sudden flashes of light or a sudden shower of new floating spots or cobwebs?"
   - MM: "မျက်လုံးထဲတွင် အလင်းတန်းများ ဖျတ်ခနဲပေါ်ခြင်း သို့မဟုတ် အစက်နှင့် ပင့်ကူမျှင်လို အရာအသစ်များ ရုတ်တရက် အများကြီး ပေါ်လာခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `A few long-standing floaters unchanged for years (နှစ်နှင့်ချီ ရှိနေကျ အစက်အနည်းငယ်သာ ဖြစ်သည်)` / `Yes, new flashes or a sudden shower of new floaters (ရှိပါသည် - အလင်းတန်း သို့မဟုတ် အစက်အသစ်များ ရုတ်တရက် ပေါ်သည်)`
3. **Chemical splash or eye injury** *(Emergency now + immediate water-flushing first aid)*
   - EN: "Has a chemical, cleaner, or foreign object hit or splashed into your eye?"
   - MM: "ဓာတုပစ္စည်း၊ သန့်ရှင်းရေးဆေးရည် သို့မဟုတ် ပြင်ပအရာဝတ္ထုတစ်ခု မျက်စိထဲ ဝင်ခြင်း သို့မဟုတ် စဉ်ခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild dust washed out cleanly with no pain (ဖုန်ဝင်ပြီး ရေဆေး၍ နာကျင်မှုမရှိ ပျောက်သွားသည်)` / `Yes, chemical splash or object hit the eye (ရှိပါသည် - ဆေးရည်စဉ်ခြင်း သို့မဟုတ် ထိခိုက်မိသည်)`
4. **Severe eye pain with headache, nausea, or halos** *(Emergency now)*
   - EN: "Do you have severe eye pain with headache, feeling sick/vomiting, or rainbow halos around lights?"
   - MM: "မျက်စိအလွန်နာပြီး ခေါင်းကိုက်ခြင်း၊ ပျို့အန်ခြင်း သို့မဟုတ် မီးလုံးဘေးတွင် သက်တံ့ရောင်အဝိုင်း မြင်ခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild tired eye ache alone (မျက်စိညောင်းပြီး အနည်းငယ် နာရုံသာ ဖြစ်သည်)` / `Yes, severe pain with headache, nausea, or halos (ရှိပါသည် - အလွန်နာပြီး ခေါင်းကိုက်ခြင်း သို့မဟုတ် သက်တံ့ရောင်မြင်သည်)`
5. **Blisters/rash on forehead, eyelid, or nose tip (`EYE_U1`)** *(Urgent today)*
   - EN: "Do you have a painful rash or small blisters on your forehead, eyelid, or tip of your nose alongside eye discomfort?"
   - MM: "နဖူး၊ မျက်ခွံ သို့မဟုတ် နှာခေါင်းထိပ်တို့တွင် နာကျင်သော အနီစက် သို့မဟုတ် အရည်ကြည်ဖုများ ထွက်ပြီး မျက်စိမသက်မသာ ဖြစ်ပါသလား။"
   - Options: `No (မရှိပါ)` / `Not sure (မသေချာပါ)` / `Yes (ရှိပါသည်)`
6. **Red, painful, sticky eye or contact lens warning (`EYE_U2` / `EYE_U3`)** *(Urgent today)*
   - EN: "Is your eye red, painful, oozing thick discharge, sensitive to bright light, or hurting while you wear contact lenses?"
   - MM: "မျက်စိနီရဲနာကျင်ခြင်း၊ မျက်ဝတ်ပျစ်ထွက်ခြင်း၊ အလင်းမခံနိုင်ခြင်း သို့မဟုတ် မျက်ကပ်မှန် တပ်ထားစဉ် နာကျင်ခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild watery discomfort only (အနည်းငယ် မျက်ရည်ထွက်ရုံသာ ဖြစ်သည်)` / `Yes, marked redness, thick pus, light pain, or contact lens discomfort (ရှိပါသည် - အတော်နီရဲခြင်း၊ မျက်ဝတ်ပျစ်ထွက်ခြင်း သို့မဟုတ် မျက်ကပ်မှန်တပ်စဉ် နာသည်)`
7. **Gradual cloudy/blurry sight or new double vision**
   - EN: "Have you noticed gradual cloudy sight, headlight glare, or seeing double?"
   - MM: "အမြင်အာရုံ တဖြည်းဖြည်း မြူဆိုင်းဝါးလာခြင်း သို့မဟုတ် အရာဝတ္ထုတစ်ခုကို နှစ်ခုထပ်၍ မြင်ရခြင်း ဖြစ်ဖူးပါသလား။"
   - Options: `No (မရှိပါ)` / `Mildly tired vision at night (ညဘက် မျက်စိညောင်း၍ အနည်းငယ် ဝါးသည်)` / `Ongoing cloudy vision or new double vision (ဆက်တိုက် မြူဆိုင်းဝါးနေသည် သို့မဟုတ် နှစ်ခုထပ်၍ မြင်ရသည်)`

### 3.4 Routine Care & Myanmar Context *(Screening belongs here, not inside urgent symptoms)*
- **Diabetic & blood-pressure eye screening:** Diabetic retinopathy and glaucoma often cause **no early pain or vision changes**. People with diabetes need regular dilated retinal screening (yearly or every 1–2 years per NHS/AAO), and adults **40+** or with high blood pressure benefit from routine eye-pressure and retinal checks.
- **Outdoor UV protection:** Wearing a wide-brimmed hat or umbrella in strong Myanmar midday sun helps protect eyes from cataracts.
- **Warning against unprescribed eye drops:** Advise users **never** to put leftover or unprescribed steroid eye drops into a painful red eye without a doctor's exam, as steroids can severely worsen eye infections or trigger acute glaucoma.

---

## 4. Organ 3: Breasts (*ရင်သား*)

### 4.1 Daily Habit Connections (Reusing Existing Check-In Questions)

| Question Code | Habit | Rule / Targeting | Effect | Strength | Sourced Basis & Why It Matters | Plain Reason (EN) | Plain Reason (MM Draft) |
|---|---|---|---|---|---|---|---|
| `ACT-ALC-01` | Alcohol (any amount) | `rule: any`, `value: { min: 1 }`, `no_info: []`, `ruled_out_by: GATE-ALC-01` | `harms` | `strong` | WHO/IARC classify alcohol as a Group 1 carcinogen with strong WCRF evidence showing any alcohol consumption increases breast cancer risk in a dose-dependent way. | Drinking alcohol raises breast cancer risk — even small amounts add risk over time. | အရက်သောက်ခြင်းက ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို တိုးစေပါတယ် — ပမာဏနည်းနည်းပင် ရေရှည်တွင် အန္တရာယ်တိုးစေနိုင်ပါတယ်။ |
| `ACT-MOVE-01` | Active 30+ minutes/day | `rule: majority`, `options: [1, 2]`, `no_info: [6]` | `helps` | `strong` | WHO/WCRF evidence shows regular physical activity protects against breast cancer (especially post-menopausal) by helping regulate hormones and immune function. | Regular daily movement helps lower long-term breast cancer risk. | နေ့စဉ် ပုံမှန် လှုပ်ရှားမှုပြုလုပ်ခြင်းက ရေရှည် ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို လျှော့ချပေးနိုင်ပါတယ်။ |
| `ACT-TOB-01` / `GATE-TOB-01` | Smoking | `rule: any`; `ACT-TOB-01` `value: { min: 1 }`; **`GATE-TOB-01` `options: [3]` must mirror `ACT-TOB-01`** | `harms` | `weak` *(per IARC "limited" evidence classification; far weaker than alcohol)* | IARC notes limited/suggestive evidence linking active tobacco smoking to a modest increase in breast cancer risk. *(Do not cite secondhand smoke here unless `ACT-TOB-03` is separately linked.)* | Smoking may modestly add to long-term breast cancer risk. | ဆေးလိပ်သောက်ခြင်းက ရေရှည် ရင်သားကင်ဆာ ဖြစ်နိုင်ခြေကို အနည်းငယ် ထပ်တိုးစေနိုင်ပါတယ်။ |

*(Myth avoidance rule: never mention deodorants/antiperspirants or bras; keep guidance strictly aligned with WHO/WCRF/NHS evidence.)*

### 4.2 Red-Flag Warning Signs (Strictly Aligned with `SIGN-BREAST-01` & NHS Guidance)

| Urgency Tier | Exact Rule & Thresholds (Matched to `SIGN-BREAST-01`) | Action Advice (EN) | Action Advice (MM Draft) |
|---|---|---|---|
| **Urgent Today** | Hot, red or **darker-than-usual**, rapidly swollen painful breast together with fever or chills (possible mastitis/abscess or acute infection). | See a doctor today — hot redness or darker skin with swelling and fever needs prompt treatment. | ရင်သားပူနွေး၍ နီရဲခြင်း သို့မဟုတ် ပုံမှန်ထက် ညိုလာခြင်း၊ ရောင်ရမ်းနာကျင်ခြင်းနှင့်အတူ ဖျားခြင်း ရှိပါက ယနေ့ ဆရာဝန်နှင့် ပြသပါ။ |
| **Urgent / See a Doctor Within 2 Weeks** | - **Skin changes at ANY age:** dimpling, puckering, orange-peel texture, or persistent redness / **skin darker than usual**.<br>- **New breast or armpit lump at age 30+.**<br>- **One-sided (or unsure) nipple changes at age 50+:** newly turned-inward nipple, spontaneous/blood-stained discharge, or persistent nipple rash/crusting. | Book a prompt check with a doctor within 2 weeks — most breast changes are not cancer, but getting checked early matters most. | ရင်သား သို့မဟုတ် ချိုင်းအောက်တွင် အကျိတ်အသစ် စမ်းမိခြင်း (အထူးသဖြင့် အသက် ၃၀ နှင့်အထက်)၊ မည်သည့်အသက်အရွယ်တွင်မဆို အရေပြား ချိုင့်ခွက်ခြင်း သို့မဟုတ် လိမ္မော်သီးအခွံလို အပေါက်သေးသေးလေးတွေ ချိုင့်နေခြင်း၊ ပုံမှန်ထက် ညိုလာခြင်း သို့မဟုတ် နီလာခြင်း၊ နို့သီးခေါင်း အတွင်းသို့ ချိုင့်ဝင်သွားခြင်း သို့မဟုတ် သွေးနှင့် အရည်ထွက်ခြင်း ရှိပါက ၂ ပတ်အတွင်း ဆရာဝန်နှင့် စစ်ဆေးပါ။ ရင်သားပြောင်းလဲမှု အများစုသည် ကင်ဆာမဟုတ်တတ်သော်လည်း စောစောစစ်ဆေးခြင်းက အရေးကြီးဆုံးဖြစ်ပါသည်။ |
| **See Soon** | - New breast or armpit lump **under age 30**.<br>- Nipple changes **under age 50**.<br>- Unexplained change in **breast size or shape**.<br>- Persistent breast or armpit pain **together with any family history of cancer** (matching `SIGN-BREAST-01`). | See a doctor soon for a calm clinical exam — most changes turn out benign, and family history deserves a check even for pain alone. | အရွယ်အစားနှင့် ပုံသဏ္ဌာန် ပြောင်းလဲခြင်း သို့မဟုတ် မိသားစုတွင် ကင်ဆာရာဇဝင်ရှိပြီး ရင်သားဆက်တိုက်နာကျင်ခြင်း ရှိပါက ဆရာဝန်နှင့် စောစောပြသ စစ်ဆေးပါ။ |
| **Keep Watching** | Breast pain/tenderness alone (especially cyclical in both breasts) **with no lump, skin/nipple change, fever, or family cancer history**. | Keep watching; book a routine check if pain becomes one-sided or stays after your period. | ရာသီလာခါနီး နှစ်ဖက်စလုံး တင်းနာရုံသာဖြစ်ပါက ဆက်လက်စောင့်ကြည့်ပါ — တစ်ဖက်တည်း ဆက်နာလာလျှင် သို့မဟုတ် ပြောင်းလဲမှုအသစ်ရှိလျှင် ဆရာဝန်နှင့် ပြသပါ။ |

### 4.3 Draft Per-Organ Symptom Checks (Non-Diagnostic Tiers — Benign Variants Never Penalized)

1. **New breast lump or thickened area** *(Age 30+ → within 2 weeks; Under 30 → see soon)*
   - EN: "Have you noticed a new lump or firm thickened area anywhere in your breast?"
   - MM: "သင့်ရင်သားတစ်နေရာရာတွင် အကျိတ်အသစ် သို့မဟုတ် မာကျောထူထဲလာသည့်နေရာ စမ်းမိပါသလား။"
   - Options: `No (မရှိပါ)` / `Not sure (မသေချာပါ)` / `Yes (စမ်းမိပါသည်)`
2. **Armpit lump or swelling** *(Age 30+ → within 2 weeks; Under 30 → see soon)*
   - EN: "Have you noticed a lump or swelling in either armpit?"
   - MM: "ချိုင်းအောက်တွင် အကျိတ် သို့မဟုတ် ရောင်ရမ်းနေခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Not sure (မသေချာပါ)` / `Yes (ရှိပါသည်)`
3. **Skin dimpling, orange-peel texture, redness, or skin darker than usual** *(Any age → within 2 weeks)*
   - EN: "Has the skin on your breast become dimpled, puckered like orange peel, red, or darker than usual?"
   - MM: "ရင်သားအရေပြားတွင် ချိုင့်ခွက်ခြင်း၊ လိမ္မော်သီးအခွံလို အပေါက်သေးသေးလေးတွေ ချိုင့်နေခြင်း၊ နီလာခြင်း သို့မဟုတ် ပုံမှန်ထက် ညိုလာခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild temporary itching only (ခဏတာ အနည်းငယ် ယားယံရုံသာ ဖြစ်သည်)` / `Yes, dimpling, orange-peel texture, redness, or darker skin (ရှိပါသည် - ချိုင့်ခွက်ခြင်း၊ လိမ္မော်ခွံလိုဖြစ်ခြင်း၊ နီခြင်း သို့မဟုတ် ညိုလာခြင်း)`
4. **Nipple turning inward or skin rash/crusting** *(Lifelong inward = benign/keep watching; New inward or rash at 50+ → within 2 weeks, under 50 → see soon)*
   - EN: "Has a nipple recently started pulling inward compared with normal, or is there a persistent rash, sore, or crusting around the nipple?"
   - MM: "နို့သီးခေါင်းက အရင်ကနှင့်မတူဘဲ အတွင်းသို့ ချိုင့်ဝင်သွားခြင်း သို့မဟုတ် နို့သီးခေါင်းတစ်ဝိုက် အနာနှင့် အဖတ်အနီစက် မပျောက်ဘဲ ရှိနေခြင်း ဖြစ်ပါသလား။"
   - Options: `No, or always pointed inward since youth (မရှိပါ - သို့မဟုတ် ငယ်စဉ်ကတည်းက ဝင်နေခြင်းဖြစ်သည်)` / `Not sure (မသေချာပါ)` / `Yes, new inward change or persistent rash or crusting (ရှိပါသည် - အသစ်ဖြစ်သော ပြောင်းလဲမှု သို့မဟုတ် အနာနှင့် အဖတ်ရှိသည်)`
5. **Nipple discharge** *(Clear/milky only when squeezed = benign/keep watching; Spontaneous or bloody → within 2 weeks at 50+, see soon under 50)*
   - EN: "Have you had any liquid or blood coming from a nipple without squeezing it (aside from normal breastfeeding)?"
   - MM: "မညှစ်ဘဲ နို့သီးခေါင်းမှ အရည် သို့မဟုတ် သွေး ထွက်ခြင်း ရှိပါသလား (ပုံမှန် နို့တိုက်ခြင်းမှလွဲ၍)။"
   - Options: `No, normal breastfeeding, or clear drop only if squeezed (မရှိပါ - ပုံမှန်နို့တိုက်နေခြင်း သို့မဟုတ် ညှစ်မှသာ အကြည်ရည်ထွက်သည်)` / `Not sure whether one side or both (တစ်ဖက်တည်းလား နှစ်ဖက်လုံးလား မသေချာပါ)` / `Yes, comes out on its own or has blood in it (ရှိပါသည် - အလိုလိုထွက်သည် သို့မဟုတ် သွေးပါသည်)`
6. **Change in breast size, shape, or outline** *(See soon)*
   - EN: "Has one breast recently changed noticeably in size, outline, or shape compared with your normal?"
   - MM: "မကြာသေးမီက ရင်သားတစ်ဖက်၏ အရွယ်အစား သို့မဟုတ် ပုံသဏ္ဌာန် ပုံမှန်ထက် သိသာစွာ ပြောင်းလဲသွားပါသလား။"
   - Options: `No (မရှိပါ)` / `Usual slight swelling before periods (ရာသီလာခါနီး ပုံမှန် အနည်းငယ် တင်းရုံသာ ဖြစ်သည်)` / `Noticeable new change on one side (တစ်ဖက်တည်း သိသာစွာ ပြောင်းလဲသွားသည်)`
7. **Warmth, swelling, and fever** *(Urgent today)*
   - EN: "Is part of your breast hot, swollen, and very painful together with a fever or feeling unwell?"
   - MM: "ရင်သားတစ်နေရာ ပူနွေးရောင်ရမ်းနာကျင်ပြီး ဖျားခြင်း သို့မဟုတ် နေမကောင်းဖြစ်ခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Mild warmth without fever (အဖျားမရှိဘဲ အနည်းငယ် ပူနွေးသည်)` / `Hot, swollen, and very painful with fever (ပူနွေးရောင်ရမ်းနာကျင်ပြီး ဖျားနေသည်)`
8. **Persistent one-sided breast or armpit pain** *(Keep watching alone; See soon with family cancer history)*
   - EN: "Are you having ongoing pain in one breast or armpit that is not linked to your monthly cycle?"
   - MM: "ရာသီစက်ဝန်းနှင့် မသက်ဆိုင်ဘဲ ရင်သားတစ်ဖက် သို့မဟုတ် ချိုင်းအောက်တွင် ဆက်တိုက်နာကျင်နေခြင်း ရှိပါသလား။"
   - Options: `No (မရှိပါ)` / `Comes and goes before periods (ရာသီလာခါနီးသာ တစ်ခါတစ်ရံ နာသည်)` / `Ongoing one-sided pain (တစ်ဖက်တည်း ဆက်တိုက် နာကျင်နေသည်)`

### 4.4 Routine Care, Screening & Privacy Shield Context
- **Breast awareness (all adult ages):** Know what is normal for your body and report any new change promptly — never wait for a routine check-up if a red-flag sign appears.
- **Screening guidance:** Organized screening programs (WHO/NHS) typically target routine mammography starting around age 50 (every 2–3 years; earlier clinical advice from age 40+ when strong family history exists). In Myanmar, clinical breast exams at a women's clinic or hospital and prompt reporting of warning signs remain essential.
- **Privacy Shield protection:** When Privacy Shield is ON on a shared family phone, mask the **Breasts** organ card on Home, the **Breasts** page header and symptom history on Organ Detail, and linked sensitive habits (`ACT-ALC-01`, `ACT-TOB-01`) behind tap-to-reveal controls.

---

## 5. Sources & Clinician / Native-Burmese Review Checklist

### 5.1 Trusted Evidence Sources Used
1. **WHO / IARC — Betel Quid & Areca Nut:** Group 1 carcinogen classification for betel quid and areca nut (with and without tobacco); causes oral cancer and oral submucous fibrosis (cross-reference existing `S046`, `S154`).
2. **WHO / IARC — Alcohol & Oral / Breast Cancer:** Group 1 carcinogen for oral, pharynx, oesophageal, and breast cancers; dose-dependent risk at any consumption level; strong synergy between alcohol, smoking, and betel quid for mouth cancer (`check-in-questions.md` `ACT-ALC-01` oral/head-and-neck links + WCRF breast evidence).
3. **NHS — Mouth Cancer Symptoms & Dental Care:** Routine dental soft-tissue screening; **3-week rule** for non-healing mouth ulcers; red/white patches, unexplained mouth/neck lumps, swallowing pain; brush twice daily with 1,350–1,500 ppm fluoride toothpaste ("spit, don't rinse"). Cross-checked with existing `SIGN-MOUTH-01` (dengue fever bleeding gums + bruising platelet check + spicy food OSMF burning).
4. **NHS / AAO — Diabetic Eye Screening, Eye Emergencies & UV:** Annual/bi-annual retinal screening (often no early symptoms); emergency care for sudden vision loss (one or both eyes), curtain shadows, flashes/shower of new floaters, chemical splashes (+ immediate water flushing), acute glaucoma halos; urgent same-day care for ophthalmic shingles (`EYE_U1`) and contact-lens pain (`EYE_U2`); cataracts and AMD links with smoking and UV light.
5. **NHS / WHO / IARC / WCRF — Breast Cancer Prevention & Red Flags:** Alcohol (`strong` harm), regular physical activity (`strong` help), active smoking (`weak` / IARC "limited" evidence); exact age-stratified & skin-tone-inclusive red-flag guidance matched to `SIGN-BREAST-01`.

### 5.2 Pre-Release Sign-Off & Engineering Gate Checklist

Before implementing and releasing these 3 organs publicly:
- [ ] **Clinician check (Mouth & Teeth):** Confirm 3-week mouth-ulcer rule, dengue/bruising bleeding-gums escalations, jaw stiffness/spicy-food OSMF signs, and `ACT-DRINK-02` fruit-juice (`option 7`) tooth-decay inclusion decision.
- [ ] **Clinician check (Eyes):** Confirm single-path reuse of `symptom_check_v2.json` (`eye`), chemical-splash water flushing wording, and indirect (`weak`) diabetes/BP dietary links.
- [ ] **Clinician check (Breasts):** Confirm 1:1 alignment with `SIGN-BREAST-01` age/family-history thresholds, darker skin-tone phrasing, and mastitis urgent criteria.
- [ ] **Native Burmese review:** Final sign-off on `မြင်လွှာ` vs `မျက်ကြည်လွှာ`, `သုတ်၍ မပျောက်သော`, calm breast-awareness reassurance, and older-adult readability across all options.
- [ ] **Engineering & test gates (at build time):**
  - Update corresponding `| Organ links |` rows in `docs/reviews/research/check-in-questions.md` so `HabitLinksTest` stays green (`ACT-BETEL-01`, `ACT-ALC-01`, `ACT-HYG-02`, `ACT-TOB-01`/`GATE-TOB-01`, `ACT-TOB-02`, `ACT-DRINK-02`, `ACT-HEAT-02`, `ACT-FOOD-05`, `ACT-MOVE-01`).
  - Ensure `GATE-TOB-01` mirrors every organ added to `ACT-TOB-01`.
  - Ensure `ACT-HYG-02` denture `option 4` does not permanently lock Mouth & Teeth into `enough = false`.
  - Ensure Privacy Shield masks the `Breasts` organ card on Home and Organ Detail when enabled.
