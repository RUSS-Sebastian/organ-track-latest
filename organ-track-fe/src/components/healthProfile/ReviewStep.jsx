import { AlertTriangle, PencilLine, Stethoscope } from "lucide-react";
import { tr } from "../questions/questionsText";
import { formatReportDate } from "../symptoms/symptomText";
import { COMMON, CONDITION_GROUP_LABELS, CONDITION_GROUPS, MESSAGES, STEPS } from "./profileSchema";
import { bpWarning, cholesterolWarning, cleanSection, cmToInch, isSectionVisible, sugarWarning } from "./profileLogic";
import { pText } from "./profileText";

const NOT_SURE = "__not_sure__";
const NOT_ANSWERED = "__not_answered__";

const choiceLabel = (choices, value, lang) => {
  const found = choices?.find((c) => c.value === value);
  return found ? tr(found.label, lang) : value;
};

/** Stored-unit suffix for a number field. */
const unitOf = (field, lang) => {
  if (field.unit) return tr(field.unit, lang);
  if (field.store === "mg_dl") return "mg/dL";
  if (field.store === "cm") return "cm";
  if (field.store === "kg") return "kg";
  return "";
};

const withUnit = (n, unit) => (unit ? `${n} ${unit}` : String(n));

/** Lines describing one answered item; [NOT_SURE] or [NOT_ANSWERED] for the two special states. */
function describe(item, value, lang) {
  if (value === undefined) return [NOT_ANSWERED];

  switch (item.kind) {
    case "number": {
      const text = withUnit(value, unitOf(item, lang));
      return [item.key === "waist_cm" ? `${text} (${cmToInch(value)} ${tr(pText.inches, lang)})` : text];
    }
    case "yesno":
    case "choice":
      return value === "not_sure" ? [NOT_SURE] : [choiceLabel(item.choices, value, lang)];
    case "none":
      return [tr(COMMON.yes, lang)];
    case "removed":
      return Object.entries(value).map(([key, answer]) => {
        const option = item.options.find((o) => o.key === key);
        return `${option ? tr(option.label, lang) : key}: ${choiceLabel(item.choices, answer, lang)}`;
      });
    case "reading": {
      const lines = item.fields
        .filter((f) => f.kind === "number" && value[f.key] !== undefined)
        .map((f) => `${tr(f.label, lang)}: ${withUnit(value[f.key], unitOf(f, lang))}`);
      if (value.date) lines.push(tr(pText.measured, lang, { date: formatReportDate(value.date, lang) }));
      return lines;
    }
    case "habit": {
      if (value.status === "not_sure") return [NOT_SURE];
      const parts = [choiceLabel(item.choices, value.status, lang)];
      if (value.quit_year) parts.push(tr(pText.stopped, lang, { year: value.quit_year }));
      const amount = item.fields.find((f) => f.key !== "quit_year");
      if (value[amount.key] !== undefined) parts.push(`${tr(amount.label, lang)}: ${value[amount.key]}`);
      return [parts.join(" · ")];
    }
    default: {
      // condition, tick, allergy, yesno_detail
      if (value.status === "not_sure") return [NOT_SURE];
      const parts = [choiceLabel(item.choices, value.status, lang)];
      if (value.treated) parts.push(tr(pText.treated, lang, { answer: choiceLabel(item.choices, value.treated, lang) }));
      for (const extra of item.extras ?? []) {
        const v = value[extra.key];
        if (v === undefined) continue;
        parts.push(extra.kind === "text" ? `“${v}”` : choiceLabel(extra.choices, v, lang));
      }
      return [parts.join(" · ")];
    }
  }
}

function Answer({ lines, lang, inline = false }) {
  if (lines[0] === NOT_ANSWERED) return <span className="italic text-muted">{tr(pText.notAnswered, lang)}</span>;
  if (lines[0] === NOT_SURE) {
    return (
      <span className="inline-flex rounded-full bg-[#FFF4CC] px-2.5 py-0.5 font-semibold text-[#7A5200]">
        {tr(COMMON.notSure, lang)}
      </span>
    );
  }
  return lines.map((line, i) => (
    <span key={i} className={`${inline ? "inline" : "block"} break-words text-ink`}>
      {line}
    </span>
  ));
}

function Row({ label, children }) {
  return (
    <div className="border-t border-line py-3 first:border-t-0 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-5">
      <dt className="font-semibold text-body">{label}</dt>
      <dd className="mt-1 leading-relaxed sm:mt-0">{children}</dd>
    </div>
  );
}

