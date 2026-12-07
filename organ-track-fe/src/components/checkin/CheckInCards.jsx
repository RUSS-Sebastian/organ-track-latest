import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { btnPrimary, btnSecondary } from "../landing/styles";
import { groupOptions, maskedTitle, pickText, rowValuesOf, setRowCount, stepRowCount, sweepSummary, toggleNotSure, toggleOption, validateNumber } from "./checkinLogic";
import { areaText, ciText, t, unitText } from "./checkinV3Text";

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

/** "Not sure" (every card) and "Skip" (optional cards). */
function SideButtons({ card, entry, lang, onChange }) {
  const sure = Boolean(entry?.unknown);
  const skipped = Boolean(entry?.skipped);
  // Only multiple-choice cards (the warning signs) must keep ticks; on a single-choice card "Not sure" simply replaces the pick.
  const multiple = card.type === "multiple";
  const ticked = multiple && (entry?.optionNos ?? []).length > 0;
  return (
    <div className="mt-4 flex flex-wrap gap-3">
      <button type="button" aria-pressed={sure} disabled={ticked} className={`${btnSecondary} !min-h-12 ${sure ? "!border-brand-600 !bg-brand-50" : ""} disabled:opacity-50`} onClick={() => onChange(multiple ? toggleNotSure(entry) : sure ? undefined : { unknown: true })}>
        {t(ciText.notSure, lang)}
      </button>
      {card.skippable && (
        <button type="button" aria-pressed={skipped} className={`${btnSecondary} !min-h-12 ${skipped ? "!border-brand-600 !bg-brand-50" : ""}`} onClick={() => onChange(skipped ? undefined : { skipped: true })}>
          {t(ciText.skip, lang)}
        </button>
      )}
    </div>
  );
}

/** The question text, or a neutral heading while the privacy mask hides a sensitive card. */
function Heading({ card, lang, maskOn, revealed, onReveal }) {
  const [shown, setShown] = useState(false);
  const isShown = revealed ?? shown;
  const reveal = onReveal ?? (() => setShown(true));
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

export function PregnancyNotice({ lang }) {
  return (
    <p role="note" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 leading-relaxed text-amber-950">
      {t(ciText.pregnancyNotice, lang)}
    </p>
  );
}

/** A single- or multiple-choice card. */
export function ChoiceCard({ card, entry, onChange, lang, maskOn }) {
  const multiple = card.type === "multiple";
  const picked = entry?.optionNos ?? [];
  const pick = (no) => onChange({ optionNos: multiple ? toggleOption(card, picked, no) : [no] });

  return (
    <fieldset>
      <legend className="w-full">
        <Heading card={card} lang={lang} maskOn={maskOn} />
        <span className="mt-2 block text-base text-body">{t(multiple ? ciText.chooseMany : ciText.chooseOne, lang)}</span>
      </legend>
      <div className="mt-5 space-y-3">
        {card.options.map((option) => (
          <OptionRow key={option.id} card={card} option={option} selected={picked.includes(option.option_no)} multiple={multiple} lang={lang} onPick={pick} />
        ))}
      </div>
      {card.code === "GATE-PREG-01" && picked.includes(1) && <PregnancyNotice lang={lang} />}
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
    </fieldset>
  );
}

/** A number card: a numeric keypad field, no steppers and no pre-filled value. */
export function NumberCard({ card, entry, onChange, lang, maskOn }) {
  const { min, max, unit } = card.number;
  const value = entry?.value ?? "";
  const bad = value !== "" && !validateNumber(card, value).ok;
  const id = `number-${card.id}`;
  // While the privacy mask hides a sensitive card, the unit would give the topic away.
  const hideUnit = Boolean(maskedTitle(card, maskOn, lang));

  return (
    <div>
      <Heading card={card} lang={lang} maskOn={maskOn} />
      <label htmlFor={id} className="mt-5 block text-base text-body">
        {t(ciText.typeNumber, lang)} ({t(ciText.numberRange, lang, { min, max })})
      </label>
      <div className="mt-2 flex items-center gap-3">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={bad}
          aria-describedby={bad ? `${id}-error` : undefined}
          onChange={(event) => onChange({ value: event.target.value })}
          className={`min-h-14 w-40 rounded-2xl border-2 bg-white px-4 text-2xl font-bold text-ink focus:outline-none focus:ring-4 focus:ring-brand-100 ${bad ? "border-red-500" : "border-line focus:border-brand-600"}`}
        />
        {!hideUnit && <span className="text-lg text-body">{t(unitText[unit] ?? { en: unit }, lang)}</span>}
      </div>
      {bad && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-base font-semibold text-red-700">
          {t(ciText.numberBad, lang, { min, max })}
        </p>
      )}
      <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
    </div>
  );
}

