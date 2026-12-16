import { useState } from "react";
import { Check, ChevronDown, Minus, Plus } from "lucide-react";
import { btnPrimary, btnSecondary } from "../landing/styles";
import { convertUnitValue, defaultUnitFor, groupOptions, hasExplicitUnknownOption, maskedTitle, optionBoundFor, pickText, rowValuesOf, setMoodItem, setRowCount, stepRowCount, sweepSummary, toggleNotSure, toggleOption, unitSpecFor, validateNumber, validatePairCounts, validateUnitEntry } from "./checkinLogic";
import { areaText, ciText, t, unitText } from "./checkinV3Text";
import { useMaskReveal } from "./usePrivacyMask";

const optionClass = (selected) =>
  `group flex min-h-[60px] cursor-pointer items-center gap-4 rounded-2xl border-2 bg-white px-4 py-3 text-[1.0625rem] transition-[border-color,background-color] duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 ${
    selected ? "border-brand-600 bg-brand-50 font-semibold text-brand-900" : "border-line text-ink hover:border-brand-300 hover:bg-brand-50/40"
  }`;

function Tick({ multiple, selected }) {
  return (
    <span
      aria-hidden="true"
      className={`grid h-7 w-7 shrink-0 place-items-center border-2 ${multiple ? "rounded-lg" : "rounded-full"} ${
        selected ? "border-brand-600 bg-brand-600 text-white" : "border-[#b9c9c0] bg-white text-transparent"
      }`}
    >
      <Check size={16} strokeWidth={3} />
    </span>
  );
}

function OptionRow({ card, option, selected, multiple, lang, onPick }) {
  return (
    <label className={optionClass(selected)}>
      <input
        type={multiple ? "checkbox" : "radio"}
        name={`q-${card.id}`}
        checked={selected}
        onChange={() => onPick(option.option_no)}
        className="sr-only"
      />
      <Tick multiple={multiple} selected={selected} />
      <span className="leading-snug">{pickText(option, lang)}</span>
    </label>
  );
}

/** "Not sure" (when choices don't already include it) and "Skip" (optional cards). */
function SideButtons({ card, entry, lang, onChange, skipLabel = ciText.skip }) {
  const showNotSure = !hasExplicitUnknownOption(card);
  if (!showNotSure && !card.skippable) return null;

  const sure = Boolean(entry?.unknown);
  const skipped = Boolean(entry?.skipped);
  // Only multiple-choice cards (the warning signs) must keep ticks; on a single-choice card "Not sure" simply replaces the pick.
  const multiple = card.type === "multiple";
  const ticked = multiple && (entry?.optionNos ?? []).length > 0;
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      {showNotSure && (
        <button type="button" aria-pressed={sure} disabled={ticked} className={`${btnSecondary} !min-h-12 ${sure ? "!border-brand-600 !bg-brand-50" : ""} disabled:opacity-50`} onClick={() => onChange(multiple ? toggleNotSure(entry) : sure ? undefined : { unknown: true })}>
          {t(ciText.notSure, lang)}
        </button>
      )}
      {card.skippable && (
        <button type="button" aria-pressed={skipped} className={`${btnSecondary} !min-h-12 ${skipped ? "!border-brand-600 !bg-brand-50" : ""}`} onClick={() => onChange(skipped ? undefined : { skipped: true })}>
          {t(skipLabel, lang)}
        </button>
      )}
    </div>
  );
}

/** The question text, or a neutral heading while the privacy mask hides a sensitive card. */
function Heading({ card, lang, maskOn, revealed, onReveal }) {
  const [shown, showLocal] = useMaskReveal(maskOn);
  const isShown = revealed ?? shown;
  const reveal = onReveal ?? showLocal;
  const neutral = !isShown ? maskedTitle(card, maskOn, lang) : null;
  if (neutral) {
    return (
      <div>
        <h2 className="text-xl font-bold leading-relaxed text-ink">{neutral}</h2>
        <button type="button" className={`${btnSecondary} mt-3 !min-h-12`} onClick={reveal}>
          {t(ciText.maskShow, lang)}
        </button>
      </div>
    );
  }
  return <h2 className="text-xl font-bold leading-relaxed text-ink sm:text-2xl">{pickText(card, lang)}</h2>;
}