function ReadingWarning({ itemKey, value, pregnant, lang }) {
  const level =
    itemKey === "bp"
      ? bpWarning(value.systolic, value.diastolic, pregnant)
      : itemKey === "sugar"
        ? sugarWarning(value.fasting_mg_dl, value.hba1c)
        : cholesterolWarning(value.total_mg_dl);
  if (!level) return null;
  const Icon = level === "today" ? AlertTriangle : Stethoscope;
  return (
    <span
      className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold ${
        level === "today" ? "bg-[#FDF0F0] text-[#9B1C1C]" : "bg-[#FFF8E6] text-[#7A5200]"
      }`}
    >
      <Icon size={16} aria-hidden="true" />
      {tr(level === "today" ? MESSAGES.warnToday : MESSAGES.warnSoon, lang)}
    </span>
  );
}

/** Rows for one step: every question for short steps, answered items (or "Not answered") for the long lists. */
function stepRows(step, data, { lang, gender, pregnant, dueDate, birthYear }) {
  const age = birthYear ? new Date().getFullYear() - birthYear : null;
  const items = step.items.filter((i) => !i.gender || i.gender === gender);
  const row = (key, label, lines, extra) => (
    <Row key={key} label={label}>
      <Answer lines={lines} lang={lang} />
      {extra}
    </Row>
  );

  if (step.key === "conditions") {
    return CONDITION_GROUPS.map((group) => {
      const answered = items.filter((i) => i.group === group && data[i.key] !== undefined);
      const label = tr(CONDITION_GROUP_LABELS[group], lang);
      if (answered.length) {
        return (
          <Row key={group} label={label}>
            {answered.map((i) => (
              <span key={i.key} className="block">
                <span className="font-semibold text-ink">{tr(i.label, lang)}: </span>
                <Answer lines={describe(i, data[i.key], lang)} lang={lang} inline />
              </span>
            ))}
          </Row>
        );
      }
      const none = data.none_groups?.includes(group);
      return row(group, label, none ? [tr(COMMON.none, lang)] : [NOT_ANSWERED]);
    });
  }

  if (step.key === "medicines" || step.key === "allergies") {
    const answered = items.filter((i) => i.kind !== "none" && data[i.key] !== undefined);
    const none = items.find((i) => i.kind === "none");
    if (answered.length) return answered.map((i) => row(i.key, tr(i.label, lang), describe(i, data[i.key], lang)));
    return [row("none", tr(step.title, lang), data.none ? [tr(none.label, lang)] : [NOT_ANSWERED])];
  }

  return items
    .filter((i) => !i.showIf?.key || data[i.showIf.key] === i.showIf.equals)
    .filter((i) => !(i.hideUnderAge && age !== null && age < i.hideUnderAge))
    .filter((i) => i.kind !== "derived" || (dueDate && data.pregnant === "yes"))
    .map((i) => {
      if (i.kind === "derived") return row(i.key, tr(i.label, lang), [formatReportDate(dueDate, lang)]);
      const value = data[i.key];
      const extra = i.kind === "reading" && value ? <ReadingWarning itemKey={i.key} value={value} pregnant={pregnant} lang={lang} /> : null;
      return row(i.key, tr(i.label, lang), describe(i, value, lang), extra);
    });
}

/**
 * Everything entered, grouped by step, each with "Edit". `sections` holds the
 * current answers per step (unsaved edits included); `onEdit(index)` opens a step.
 */
export default function ReviewStep({ sections, sectionDates, lang, gender, birthYear, pregnant, dueDate, onEdit }) {
  return (
    <div className="space-y-5">
      {STEPS.map((step, index) => {
        if (!isSectionVisible(step.key, gender)) return null;
        const data = cleanSection(step.key, sections[step.key], { birthYear });
        const title = tr(step.titleByGender?.[gender] ?? step.title, lang);
        const date = sectionDates?.[step.key];
        return (
          <section key={step.key} aria-labelledby={`hp-review-${step.key}`} className="rounded-3xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={`hp-review-${step.key}`} className="text-lg font-bold leading-snug text-ink [[data-lang=mm]_&]:leading-[1.7]">
                  {title}
                </h2>
                <p className="mt-0.5 text-sm text-muted">
                  {date ? tr(pText.updated, lang, { date: formatReportDate(date, lang) }) : tr(pText.notSavedYet, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onEdit(index)}
                aria-label={tr(pText.editStep, lang, { step: title })}
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-line bg-white px-5 font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50"
              >
                <PencilLine size={18} aria-hidden="true" />
                {tr(pText.edit, lang)}
              </button>
            </div>
            <dl className="mt-4">{stepRows(step, data, { lang, gender, pregnant, dueDate, birthYear })}</dl>
          </section>
        );
      })}
    </div>
  );
}
