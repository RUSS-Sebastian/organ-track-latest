import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, FileHeart, ListChecks, Loader2, MousePointerClick, Pencil, Siren, Trash2 } from "lucide-react";
import { formatNumber } from "../landing/content";
import { btnPrimary, btnSecondary } from "../landing/styles";
import { StatusPill } from "../landing/ui";
import { Dialog } from "../questions/QuestionParts";
import { tr } from "../questions/questionsText";
import { RISK_STATUS, formatReportDate, sText } from "./symptomText";

const STEP_ICONS = [MousePointerClick, ListChecks, FileHeart];

/** Organ picture, or its icon for the gender organs. */
function OrganThumb({ visual, size = 48 }) {
  const Icon = visual?.icon;
  return (
    <span
      className="grid shrink-0 place-items-center rounded-2xl bg-[#F4F8F6]"
      style={{ width: size + 12, height: size + 12 }}
    >
      {visual?.image && (
        <img src={visual.image} alt="" width={size} height={size} className="object-contain" style={{ width: size, height: size }} />
      )}
      {Icon && <Icon size={Math.round(size * 0.55)} className="text-brand-700" aria-hidden="true" />}
      {!visual?.image && !Icon && <FileHeart size={Math.round(size * 0.55)} className="text-brand-700" aria-hidden="true" />}
    </span>
  );
}

