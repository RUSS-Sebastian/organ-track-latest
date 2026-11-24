import { Loader2, ShieldCheck } from "lucide-react";
import { useUser } from "../../context/UserContext";
import { tr } from "../questions/questionsText";
import { pText } from "./profileText";

/**
 * "Use my health profile for advice" on/off switch. It only shows the given
 * position and reports a flip through onChange(next); the caller saves it.
 * Used on step 1, on the review page and in Settings.
 */
export default function ConsentSwitch({ consent, onChange, busy = false, error = false, id = "consent" }) {
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const on = Boolean(consent);

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-3xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <ShieldCheck size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-lg font-bold leading-snug text-ink [[data-lang=mm]_&]:leading-[1.7]">
            {tr(pText.consentTitle, lang)}
          </h2>
          <p id={`${id}-text`} className="mt-1 leading-relaxed text-body">
            {tr(pText.consentText, lang)}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-text ${id}-note`}
        disabled={busy}
        onClick={() => onChange(!on)}
        className={`mt-5 flex min-h-14 w-full items-center justify-between gap-4 rounded-2xl border-2 px-4 py-2 text-left transition-colors disabled:opacity-70 ${
          on ? "border-brand-600 bg-brand-50" : "border-line bg-white hover:border-brand-300"
        }`}
      >
        <span className={`inline-flex items-center gap-2 text-lg font-bold ${on ? "text-brand-800" : "text-ink"}`}>
          {busy && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
          {tr(on ? pText.consentOn : pText.consentOff, lang)}
        </span>
        <span
          aria-hidden="true"
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-200 ${on ? "bg-brand-700" : "bg-[#B9C8C0]"}`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${
              on ? "translate-x-7" : "translate-x-1"
            }`}
          />
        </span>
      </button>

      <p id={`${id}-note`} className="mt-3 text-sm leading-relaxed text-muted">
        {tr(on ? pText.consentOnNote : pText.consentOffNote, lang)}
      </p>
      {error && (
        <p role="alert" className="mt-3 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
          {tr(pText.consentFailed, lang)}
        </p>
      )}
    </section>
  );
}
