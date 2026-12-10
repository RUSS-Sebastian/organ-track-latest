import { useState } from "react";
import { AlertTriangle, CalendarDays, Check, CircleAlert, Info, Stethoscope } from "lucide-react";
import { tr } from "../questions/questionsText";
import { formatReportDate } from "../symptoms/symptomText";
import { COMMON, CONDITION_GROUP_LABELS, CONDITION_GROUPS, MESSAGES, TEXT_MAX } from "./profileSchema";
import {
  ageFromBirthYear,
  ageNote,
  birthYearFromAge,
  bpWarning,
  cholesterolWarning,
  defaultUnitForField,
  fromStoredUnit,
  parseNumberText,
  sugarWarning,
  toStoredUnit,
} from "./profileLogic";
import { pText } from "./profileText";

const card = "rounded-3xl border border-line bg-white p-5 sm:p-6";
const rowBorder = "border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0";
const inputBase =
  "h-12 w-full rounded-xl border bg-white px-4 text-[1.0625rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:ring-4";
const inputState = (bad) =>
  bad
    ? "border-[#E5484D] focus:border-[#E5484D] focus:ring-[#FDE8E8]"
    : "border-line hover:border-brand-300 focus:border-brand-600 focus:ring-brand-100";

const fieldId = (stepKey, path) => `hp-${stepKey}-${path.replace(/\./g, "-")}`;

