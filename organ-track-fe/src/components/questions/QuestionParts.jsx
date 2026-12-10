import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { formatNumber } from "../landing/content";
import { qText, tr } from "./questionsText";

const num = (n, lang) => formatNumber(n, lang);

/** Progress line: "Question 12 of 62", answered count and a bar. */
export function ProgressHeader({ lang, index, total, answeredCount }) {
  const percent = total ? Math.round((answeredCount / total) * 100) : 0;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-lg font-bold text-ink">
          {tr(qText.questionOf, lang, { n: num(index + 1, lang), total: num(total, lang) })}
        </p>
        <p className="text-sm font-medium text-muted">
          {tr(qText.answered, lang, { n: num(answeredCount, lang), total: num(total, lang) })}
        </p>
      </div>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        aria-label={tr(qText.answered, lang, { n: answeredCount, total })}
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-[width] duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Answers as large tappable cards backed by real radio buttons (or
 * checkboxes for "multiple" questions), so keyboards and screen readers work.
 */
export function OptionList({ question, value, lang, onSelect }) {
  const multiple = question.question_type === "multiple";
  const isSelected = (id) => (multiple ? Array.isArray(value) && value.includes(id) : value === id);

  return (
    <div className="mt-5 space-y-3">
      {question.options.map((opt) => {
        const selected = isSelected(opt.id);
        return (
          <label
            key={opt.id}
            className={`group flex min-h-[60px] cursor-pointer items-center gap-4 rounded-2xl border-2 bg-white px-4 py-3 text-[1.0625rem] transition-[border-color,background-color,box-shadow] duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 sm:px-5 ${
              selected
                ? "border-brand-600 bg-brand-50 font-semibold text-brand-900 shadow-[0_8px_20px_-14px_rgba(11,122,62,0.6)]"
                : "border-line text-ink hover:border-brand-300 hover:bg-brand-50/40"
            }`}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={`question-${question.id}`}
              value={opt.id}
              checked={selected}
              onChange={() => onSelect(question, opt.id)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={`grid h-7 w-7 shrink-0 place-items-center border-2 transition-colors duration-200 ${
                multiple ? "rounded-lg" : "rounded-full"
              } ${selected ? "border-brand-600 bg-brand-600 text-white" : "border-[#b9c9c0] bg-white text-transparent"}`}
            >
              <Check size={16} strokeWidth={3} />
            </span>
            <span className="leading-snug">{lang === "mm" ? opt.option_text_mm : opt.option_text_en}</span>
          </label>
        );
      })}
    </div>
  );
}

/** Optional "Not sure" button rendered below symptom checker options. */
export function NotSureButton({ selected, lang, onClick }) {
  return (
    <div className="mt-3">
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[1.0625rem] font-semibold transition-[border-color,background-color,box-shadow] duration-200 sm:px-5 ${
          selected
            ? "border-brand-600 bg-brand-50 text-brand-900 shadow-[0_8px_20px_-14px_rgba(11,122,62,0.6)]"
            : "border-dashed border-line bg-white text-body hover:border-brand-300 hover:bg-brand-50/40 hover:text-ink"
        }`}
      >
        <span
          aria-hidden="true"
          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200 ${
            selected ? "border-brand-600 bg-brand-600 text-white" : "border-[#b9c9c0] bg-white text-transparent"
          }`}
        >
          <Check size={14} strokeWidth={3} />
        </span>
        <span className="leading-snug">{tr(qText.notSure, lang)}</span>
      </button>
    </div>
  );
}

/** Numbered grid to jump to any question: answered, current, not answered. */
export function QuestionMap({ lang, questions, currentIndex, isAnswered, onJump, compact = false }) {
  // `compact` (laptop side panel): 6 smaller columns so even 62 questions fit without scrolling.
  return (
    <div>
      <ul className={`grid gap-2 ${compact ? "grid-cols-6" : "grid-cols-6 sm:grid-cols-8"}`}>
        {questions.map((q, i) => {
          const current = i === currentIndex;
          const answered = isAnswered(q);
          return (
            <li key={q.id}>
              <button
                type="button"
                onClick={() => onJump(i)}
                aria-label={tr(qText.goToQuestion, lang, { n: i + 1 })}
                aria-current={current ? "step" : undefined}
                className={`grid w-full place-items-center rounded-xl text-sm font-bold ${compact ? "h-9" : "h-11"} transition-[background-color,border-color,color] duration-200 ${
                  current
                    ? "border-2 border-brand-700 bg-white text-brand-800"
                    : answered
                      ? "bg-brand-600 text-white hover:bg-brand-700"
                      : "bg-[#EEF2F0] text-muted hover:bg-brand-100 hover:text-ink"
                }`}
              >
                {num(i + 1, lang)}
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-body">
        <li className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded bg-brand-600" aria-hidden="true" />
          {tr(qText.legendAnswered, lang)}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded border-2 border-brand-700 bg-white" aria-hidden="true" />
          {tr(qText.legendCurrent, lang)}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded bg-[#EEF2F0]" aria-hidden="true" />
          {tr(qText.legendOpen, lang)}
        </li>
      </ul>
    </div>
  );
}

/**
 * Modal dialog rendered into <body>, so page transforms never shift it.
 * Focus moves to the first button with `data-autofocus` when it opens.
 */
export function Dialog({ labelledBy, describedBy, onClose, children, "data-testid": testId }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const target = panelRef.current?.querySelector("[data-autofocus]") ?? panelRef.current;
    target?.focus();
  }, []);

  // Optional: Escape and a click on the backdrop close the dialog.
  useEffect(() => {
    if (!onClose) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="app-dialog fixed inset-0 z-50 grid place-items-center bg-[#0f2d22]/45 p-4 backdrop-blur-sm motion-safe:animate-[splash-in_0.2s_ease-out_both]"
      onMouseDown={onClose ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        data-testid={testId}
        tabIndex={-1}
        className="w-full max-w-md rounded-3xl bg-white p-6 font-display shadow-[0_30px_80px_-30px_rgba(15,45,34,0.6)] outline-none sm:p-8"
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Large centred message (submitted, already done today). */
export function StatusCard({ icon, tone = "success", title, text, children }) {
  const Icon = icon;
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white px-5 py-8 text-center shadow-[0_24px_60px_-40px_rgba(15,45,34,0.45)] sm:p-10">
      <span
        className={`mx-auto grid h-20 w-20 place-items-center rounded-full ${
          tone === "success" ? "bg-brand-100 text-brand-700" : "bg-[#e8f1fa] text-sky-brand"
        }`}
      >
        <Icon size={40} aria-hidden="true" />
      </span>
      <h2 className="mt-6 text-2xl font-extrabold text-ink [[data-lang=mm]_&]:text-[1.35rem] [[data-lang=mm]_&]:leading-[1.7]">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-body [[data-lang=mm]_&]:leading-[1.85]">{text}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

/** Placeholder shapes while questions load, so the page does not jump. */
export function QuestionSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
      <div className="h-5 w-40 rounded-full bg-line" />
      <div className="mt-3 h-2.5 w-full rounded-full bg-line" />
      <div className="mt-6 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <div className="h-4 w-28 rounded-full bg-line" />
        <div className="mt-4 h-7 w-4/5 rounded-full bg-line" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[60px] rounded-2xl bg-[#EEF2F0]" />
          ))}
        </div>
      </div>
    </div>
  );
}