export function PregnancyNotice({ lang, showSideSleepTip = false, maskOn = false }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  if (maskOn && !revealed) {
    return (
      <div role="note" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
        <p className="font-semibold leading-relaxed text-ink">
          {t({ en: "Personal health note hidden while Privacy Shield is on", mm: "ကိုယ်ရေးလုံခြုံမှု အကာအကွယ် ဖွင့်ထားသဖြင့် ကျန်းမာရေး မှတ်ချက်ကို ဖုံးထားပါသည်" }, lang)}
        </p>
        <button type="button" className={`${btnSecondary} !min-h-12`} onClick={reveal}>
          {t({ en: "Show note", mm: "မှတ်ချက် ကြည့်ရန်" }, lang)}
        </button>
      </div>
    );
  }
  return (
    <p role="note" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 leading-relaxed text-amber-950">
      {t(ciText.pregnancyNotice, lang)}
      {showSideSleepTip && <span className="mt-2 block font-medium">{t(ciText.pregnancySideSleepTip, lang)}</span>}
    </p>
  );
}

/** Calm, non-diagnostic support note shown on mood screening cards and on the done screen when mood was asked. */
export function MoodSupportNote({ lang }) {
  return (
    <p role="note" className="mt-4 rounded-2xl border border-line bg-brand-50/40 p-4 text-base leading-relaxed text-ink">
      {t(ciText.moodSupportNote, lang)}
    </p>
  );
}