function ErrorText({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 font-medium text-[#B91C1C]">
      <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** "See a doctor today" (red) or "See a doctor soon" (amber), shown at once under the reading. */
function Warning({ level, lang }) {
  if (!level) return null;
  const today = level === "today";
  return (
    <p
      role="alert"
      className={`mt-4 flex items-start gap-3 rounded-2xl border p-4 text-lg font-bold leading-snug ${
        today ? "border-[#F5C2C2] bg-[#FDF0F0] text-[#9B1C1C]" : "border-[#F2D58A] bg-[#FFF8E6] text-[#7A5200]"
      }`}
    >
      {today ? (
        <AlertTriangle size={24} className="shrink-0" aria-hidden="true" />
      ) : (
        <Stethoscope size={24} className="shrink-0" aria-hidden="true" />
      )}
      <span>{tr(today ? MESSAGES.warnToday : MESSAGES.warnSoon, lang)}</span>
    </p>
  );
}

function Note({ children, tone = "info" }) {
  return (
    <p
      className={`mt-4 flex items-start gap-3 rounded-2xl p-4 leading-relaxed ${
        tone === "warn" ? "bg-[#FFF8E6] text-[#7A5200]" : "bg-[#F4F8F6] text-body"
      }`}
    >
      <Info size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** One-tap answers. Tapping the chosen answer again clears it (back to "not answered"). */
function Choices({ labelledBy, choices, value, onPick, lang }) {
  const wide = choices.length > 3 || choices.some((c) => c.label.en.length > 14 || c.label.mm.length > 16);
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className={wide ? "grid gap-2 sm:grid-cols-2" : "flex flex-wrap gap-2"}
    >
      {choices.map((choice) => {
        const selected = value === choice.value;
        return (
          <button
            key={choice.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onPick(selected ? undefined : choice.value)}
            className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border-2 py-2 text-center font-semibold leading-snug transition-colors ${
              wide ? "px-4" : "grow basis-auto whitespace-nowrap px-3"
            } ${selected ? "border-brand-600 bg-brand-50 text-brand-900" : "border-line bg-white text-ink hover:border-brand-300"}`}
          >
            {selected && <Check size={16} strokeWidth={3} className="shrink-0" aria-hidden="true" />}
            <span>{tr(choice.label, lang)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A labelled question; `inline` puts short answers beside the label on wider screens. */
function Question({ id, label, hint, inline = false, children }) {
  return (
    <div className={inline ? "sm:grid sm:grid-cols-[minmax(0,1fr)_21rem] sm:items-center sm:gap-5" : ""}>
      <div>
        <p id={`${id}-label`} className="text-lg font-bold leading-snug text-ink [[data-lang=mm]_&]:leading-[1.7]">
          {label}
        </p>
        {hint && <p className="mt-1 leading-relaxed text-body">{hint}</p>}
      </div>
      <div className={inline ? "mt-3 sm:mt-0" : "mt-3"}>{children}</div>
    </div>
  );
}

/** Follow-up questions under a "Yes", indented with a green line. */
function FollowUps({ children }) {
  return <div className="mt-4 space-y-4 border-l-4 border-brand-100 pl-4">{children}</div>;
}

function TextInput({ id, label, value, onChange, error }) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type="text"
        maxLength={TEXT_MAX}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? undefined : e.target.value)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-2 ${inputBase} ${inputState(error)}`}
      />
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}

function DateInput({ id, label, value, onChange, error, max }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 font-semibold text-ink">
        <CalendarDays size={18} className="text-muted" aria-hidden="true" />
        {label}
      </label>
      <input
        id={id}
        type="date"
        max={max}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || undefined)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-2 sm:max-w-[16rem] ${inputBase} ${inputState(error)}`}
      />
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}

// ---- Numbers with units ----

const rangeLabel = (unit, n, fieldKey) => {
  const v = unit === "ft_in" ? fromStoredUnit("cm", n) : fromStoredUnit(unit, n, fieldKey);
  return String(v);
};

function displayText(unit, stored, fieldKey) {
  const shown = fromStoredUnit(unit, stored, fieldKey);
  if (shown === null) return { main: "", inch: "" };
  if (unit === "ft_in") return { main: String(shown.ft), inch: String(shown.inch) };
  return { main: String(shown), inch: "" };
}

/** A range message, without an empty gap where a unitless number has no unit. */
function errorMessage(error, lang) {
  if (!error.values) return tr(error, lang);
  const unit = tr(error.values.unit, lang);
  const text = unit ? tr(error, lang) : tr(error, lang).replace(" {unit}", "");
  return text.replace(/\{(\w+)\}/g, (_, key) => (key === "unit" ? unit : error.values[key]));
}

/** Text in a unit ->{ value } in the stored unit, or { error } (an {en, mm} entry). */
function evaluate(field, unit, text, unitLabel) {
  const main = parseNumberText(text.main);
  const inch = unit === "ft_in" ? parseNumberText(text.inch) : null;
  if (main === null && inch === null) return { value: undefined };
  if (Number.isNaN(main) || Number.isNaN(inch)) return { error: pText.errNumber };
  if (field.integer && !Number.isInteger(main)) return { error: pText.errWhole };

  const value = field.integer ? main : toStoredUnit(unit, main, { inch, fieldKey: field.key });
  if (value === null || value < field.min || value > field.max) {
    const shownUnit = unit === "ft_in" ? { en: "cm", mm: "စင်တီမီတာ" } : unitLabel;
    return {
      error: {
        en: pText.errRange.en,
        mm: pText.errRange.mm,
        values: {
          min: rangeLabel(unit, field.min, field.key),
          max: rangeLabel(unit, field.max, field.key),
          unit: shownUnit ?? { en: "", mm: "" },
        },
      },
    };
  }
  return { value };
}

/**
 * A number box with an optional unit switch. The saved value is always in the
 * stored unit (cm, kg, mg/dL); min/max are checked after converting. While the
 * text is not a valid number the box is marked and the last valid answer is kept.
 */
function NumberField({ id, field, value, onValue, extError, lang, label, hint, big = false }) {
  const units = field.unitOptions;
  const [userUnit, setUserUnit] = useState(() => (value !== undefined ? defaultUnitForField(field, lang) : null));
  const unit = userUnit ?? defaultUnitForField(field, lang);
  const [text, setText] = useState(() => displayText(unit, value, field.key));
  const [error, setError] = useState(null);

  const unitLabel = units?.find((u) => u.key === unit)?.label ?? field.unit;
  const errorText = error ? errorMessage(error, lang) : extError;

  const apply = (nextUnit, nextText) => {
    const nextLabel = units?.find((u) => u.key === nextUnit)?.label ?? field.unit;
    const result = evaluate(field, nextUnit, nextText, nextLabel);
    setError(result.error ?? null);
    // While the text is not a valid number, keep the saved answer; only an empty box clears it.
    if (!result.error) onValue(result.value);
  };

  const type = (part, raw) => {
    if (userUnit === null && raw !== "") {
      setUserUnit(unit);
    }
    const next = { ...text, [part]: raw };
    setText(next);
    apply(unit, next);
  };

  const switchUnit = (nextUnit) => {
    if (nextUnit === unit) return;
    setUserUnit(nextUnit);
    if (!error && value !== undefined) {
      setText(displayText(nextUnit, value, field.key));
    } else {
      apply(nextUnit, text);
    }
  };

  const bad = Boolean(errorText);
  const describedBy = [hint && `${id}-hint`, bad && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const box = (part, suffix, ariaLabel) => (
    <div className="relative min-w-0 flex-1 sm:max-w-[11rem]">
      <input
        id={part === "main" ? id : `${id}-inch`}
        type="text"
        inputMode={field.integer ? "numeric" : "decimal"}
        autoComplete="off"
        value={text[part]}
        onChange={(e) => type(part, e.target.value)}
        aria-label={ariaLabel}
        aria-invalid={bad ? "true" : undefined}
        aria-describedby={describedBy}
        className={`${inputBase} ${suffix ? "pr-16" : ""} ${inputState(bad)}`}
      />
      {suffix && (
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-muted">{suffix}</span>
      )}
    </div>
  );

  return (
    <div>
      <label
        htmlFor={id}
        className={`block text-ink ${big ? "text-lg font-bold leading-snug [[data-lang=mm]_&]:leading-[1.7]" : "font-semibold"}`}
      >
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 leading-relaxed text-body">
          {hint}
        </p>
      )}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-3">
          {unit === "ft_in" ? (
            <>
              {box("main", tr(pText.feet, lang), `${label} (${tr(pText.feet, lang)})`)}
              {box("inch", tr(pText.inches, lang), `${label} (${tr(pText.inches, lang)})`)}
            </>
          ) : (
            box("main", !units && unitLabel ? tr(unitLabel, lang) : null)
          )}
        </div>
        {units && (
          <div role="radiogroup" aria-label={`${label}: ${tr(pText.unit, lang)}`} className="flex gap-2">
            {units.map((u) => (
              <button
                key={u.key}
                type="button"
                role="radio"
                aria-checked={unit === u.key}
                onClick={() => switchUnit(u.key)}
                className={`min-h-12 rounded-full border-2 px-4 font-semibold transition-colors ${
                  unit === u.key ? "border-brand-600 bg-brand-50 text-brand-900" : "border-line bg-white text-body hover:border-brand-300"
                }`}
              >
                {tr(u.label, lang)}
              </button>
            ))}
          </div>
        )}
      </div>
      <ErrorText id={`${id}-error`}>{errorText}</ErrorText>
    </div>
  );
}

/** Birth year with a paired "Or enter age (years)" input synced in both directions. */
function BirthYearField({ id, item, value, onValue, extError, lang }) {
  const currentYear = new Date().getFullYear();
  const [yearSyncKey, setYearSyncKey] = useState(0);
  const [ageText, setAgeText] = useState(() => {
    const age = ageFromBirthYear(value, currentYear);
    return age === null ? "" : String(age);
  });
  const [ageError, setAgeError] = useState(null);

  const handleYearValue = (nextYear) => {
    onValue(nextYear);
    setAgeError(null);
    const computed = ageFromBirthYear(nextYear, currentYear);
    setAgeText(computed === null ? "" : String(computed));
  };

  const handleAgeChange = (raw) => {
    setAgeText(raw);
    const parsed = parseNumberText(raw);
    if (parsed === null) {
      setAgeError(null);
      onValue(undefined);
      setYearSyncKey((k) => k + 1);
      return;
    }
    if (Number.isNaN(parsed)) {
      setAgeError(pText.errNumber);
      return;
    }
    if (!Number.isInteger(parsed)) {
      setAgeError(pText.errWhole);
      return;
    }
    const computedYear = birthYearFromAge(parsed, item.min, item.max, currentYear);
    if (computedYear === null) {
      setAgeError({
        en: pText.errRange.en,
        mm: pText.errRange.mm,
        values: {
          min: String(currentYear - item.max),
          max: String(currentYear - item.min),
          unit: pText.yearsUnit,
        },
      });
      return;
    }
    setAgeError(null);
    onValue(computedYear);
    setYearSyncKey((k) => k + 1);
  };

  const ageId = `${id}-age`;
  const ageErrorText = ageError ? errorMessage(ageError, lang) : null;
  const badAge = Boolean(ageErrorText);

  return (
    <div className="space-y-4">
      <NumberField
        key={yearSyncKey}
        id={id}
        field={item}
        value={value}
        onValue={handleYearValue}
        extError={extError}
        lang={lang}
        big
        label={tr(item.label, lang)}
        hint={item.hint ? tr(item.hint, lang) : tr(pText.numberHint, lang)}
      />
      <div>
        <label htmlFor={ageId} className="block font-semibold text-ink">
          {tr(pText.ageLabel, lang)}
        </label>
        <div className="mt-2 flex">
          <div className="relative min-w-0 flex-1 sm:max-w-[11rem]">
            <input
              id={ageId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={ageText}
              onChange={(e) => handleAgeChange(e.target.value)}
              aria-invalid={badAge ? "true" : undefined}
              aria-describedby={badAge ? `${ageId}-error` : undefined}
              className={`${inputBase} pr-16 ${inputState(badAge)}`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-muted">
              {tr(pText.yearsUnit, lang)}
            </span>
          </div>
        </div>
        <ErrorText id={`${ageId}-error`}>{ageErrorText}</ErrorText>
      </div>
    </div>
  );
}

// ---- The step ----

/**
 * Renders one step of STEPS. `data` is the step's answers; `onChange(updater)`
 * receives (data) => newData. `errorFor(path)` gives a translated error for a
 * field from the server or the cross-field checks.
 */
export default function StepFields({ step, data, onChange, lang, gender, birthYear, pregnant, dueDate, errorFor, today }) {
  const sk = step.key;
  const age = ageNote(birthYear);
  const ageYears = birthYear ? new Date().getFullYear() - birthYear : null;

  const setKey = (key, value) =>
    onChange((d) => {
      const n = { ...d };
      if (value === undefined) delete n[key];
      else n[key] = value;
      return n;
    });

  const setSub = (key, sub, value) =>
    onChange((d) => {
      const obj = { ...(d[key] ?? {}) };
      if (value === undefined) delete obj[sub];
      else obj[sub] = value;
      const n = { ...d };
      if (Object.keys(obj).length) n[key] = obj;
      else delete n[key];
      return n;
    });

  /** Status answers: clearing the status clears the whole item; a positive answer clears "None". */
  const setStatus = (item, value) =>
    onChange((d) => {
      const n = { ...d };
      if (value === undefined) delete n[item.key];
      else n[item.key] = { ...(d[item.key] ?? {}), status: value };
      if (value === "yes" || value === "not_sure") {
        if (item.group && n.none_groups) {
          const rest = n.none_groups.filter((g) => g !== item.group);
          if (rest.length) n.none_groups = rest;
          else delete n.none_groups;
        }
        if (item.kind === "tick" || item.kind === "allergy") delete n.none;
      }
      return n;
    });

  const toggleNoneGroup = (group, on) =>
    onChange((d) => {
      const n = { ...d };
      const list = new Set(n.none_groups ?? []);
      if (on) {
        list.add(group);
        step.items.filter((i) => i.group === group).forEach((i) => delete n[i.key]);
      } else {
        list.delete(group);
      }
      if (list.size) n.none_groups = [...list];
      else delete n.none_groups;
      return n;
    });

  const toggleNone = (on) => onChange((d) => (on ? { none: true } : Object.fromEntries(Object.entries(d).filter(([k]) => k !== "none"))));

  const visible = (item) =>
    (!item.gender || item.gender === gender) &&
    (!item.showIf?.key || data[item.showIf.key] === item.showIf.equals) &&
    !(item.hideUnderAge && ageYears !== null && ageYears < item.hideUnderAge);

  const extra = (item, def) => {
    const path = `${item.key}.${def.key}`;
    const id = fieldId(sk, path);
    const value = data[item.key]?.[def.key];
    if (def.kind === "text") {
      return (
        <TextInput key={def.key} id={id} label={tr(def.label, lang)} value={value} error={errorFor(path)} onChange={(v) => setSub(item.key, def.key, v)} />
      );
    }
    return (
      <div key={def.key}>
        <p id={`${id}-label`} className="font-semibold text-ink">
          {tr(def.label, lang)}
        </p>
        <div className="mt-2">
          <Choices labelledBy={`${id}-label`} choices={def.choices} value={value} lang={lang} onPick={(v) => setSub(item.key, def.key, v)} />
        </div>
        <ErrorText>{errorFor(path)}</ErrorText>
      </div>
    );
  };

  const numberField = (item, field, path, value, onValue, big) => (
    <NumberField
      key={path}
      id={fieldId(sk, path)}
      field={field}
      value={value}
      onValue={onValue}
      extError={errorFor(path)}
      lang={lang}
      big={big}
      label={tr(field.label, lang)}
      hint={field.hint ? tr(field.hint, lang) : big ? tr(pText.numberHint, lang) : null}
    />
  );

  const renderItem = (item) => {
    const id = fieldId(sk, item.key);
    const label = tr(item.label, lang);
    const value = data[item.key];

    switch (item.kind) {
      case "number":
        return (
          <div key={item.key} className={rowBorder}>
            {item.key === "birth_year" ? (
              <BirthYearField
                id={id}
                item={item}
                value={value}
                onValue={(v) => setKey(item.key, v)}
                extError={errorFor(item.key)}
                lang={lang}
              />
            ) : (
              numberField(item, item, item.key, value, (v) => setKey(item.key, v), true)
            )}
            {item.key === "birth_year" && age && (
              <>
                {age === "under13" && <Note tone="warn">{tr(MESSAGES.under13, lang)}</Note>}
                <Note tone="warn">{tr(MESSAGES.under18, lang)}</Note>
              </>
            )}
          </div>
        );
      case "derived":
        if (!dueDate || data.pregnant !== "yes") return null;
        return (
          <div key={item.key} className={rowBorder}>
            <p className="flex items-center gap-2 font-semibold text-brand-800">
              <CalendarDays size={20} aria-hidden="true" />
              {tr(pText.dueDate, lang, { date: formatReportDate(dueDate, lang) })}
            </p>
          </div>
        );
      case "yesno":
      case "choice":
        return (
          <div key={item.key} className={rowBorder}>
            <Question id={id} label={label} hint={item.hint && tr(item.hint, lang)} inline={item.kind === "yesno"}>
              <Choices labelledBy={`${id}-label`} choices={item.choices} value={value} lang={lang} onPick={(v) => setKey(item.key, v)} />
            </Question>
            <ErrorText>{errorFor(item.key)}</ErrorText>
          </div>
        );
      case "condition":
      case "tick":
      case "allergy":
      case "yesno_detail": {
        const status = value?.status;
        return (
          <div key={item.key} className={rowBorder}>
            <Question id={id} label={label} inline>
              <Choices labelledBy={`${id}-label`} choices={item.choices} value={status} lang={lang} onPick={(v) => setStatus(item, v)} />
            </Question>
            {status === "yes" && (item.treated || item.extras?.length > 0) && (
              <FollowUps>
                {item.treated && extra(item, { key: "treated", kind: "choice", label: COMMON.treatedNow, choices: item.choices })}
                {(item.extras ?? []).map((def) => extra(item, def))}
              </FollowUps>
            )}
            <ErrorText>{errorFor(item.key)}</ErrorText>
          </div>
        );
      }
      case "habit": {
        const status = value?.status;
        const fields = item.fields.filter((f) => status && f.showIf?.status === status);
        return (
          <div key={item.key} className={rowBorder}>
            <Question id={id} label={label}>
              <Choices labelledBy={`${id}-label`} choices={item.choices} value={status} lang={lang} onPick={(v) => setStatus(item, v)} />
            </Question>
            {fields.length > 0 && (
              <FollowUps>
                {fields.map((f) => numberField(item, f, `${item.key}.${f.key}`, value?.[f.key], (v) => setSub(item.key, f.key, v)))}
              </FollowUps>
            )}
          </div>
        );
      }
      case "removed":
        return (
          <div key={item.key} className={rowBorder}>
            <p className="text-lg font-bold text-ink">{label}</p>
            <div className="mt-2">
              {item.options
                .filter((o) => !o.gender || o.gender === gender)
                .map((o) => {
                  const oid = fieldId(sk, `${item.key}.${o.key}`);
                  return (
                    <div key={o.key} className="border-t border-line py-4 first:border-t-0">
                      <Question id={oid} label={tr(o.label, lang)} inline>
                        <Choices
                          labelledBy={`${oid}-label`}
                          choices={item.choices}
                          value={value?.[o.key]}
                          lang={lang}
                          onPick={(v) => setSub(item.key, o.key, v)}
                        />
                      </Question>
                    </div>
                  );
                })}
            </div>
          </div>
        );
      case "none":
        return <NoneTick key={item.key} id={id} label={label} checked={value === true} onToggle={toggleNone} />;
      case "reading":
        return renderReading(item);
      default:
        return null;
    }
  };

  const renderReading = (item) => {
    const value = data[item.key] ?? {};
    const warning =
      item.key === "bp"
        ? bpWarning(value.systolic, value.diastolic, pregnant)
        : item.key === "sugar"
          ? sugarWarning(value.fasting_mg_dl, value.hba1c)
          : cholesterolWarning(value.total_mg_dl);
    return (
      <section key={item.key} aria-labelledby={`${fieldId(sk, item.key)}-title`} className={card}>
        <h2 id={`${fieldId(sk, item.key)}-title`} className="text-lg font-bold text-ink">
          {tr(item.label, lang)}
        </h2>
        <div className="mt-4 space-y-5">
          {item.fields.map((f) => {
            const path = `${item.key}.${f.key}`;
            if (f.kind === "date") {
              return (
                <DateInput
                  key={path}
                  id={fieldId(sk, path)}
                  label={tr(f.label, lang)}
                  value={value.date}
                  max={today}
                  error={errorFor(path)}
                  onChange={(v) => setSub(item.key, "date", v)}
                />
              );
            }
            return numberField(item, f, path, value[f.key], (v) => setSub(item.key, f.key, v));
          })}
        </div>
        <Warning level={warning} lang={lang} />
      </section>
    );
  };

  const items = step.items.filter(visible);

  if (sk === "readings") {
    return <div className="space-y-5">{items.map(renderItem)}</div>;
  }

  if (sk === "conditions") {
    const noneGroups = data.none_groups ?? [];
    return (
      <div className="space-y-5">
        {CONDITION_GROUPS.map((group) => (
          <section key={group} aria-labelledby={`hp-group-${group}`} className={card}>
            <h2 id={`hp-group-${group}`} className="text-sm font-bold uppercase tracking-[0.12em] text-brand-700 [[data-lang=mm]_&]:normal-case [[data-lang=mm]_&]:tracking-normal">
              {tr(CONDITION_GROUP_LABELS[group], lang)}
            </h2>
            <div className="mt-4">
              <NoneTick
                id={`hp-none-${group}`}
                label={tr(COMMON.none, lang)}
                checked={noneGroups.includes(group)}
                onToggle={(on) => toggleNoneGroup(group, on)}
              />
              <div className="mt-5">{items.filter((i) => i.group === group).map(renderItem)}</div>
            </div>
          </section>
        ))}
      </div>
    );
  }

  // "None" ticks go first so people with nothing to report can tick once.
  const none = items.filter((i) => i.kind === "none");
  const rest = items.filter((i) => i.kind !== "none");
  return (
    <section className={card}>
      {none.length > 0 && <div className="mb-5">{none.map(renderItem)}</div>}
      <div>{rest.map(renderItem)}</div>
    </section>
  );
}

/** A large tick box for "None of these". */
function NoneTick({ id, label, checked, onToggle }) {
  return (
    <label
      htmlFor={id}
      className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2 font-semibold transition-colors ${
        checked ? "border-brand-600 bg-brand-50 text-brand-900" : "border-dashed border-line text-ink hover:border-brand-300"
      }`}
    >
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onToggle(e.target.checked)} />
      <span
        aria-hidden="true"
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700 ${
          checked ? "border-brand-700 bg-brand-700 text-white" : "border-[#B9C8C0] bg-white"
        }`}
      >
        {checked && <Check size={15} strokeWidth={3} />}
      </span>
      <span>{label}</span>
    </label>
  );
}