/** A multi-row counter card with 48px+ −/+ tap buttons and direct number entry per row. */
export function MultiNumberCard({ card, entry, onChange, lang, maskOn }) {
  const [revealed, setRevealed] = useState(false);
  const hiddenByMask = !revealed && Boolean(maskedTitle(card, maskOn, lang));
  const { min = 0, max = 60, step = 1, unit = "" } = card.number ?? {};
  const values = rowValuesOf(card, entry);
  const unitLabel = unit ? t(unitText[unit] ?? { en: unit }, lang) : "";
  const muted = Boolean(entry?.unknown || entry?.skipped);

  return (
    <div>
      <Heading card={card} lang={lang} maskOn={maskOn} revealed={revealed} onReveal={() => setRevealed(true)} />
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
 * The warning-signs list, split by body area over several screens. The last
 * screen has the optional private panel, "None of these" and "Not sure".
 * A "Not sure" or empty answer is never shown or sent as "none".
 */
export function SweepFlow({ card, entry, onChange, onDone, onBack, lang, maskOn, busy = false }) {
  const { groups, privateOptions, noneOption } = groupOptions(card);
  const [page, setPage] = useState(0);
  const [privateOpen, setPrivateOpen] = useState(false);
  const total = groups.length + 1;
  const last = page === total - 1;
  const picked = entry?.optionNos ?? [];
  const privateSkipNo = (card.private ?? []).slice(-1)[0];
  const pick = (no) => onChange({ optionNos: toggleOption(card, picked, no) });
  const summary = sweepSummary(card, entry);

  const next = () => (last ? onDone() : setPage(page + 1));
  const prev = () => (page === 0 ? onBack() : setPage(page - 1));

  return (
    <section aria-labelledby="sweep-title">
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700">{t(ciText.sweepPart, lang, { n: page + 1, total })}</p>
      <h2 id="sweep-title" className="mt-1 text-2xl font-extrabold text-ink">
        {last ? t(ciText.sweepLast, lang) : t(areaText[groups[page].area] ?? { en: groups[page].area }, lang)}
      </h2>
      <p className="mt-1 text-base text-body">{pickText(card, lang)}</p>

      {!last && (
        <div className="mt-5 space-y-3">
          {groups[page].options.map((option) => (
            <OptionRow key={option.id} card={card} option={option} selected={picked.includes(option.option_no)} multiple lang={lang} onPick={pick} />
          ))}
        </div>
      )}

      {last && (
        <div className="mt-5 space-y-5">
          {privateOptions.length > 0 && (
            <div className="rounded-2xl border border-line bg-white p-4">
              <h3 className="text-lg font-bold text-ink">{maskOn ? t({ en: "General wellness questions (optional)", mm: "ယေဘုယျ ကျန်းမာရေး မေးခွန်းများ (ရွေးချယ်ခွင့်)" }, lang) : t(ciText.privateTitle, lang)}</h3>
              <p className="mt-1 text-base text-body">{t(ciText.privateHint, lang)}</p>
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
                <div className="mt-3 space-y-3">
                  {privateOptions.map((option) => (
                    <OptionRow key={option.id} card={card} option={option} selected={picked.includes(option.option_no)} multiple lang={lang} onPick={pick} />
                  ))}
                </div>
              )}
            </div>
          )}
          {noneOption && (
            <OptionRow card={card} option={{ ...noneOption, text_en: t(ciText.none, "en"), text_mm: t(ciText.none, "mm") }} selected={picked.includes(noneOption.option_no)} multiple lang={lang} onPick={pick} />
          )}
          <SideButtons card={card} entry={entry} lang={lang} onChange={onChange} />
          {summary === "none" && <p className="text-base text-body">{t(ciText.noneNote, lang)}</p>}
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-between gap-3">
        <button type="button" className={btnSecondary} onClick={prev}>
          {t(ciText.back, lang)}
        </button>
        <button type="button" className={btnPrimary} onClick={next} disabled={busy}>
          {t(ciText.next, lang)}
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