/** A 2-item validated mood screening card (PHQ-2 / GAD-2) with Privacy Mask and "Prefer not to answer". */
export function MoodCard({ card, entry, onChange, lang, maskOn }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const hiddenByMask = !revealed && Boolean(maskedTitle(card, maskOn, lang));
  const muted = Boolean(entry?.unknown || entry?.skipped);
  const pickedItems = entry?.items ?? {};

  return (
    <div>
      <Heading card={card} lang={lang} maskOn={maskOn} revealed={revealed} onReveal={reveal} />
      {!hiddenByMask && (
        <>
          <p className="mt-2 text-base leading-relaxed text-body">{t(ciText.moodHint, lang)}</p>
          <div className={`mt-5 space-y-5 transition-opacity ${muted ? "opacity-60" : ""}`}>
            {(card.items ?? []).map((item) => {
              const selectedNo = pickedItems[item.item_no] ?? pickedItems[String(item.item_no)];
              return (
                <fieldset key={item.item_no} className="rounded-2xl border-2 border-line bg-white p-4">
                  <legend className="px-1 text-[1.0625rem] font-bold leading-relaxed text-ink">
                    {item.item_no}. {pickText(item, lang)}
                  </legend>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(card.options ?? []).map((option) => {
                      const selected = !muted && Number(selectedNo) === option.option_no;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onChange(setMoodItem(entry, item.item_no, option.option_no))}
                          className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-left text-base leading-relaxed transition-[border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 ${
                            selected
                              ? "border-brand-600 bg-brand-50 font-semibold text-brand-900"
                              : "border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/40"
                          }`}
                        >
                          <Tick multiple={false} selected={selected} />
                          <span>{pickText(option, lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
          <MoodSupportNote lang={lang} />
        </>
      )}
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} skipLabel={ciText.preferNotToAnswer} />
    </div>
  );
}

/** A single- or multiple-choice card. */
export function ChoiceCard({ card, entry, onChange, lang, maskOn }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const hiddenByMask = !revealed && Boolean(maskedTitle(card, maskOn, lang));
  const multiple = card.type === "multiple";
  const picked = entry?.optionNos ?? [];
  const pick = (no) => onChange({ optionNos: multiple ? toggleOption(card, picked, no) : [no] });

  return (
    <fieldset>
      <legend className="w-full">
        <Heading card={card} lang={lang} maskOn={maskOn} revealed={revealed} onReveal={reveal} />
        {!hiddenByMask && (
          <span className="mt-2 block text-base text-body">{t(multiple ? ciText.chooseMany : ciText.chooseOne, lang)}</span>
        )}
      </legend>
      {!hiddenByMask && (
        <>
          <div className="mt-5 space-y-3">
            {card.options.map((option) => (
              <OptionRow key={option.id} card={card} option={option} selected={picked.includes(option.option_no)} multiple={multiple} lang={lang} onPick={pick} />
            ))}
          </div>
          {card.code === "GATE-PREG-01" && picked.includes(1) && <PregnancyNotice lang={lang} maskOn={maskOn} />}
        </>
      )}
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
    </fieldset>
  );
}

/** A number card: numeric input supporting optional unit switching (kg/lb, in/cm, mg/dL/mmol/L). */
export function NumberCard({ card, entry, onChange, lang, maskOn }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const hiddenByMask = !revealed && Boolean(maskedTitle(card, maskOn, lang));
  const units = [card.number.unit, ...(card.number.alt_units ?? []).map((u) => u.unit)].filter(Boolean);
  const activeUnit = entry?.unit ?? (entry?.value !== undefined ? card.number.unit : defaultUnitFor(card));
  const spec = unitSpecFor(card, activeUnit);
  const { min, max } = spec;
  const raw = entry?.raw ?? entry?.value ?? "";
  const check = validateUnitEntry(card, { ...entry, unit: activeUnit, raw });
  const bad = raw !== "" && !entry?.unknown && !entry?.skipped && !check.ok;
  const id = `number-${card.id}`;

  const switchUnit = (nextUnit) => {
    if (nextUnit === activeUnit) return;
    const converted = convertUnitValue(card, raw, activeUnit, nextUnit);
    onChange(converted !== "" ? { raw: converted, unit: nextUnit } : { raw: "", unit: nextUnit });
  };

  return (
    <div>
      <Heading card={card} lang={lang} maskOn={maskOn} revealed={revealed} onReveal={reveal} />
      {!hiddenByMask && (
        <>
          {units.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Unit">
              {units.map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={activeUnit === u}
                  onClick={() => switchUnit(u)}
                  className={`min-h-12 rounded-xl border-2 px-4 font-semibold transition-colors ${
                    activeUnit === u ? "border-brand-600 bg-brand-50 text-brand-900" : "border-line bg-white text-ink hover:border-brand-300"
                  }`}
                >
                  {t(unitText[u] ?? { en: u }, lang)}
                </button>
              ))}
            </div>
          )}
          <label htmlFor={id} className="mt-5 block text-base text-body">
            {t(ciText.typeNumber, lang)} ({t(ciText.numberRange, lang, { min, max })})
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              id={id}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={raw}
              aria-invalid={bad}
              aria-describedby={bad ? `${id}-error` : undefined}
              onChange={(event) => onChange({ raw: event.target.value, unit: activeUnit })}
              className={`min-h-14 w-40 rounded-2xl border-2 bg-white px-4 text-2xl font-bold text-ink focus:outline-none focus:ring-4 focus:ring-brand-100 ${bad ? "border-red-500" : "border-line focus:border-brand-600"}`}
            />
            <span className="text-lg text-body">{t(unitText[activeUnit] ?? { en: activeUnit }, lang)}</span>
          </div>
          {bad && (
            <p id={`${id}-error`} role="alert" className="mt-2 text-base font-semibold text-red-700">
              {t(ciText.numberBad, lang, { min, max })}
            </p>
          )}
          {card.code === "GATE-PREG-01B" && Boolean(entry?.unknown) && <PregnancyNotice lang={lang} showSideSleepTip maskOn={maskOn} />}
        </>
      )}
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
    </div>
  );
}

/** A systolic/diastolic blood-pressure pair card (Reading 1 required, Reading 2 optional). */
export function PairNumberCard({ card, entry, onChange, lang, maskOn }) {
  const [showSecond, setShowSecond] = useState(() => {
    const opts = card.options ?? [];
    const r2Ids = opts.filter((o) => o.option_no >= 3).map((o) => o.id);
    return r2Ids.some((id) => entry?.rowValues?.[id]);
  });
  const muted = Boolean(entry?.unknown || entry?.skipped);
  const rowMap = entry?.rowValues ?? {};
  const optByNo = new Map((card.options ?? []).map((o) => [o.option_no, o]));
  const pairValidation = validatePairCounts(card, entry);

  const setVal = (optId, raw) => {
    onChange({ rowValues: { ...rowMap, [optId]: raw } });
  };

  const toggleSecond = () => {
    if (showSecond) {
      const nextMap = { ...rowMap };
      for (const no of [3, 4]) {
        if (optByNo.has(no)) delete nextMap[optByNo.get(no).id];
      }
      onChange({ rowValues: nextMap });
      setShowSecond(false);
    } else {
      setShowSecond(true);
    }
  };

  const renderPair = (title, topNo, botNo, orderBad) => {
    const topOpt = optByNo.get(topNo);
    const botOpt = optByNo.get(botNo);
    if (!topOpt || !botOpt) return null;
    const topSpec = optionBoundFor(card, topNo);
    const botSpec = optionBoundFor(card, botNo);
    const topRaw = rowMap[topOpt.id] ?? "";
    const botRaw = rowMap[botOpt.id] ?? "";
    const topBad = !muted && topRaw !== "" && !validateNumber(card, topRaw, topSpec).ok;
    const botBad = !muted && botRaw !== "" && !validateNumber(card, botRaw, botSpec).ok;

    return (
      <div className="rounded-2xl border-2 border-line bg-white p-4">
        <p className="text-base font-bold text-ink">{title}</p>
        <div className={`mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 ${muted ? "opacity-60" : ""}`}>
          <div>
            <label htmlFor={`bp-${card.id}-${topOpt.id}`} className="block text-sm font-semibold text-body">
              {t(ciText.bpTop, lang)} ({topSpec.min}–{topSpec.max})
            </label>
            <input
              id={`bp-${card.id}-${topOpt.id}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={topRaw}
              onChange={(e) => setVal(topOpt.id, e.target.value)}
              className={`mt-1 min-h-14 w-full rounded-xl border-2 bg-white px-4 text-2xl font-bold text-ink focus:outline-none focus:ring-4 focus:ring-brand-100 ${
                topBad || orderBad ? "border-red-500" : "border-line focus:border-brand-600"
              }`}
            />
            {topBad && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{t(ciText.numberBad, lang, { min: topSpec.min, max: topSpec.max })}</p>}
          </div>
          <div>
            <label htmlFor={`bp-${card.id}-${botOpt.id}`} className="block text-sm font-semibold text-body">
              {t(ciText.bpBottom, lang)} ({botSpec.min}–{botSpec.max})
            </label>
            <input
              id={`bp-${card.id}-${botOpt.id}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={botRaw}
              onChange={(e) => setVal(botOpt.id, e.target.value)}
              className={`mt-1 min-h-14 w-full rounded-xl border-2 bg-white px-4 text-2xl font-bold text-ink focus:outline-none focus:ring-4 focus:ring-brand-100 ${
                botBad || orderBad ? "border-red-500" : "border-line focus:border-brand-600"
              }`}
            />
            {botBad && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{t(ciText.numberBad, lang, { min: botSpec.min, max: botSpec.max })}</p>}
          </div>
        </div>
        {!muted && orderBad && (
          <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{t(ciText.bpOrderBad, lang)}</p>
        )}
      </div>
    );
  };

  return (
    <div>
      <Heading card={card} lang={lang} maskOn={maskOn} />
      <div className="mt-5 space-y-4">
        {renderPair(t(ciText.bpReading1, lang), 1, 2, Boolean(pairValidation.pairErrors?.r1))}
        {showSecond && renderPair(t(ciText.bpReading2, lang), 3, 4, Boolean(pairValidation.pairErrors?.r2))}
        <button type="button" onClick={toggleSecond} className={`${btnSecondary} !min-h-12`}>
          {t(showSecond ? ciText.bpHideReading2 : ciText.bpAddReading2, lang)}
        </button>
      </div>
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
    </div>
  );
}

/** A multi-row counter card with 48px+ −/+ tap buttons and direct number entry per row. */
export function MultiNumberCard({ card, entry, onChange, lang, maskOn }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const hiddenByMask = !revealed && Boolean(maskedTitle(card, maskOn, lang));
  const { min = 0, max = 60, step = 1, unit = "" } = card.number ?? {};
  const values = rowValuesOf(card, entry);
  const unitLabel = unit ? t(unitText[unit] ?? { en: unit }, lang) : "";
  const muted = Boolean(entry?.unknown || entry?.skipped);

  return (
    <div>
      <Heading card={card} lang={lang} maskOn={maskOn} revealed={revealed} onReveal={reveal} />
      {!hiddenByMask && (
        <>
          <p className="mt-2 text-base leading-relaxed text-body">
            {t(ciText.counterHint, lang, { max })}{unitLabel ? ` (${unitLabel})` : ""}
          </p>
          <div className={`mt-5 space-y-3 transition-opacity ${muted ? "opacity-60" : ""}`}>
            {card.options.map((option) => {
              const raw = values[option.id] ?? String(min);
              const check = validateNumber(card, raw);
              const bad = !muted && !check.ok;
              const num = check.ok ? Number(check.value) : null;
              const active = !muted && num !== null && num > min;
              const label = pickText(option, lang);
              const inputId = `row-${card.id}-${option.id}`;
              const errId = `${inputId}-error`;

              return (
                <div
                  key={option.id}
                  className={`rounded-2xl border-2 px-4 py-3.5 transition-colors ${
                    bad
                      ? "border-red-500 bg-red-50/40"
                      : active
                        ? "border-brand-600 bg-brand-50/40"
                        : "border-line bg-white"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <label htmlFor={inputId} className="min-w-0 flex-1 text-[1.0625rem] font-medium leading-relaxed text-ink">
                      {label}
                    </label>
                    <div className="flex shrink-0 items-center justify-end gap-2">
                      <button
                        type="button"
                        aria-label={t(ciText.counterMinus, lang, { label })}
                        disabled={!muted && num !== null && num <= min}
                        onClick={() => onChange(stepRowCount(card, entry, option.id, -1))}
                        className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-line bg-white text-ink transition-colors hover:border-brand-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus size={20} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                      <input
                        id={inputId}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        aria-label={t(ciText.counterValue, lang, { label })}
                        aria-invalid={bad}
                        aria-describedby={bad ? errId : undefined}
                        value={raw}
                        onChange={(event) => onChange(setRowCount(card, entry, option.id, event.target.value))}
                        className={`min-h-12 w-16 rounded-xl border-2 bg-white px-2 text-center text-xl font-bold text-ink focus:outline-none focus:ring-4 focus:ring-brand-100 ${
                          bad ? "border-red-500" : "border-line focus:border-brand-600"
                        }`}
                      />
                      <button
                        type="button"
                        aria-label={t(ciText.counterPlus, lang, { label })}
                        disabled={!muted && num !== null && num + step > max}
                        onClick={() => onChange(stepRowCount(card, entry, option.id, 1))}
                        className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 border-line bg-white text-ink transition-colors hover:border-brand-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {bad && (
                    <p id={errId} role="alert" className="mt-2 text-base font-semibold text-red-700">
                      {t(ciText.numberBad, lang, { min, max })}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
    </div>
  );
}

/**
 * The weekly / anytime warning-signs list: every body area appears as an
 * expandable section on one screen, with the optional private panel, "None of
 * these" and "Not sure" always reachable at the bottom without clicking through
 * 8 separate pages. A "Not sure" or empty answer is never shown or sent as "none".
 */
const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];
const fmtCount = (n, lang) => (lang === "mm" ? String(n).replace(/[0-9]/g, (d) => MY_DIGITS[d]) : String(n));

export function SweepFlow({ card, entry, onChange, onDone, onBack, lang, maskOn, busy = false, weeklyDue = false, hasMoreCards = true }) {
  const { groups, privateOptions, noneOption } = groupOptions(card);
  const picked = entry?.optionNos ?? [];
  const [openAreas, setOpenAreas] = useState(() => {
    const initial = {};
    for (const g of groups) {
      if (g.options.some((opt) => picked.includes(opt.option_no))) initial[g.area] = true;
    }
    return initial;
  });
  const privateSkipNo = (card.private ?? []).slice(-1)[0];
  const hasRealPrivatePick = privateOptions.some(
    (opt) => opt.option_no !== privateSkipNo && picked.includes(opt.option_no),
  );
  const [privateOpen, setPrivateOpen] = useState(() => !maskOn && hasRealPrivatePick);
  const [prevMask, setPrevMask] = useState(maskOn);
  if (prevMask !== maskOn) {
    setPrevMask(maskOn);
    if (maskOn && privateOpen) setPrivateOpen(false);
  }
  const pick = (no) => onChange({ optionNos: toggleOption(card, picked, no) });
  const summary = sweepSummary(card, entry);
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";

  const toggleArea = (area) => setOpenAreas((prev) => ({ ...prev, [area]: !prev[area] }));

  return (
    <section aria-labelledby="sweep-title">
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
        {t(weeklyDue ? ciText.sweepWeeklyBadge : ciText.sweepTitle, lang)}
      </p>
      <h2 id="sweep-title" className={`mt-1 text-2xl font-extrabold text-ink ${isMm ? "leading-[1.6]" : "leading-tight"}`}>
        {weeklyDue ? t(ciText.sweepWeeklyTitle, lang) : pickText(card, lang)}
      </h2>
      <p className={`mt-2 text-base text-body ${leading}`}>
        {t(weeklyDue ? ciText.sweepWeeklyHint : ciText.sweepTapHint, lang)}
      </p>

      <div className="mt-5 space-y-2.5">
        {groups.map((group) => {
          const isOpen = Boolean(openAreas[group.area]);
          const selectedCount = group.options.filter((opt) => picked.includes(opt.option_no)).length;
          const areaLabel = t(areaText[group.area] ?? { en: group.area }, lang);
          return (
            <div
              key={group.area}
              className={`overflow-hidden rounded-2xl border-2 transition-colors duration-200 ${
                selectedCount > 0
                  ? "border-brand-600 bg-brand-50/30"
                  : isOpen
                    ? "border-brand-300 bg-white"
                    : "border-line bg-white"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleArea(group.area)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-brand-50/40"
              >
                <span className={`font-bold text-ink ${isMm ? "leading-[1.7]" : "leading-snug"}`}>{areaLabel}</span>
                <span className="flex shrink-0 items-center gap-2">
                  {selectedCount > 0 ? (
                    <span className="inline-flex items-center rounded-full bg-brand-700 px-2.5 py-0.5 text-xs font-bold text-white">
                      {t(ciText.sweepAreaSelected, lang, { n: fmtCount(selectedCount, lang) })}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-muted">
                      {t(ciText.sweepAreaCount, lang, { n: fmtCount(group.options.length, lang) })}
                    </span>
                  )}
                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    className={`shrink-0 text-muted transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180 text-brand-700" : ""}`}
                  />
                </span>
              </button>

              {isOpen && (
                <div className="space-y-2.5 border-t border-line bg-white px-3 py-3 sm:px-4">
                  {group.options.map((option) => (
                    <OptionRow key={option.id} card={card} option={option} selected={picked.includes(option.option_no)} multiple lang={lang} onPick={pick} />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {privateOptions.length > 0 && (
          <div className="rounded-2xl border border-line bg-white p-4">
            <h3 className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
              {maskOn ? t({ en: "General wellness questions (optional)", mm: "ယေဘုယျ ကျန်းမာရေး မေးခွန်းများ (ရွေးချယ်ခွင့်)" }, lang) : t(ciText.privateTitle, lang)}
            </h3>
            <p className={`mt-1 text-base text-body ${leading}`}>{t(ciText.privateHint, lang)}</p>
            {!privateOpen ? (
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" className={`${btnSecondary} !min-h-12`} onClick={() => setPrivateOpen(true)}>
                  {t(ciText.privateOpen, lang)}
                </button>
                <button type="button" className={`${btnSecondary} !min-h-12`} onClick={() => { setPrivateOpen(false); onChange({ optionNos: [...picked.filter((n) => !card.private.includes(n)), privateSkipNo] }); }}>
                  {t(ciText.privateSkip, lang)}
                </button>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {privateOptions.map((option) => (
                  <OptionRow key={option.id} card={card} option={option} selected={picked.includes(option.option_no)} multiple lang={lang} onPick={pick} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 space-y-3 border-t border-line pt-5">
        {noneOption && (
          <OptionRow
            card={card}
            option={{ ...noneOption, text_en: t(ciText.none, "en"), text_mm: t(ciText.none, "mm") }}
            selected={picked.includes(noneOption.option_no)}
            multiple
            lang={lang}
            onPick={pick}
          />
        )}
        <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
        {summary === "none" && <p className={`text-base text-body ${leading}`}>{t(ciText.noneNote, lang)}</p>}
      </div>

      <div className={`mt-8 flex flex-wrap gap-3 ${onBack ? "justify-between" : "justify-end"}`}>
        {onBack && (
          <button type="button" className={btnSecondary} onClick={onBack}>
            {t(ciText.back, lang)}
          </button>
        )}
        <button type="button" className={btnPrimary} onClick={onDone} disabled={busy}>
          {t(hasMoreCards ? ciText.sweepContinue : ciText.next, lang)}
        </button>
      </div>
    </section>
  );
}

function SignFollowUp({ sign, entry, onChange, lang, maskOn }) {
  const [shown, setShown] = useState(false);
  const neutral = !shown ? maskedTitle(sign, maskOn, lang) : null;
  const choices = [
    ["still_there", ciText.signStill],
    ["went_away", ciText.signGone],
    ["saw_doctor", ciText.signDoctor],
  ];

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      {neutral ? (
        <div>
          <h3 className="text-lg font-bold text-ink">{neutral}</h3>
          <button type="button" className={`${btnSecondary} mt-3 !min-h-12`} onClick={() => setShown(true)}>
            {t(ciText.maskShow, lang)}
          </button>
        </div>
      ) : (
        <h3 className="text-lg font-bold leading-snug text-ink">{pickText({ text_en: sign.sign_en, text_mm: sign.sign_mm }, lang)}</h3>
      )}
      <div className="mt-3 flex flex-col gap-3">
        {choices.map(([answer, label]) => (
          <button
            key={answer}
            type="button"
            aria-pressed={entry?.answer === answer}
            className={`${btnSecondary} !min-h-12 ${entry?.answer === answer ? "!border-brand-600 !bg-brand-50" : ""}`}
            onClick={() => onChange(entry?.answer === answer ? undefined : { answer })}
          >
            {t(label, lang)}
          </button>
        ))}
      </div>
      {entry?.answer === "went_away" && <p className="mt-3 text-base text-body">{t(ciText.signGoneNote, lang)}</p>}
    </div>
  );
}

/** Open warning signs from earlier check-ins: still there, gone, or seen by a doctor. */
export function SignFollowUps({ signs, entries, onChange, onDone, lang, maskOn }) {
  return (
    <section aria-labelledby="signs-title">
      <h2 id="signs-title" className="text-2xl font-extrabold text-ink">
        {t(ciText.signsTitle, lang)}
      </h2>
      <p className="mt-1 text-base text-body">{t(ciText.signsHint, lang)}</p>
      <div className="mt-5 space-y-4">
        {signs.map((sign) => (
          <SignFollowUp key={sign.id} sign={sign} entry={entries[`sign-${sign.id}`]} onChange={(entry) => onChange(sign, entry)} lang={lang} maskOn={maskOn} />
        ))}
      </div>
      <div className="mt-8 flex justify-end">
        <button type="button" className={btnPrimary} onClick={onDone}>
          {t(ciText.signsContinue, lang)}
        </button>
      </div>
    </section>
  );
}