/** The three steps of a symptom check. */
export function StepsCard({ lang }) {
  return (
    <section aria-labelledby="how-title" className="rounded-3xl border border-line bg-white p-6 sm:p-7">
      <h2 id="how-title" className="text-lg font-bold text-ink">
        {tr(sText.howTitle, lang)}
      </h2>
      <ol className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-1 lg:gap-5">
        {sText.steps.map((step, i) => {
          const Icon = STEP_ICONS[i];
          return (
            <li key={step.title.en} className="flex gap-4 sm:flex-col sm:gap-3 lg:flex-row lg:gap-4">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon size={24} aria-hidden="true" />
                <span className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">
                  {formatNumber(i + 1, lang)}
                </span>
              </span>
              <div>
                <h3 className="font-bold text-ink">{tr(step.title, lang)}</h3>
                <p className="mt-1 leading-relaxed text-body">{tr(step.text, lang)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Red-flag symptoms: go to a doctor, not the app. */
export function UrgentCard({ lang }) {
  return (
    <aside
      aria-labelledby="urgent-title"
      className="rounded-3xl border border-[#F5C2C2] bg-[#FFF5F5] p-5 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#E5484D] text-white">
          <Siren size={22} aria-hidden="true" />
        </span>
        <h2 id="urgent-title" className="text-lg font-bold leading-snug text-[#8F1D1D]">
          {tr(sText.urgentTitle, lang)}
        </h2>
      </div>
      <p className="mt-3 leading-relaxed text-[#5C2626]">{tr(sText.urgentText, lang)}</p>
    </aside>
  );
}

/** A questionnaire saved on this device, not yet submitted. */
export function DraftCard({ lang, draft, visual, onContinue, onDiscard }) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-brand-200 bg-brand-50/60 p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <OrganThumb visual={visual} size={44} />
        <div className="min-w-0">
          <p className="font-bold text-ink">{visual?.label}</p>
          <p className="mt-0.5 text-sm text-body">
            {tr(sText.draftMeta, lang, { count: formatNumber(draft.answered, lang), date: draft.savedLabel })}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onDiscard}
          aria-label={tr(sText.discardLabel, lang, { organ: visual?.label ?? "" })}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-white text-body transition-colors hover:border-[#F5C2C2] hover:bg-[#FFF5F5] hover:text-[#B91C1C]"
        >
          <Trash2 size={20} aria-hidden="true" />
        </button>
        <button type="button" onClick={onContinue} className={`${btnPrimary} flex-1 sm:flex-none`}>
          {tr(sText.continue, lang)}
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** One organ in the picker. */
export function OrganPickCard({ lang, visual, hasDraft, removed = false, onPick }) {
  const label = tr(sText.startFor, lang, { organ: visual.label });
  return (
    <button
      type="button"
      data-organ-pick
      onClick={onPick}
      aria-label={removed ? `${label}. ${tr(sText.removedNote, lang)}` : label}
      className="group flex h-full w-full flex-col items-center gap-2.5 rounded-3xl border border-line bg-white px-2 py-4 text-center transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_20px_40px_-28px_rgba(15,45,34,0.5)] sm:gap-3 sm:p-5"
    >
      <OrganThumb visual={visual} size={52} />
      <span className="text-[0.95rem] font-bold leading-snug text-ink sm:text-base">{visual.label}</span>
      {hasDraft && (
        <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800">
          {tr(sText.inProgress, lang)}
        </span>
      )}
      {removed && (
        <span className={`text-xs font-semibold text-muted sm:text-sm ${lang === "mm" ? "leading-[1.7]" : "leading-snug"}`}>
          {tr(sText.removedNote, lang)}
        </span>
      )}
    </button>
  );
}

/** One past symptom result: opens the report; rename and delete beside it. */
export function HistoryRow({ lang, item, visual, onRename, onDelete }) {
  const risk = sText.risk[item.risk_level] ? item.risk_level : "Unknown";
  const status = RISK_STATUS[risk];
  const name = item.report_name || `#${item.id}`;
  const organLabel = visual?.label ?? tr(sText.generalOrgan, lang);
  const iconBtn =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full text-body transition-colors hover:bg-[#F4F8F6] hover:text-ink";

  return (
    <div className="flex items-center gap-1 rounded-3xl border border-line bg-white p-2 pr-2 transition-colors hover:border-brand-200 sm:gap-2">
      <Link
        to={`/trackResult/${item.id}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl p-2 sm:gap-4"
      >
        <OrganThumb visual={visual} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-ink">{name}</span>
          <span className="mt-0.5 block text-sm text-body">
            {organLabel} · {formatReportDate(item.answered_date, lang)}
          </span>
          <span className="mt-1.5 block sm:hidden">
            <RiskPill lang={lang} risk={risk} status={status} />
          </span>
        </span>
        <span className="hidden sm:block">
          <RiskPill lang={lang} risk={risk} status={status} />
        </span>
        <ChevronRight size={20} className="hidden shrink-0 text-muted sm:block" aria-hidden="true" />
      </Link>
      <div className="flex shrink-0 flex-col sm:flex-row">
        <button type="button" onClick={onRename} aria-label={tr(sText.renameLabel, lang, { name })} className={iconBtn}>
          <Pencil size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={tr(sText.deleteLabel, lang, { name })}
          className={`${iconBtn} hover:bg-[#FFF5F5] hover:text-[#B91C1C]`}
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function RiskPill({ lang, risk, status }) {
  if (!status) {
    return (
      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#EEF2F0] px-2.5 py-0.5 text-xs font-semibold text-body">
        {tr(sText.risk[risk], lang)}
      </span>
    );
  }
  return <StatusPill status={status}>{tr(sText.risk[risk], lang)}</StatusPill>;
}

export function HistorySkeleton() {
  return (
    <div aria-hidden="true" className="space-y-3 animate-pulse motion-reduce:animate-none">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-4 rounded-3xl border border-line bg-white p-4">
          <div className="h-[52px] w-[52px] rounded-2xl bg-[#EEF2F0]" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-40 rounded-full bg-[#EEF2F0]" />
            <div className="h-4 w-56 max-w-full rounded-full bg-[#EEF2F0]" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Yes / no question before something is removed. */
export function ConfirmDialog({ lang, title, text, confirmLabel, cancelLabel, busy, error, onConfirm, onCancel }) {
  return (
    <Dialog labelledBy="confirm-title" describedBy="confirm-text" onClose={busy ? undefined : onCancel}>
      <h2 id="confirm-title" className="text-xl font-extrabold text-ink">
        {title}
      </h2>
      <p id="confirm-text" className="mt-3 text-lg leading-relaxed text-body">
        {text}
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
          {tr(sText.actionFailed, lang)}
        </p>
      )}
      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" onClick={onCancel} disabled={busy} className={`${btnSecondary} sm:flex-1`} data-autofocus>
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C62828] px-6 text-[1.0625rem] font-semibold text-white transition-colors duration-200 hover:bg-[#A61F1F] disabled:opacity-70 sm:flex-1"
        >
          {busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Trash2 size={20} aria-hidden="true" />}
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}

/** Rename a past result (max 255 characters, same as the API). */
export function RenameDialog({ lang, initial, busy, error, onSave, onCancel }) {
  const [value, setValue] = useState(initial);
  const [empty, setEmpty] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const name = value.trim();
    if (!name) {
      setEmpty(true);
      return;
    }
    onSave(name);
  };

  return (
    <Dialog labelledBy="rename-title" onClose={busy ? undefined : onCancel}>
      <form onSubmit={submit} noValidate>
        <h2 id="rename-title" className="text-xl font-extrabold text-ink">
          {tr(sText.renameTitle, lang)}
        </h2>
        <label htmlFor="rename-input" className="mt-5 block font-semibold text-ink">
          {tr(sText.renameField, lang)}
        </label>
        <input
          id="rename-input"
          data-autofocus
          type="text"
          value={value}
          maxLength={255}
          onChange={(e) => {
            setValue(e.target.value);
            if (empty) setEmpty(false);
          }}
          aria-invalid={empty}
          aria-describedby="rename-hint"
          className={`mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-lg text-ink outline-none transition-[border-color,box-shadow] focus:border-brand-600 focus:ring-4 focus:ring-brand-100 ${
            empty ? "border-[#E5484D]" : "border-line"
          }`}
        />
        <p id="rename-hint" className={`mt-2 text-sm ${empty ? "font-semibold text-[#B91C1C]" : "text-muted"}`}>
          {empty ? tr(sText.nameRequired, lang) : tr(sText.renameHint, lang)}
        </p>
        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
            {tr(sText.actionFailed, lang)}
          </p>
        )}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
          <button type="button" onClick={onCancel} disabled={busy} className={`${btnSecondary} sm:flex-1`}>
            {tr(sText.cancel, lang)}
          </button>
          <button type="submit" disabled={busy} className={`${btnPrimary} sm:flex-1 disabled:opacity-70`}>
            {busy && <Loader2 size={20} className="animate-spin" aria-hidden="true" />}
            {tr(sText.save, lang)}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
