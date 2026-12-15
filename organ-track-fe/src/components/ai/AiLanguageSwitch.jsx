import { Info, Loader2, RotateCcw, WifiOff } from "lucide-react";
import { tr } from "../questions/questionsText";
import { AI_LANGUAGES, aText } from "./aiText";

/**
 * English | မြန်မာ switch for AI-written text, with the status of the Burmese
 * copy underneath. `lang` is the app language (for the labels), `value` the
 * language the advice is shown in.
 */
export default function AiLanguageSwitch({ lang, value, onChange, status, onRetry }) {
  return (
    <div className="rounded-2xl bg-[#F4F8F6] p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p id="ai-lang-label" className="font-semibold text-ink">
          {tr(aText.label, lang)}
        </p>
        <div role="group" aria-labelledby="ai-lang-label" className="flex rounded-full border border-line bg-white p-1">
          {AI_LANGUAGES.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={value === option.value}
              onClick={() => onChange(option.value)}
              className={`min-h-12 rounded-full px-4 font-semibold transition-colors duration-200 ${
                value === option.value ? "bg-brand-700 text-white" : "text-body hover:text-ink"
              } ${option.value === "mm" ? "leading-[1.7]" : ""}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite">
        {status === "loading" && (
          <p className="mt-3 flex items-start gap-2 leading-relaxed text-body">
            <Loader2 size={18} className="mt-1 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            {tr(value === "en" ? aText.translatingEn : aText.translating, lang)}
          </p>
        )}
        {status === "ready" && value === "mm" && (
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            {tr(aText.burmeseNote, lang)}
          </p>
        )}
      </div>
      {status === "error" && (
        <div role="alert" className="mt-3 flex flex-col gap-3 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C] sm:flex-row sm:items-center">
          <p className="flex flex-1 items-start gap-2 leading-relaxed">
            <WifiOff size={18} className="mt-1 shrink-0" aria-hidden="true" />
            {tr(value === "en" ? aText.failedEn : aText.failed, lang)}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#F5C2C2] bg-white px-4 font-semibold text-[#B91C1C] transition-colors hover:bg-[#FDECEC]"
          >
            <RotateCcw size={18} aria-hidden="true" />
            {tr(aText.retry, lang)}
          </button>
        </div>
      )}
    </div>
  );
}
