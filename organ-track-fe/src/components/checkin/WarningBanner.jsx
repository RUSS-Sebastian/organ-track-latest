import { Link } from "react-router-dom";
import { Phone, TriangleAlert } from "lucide-react";
import { maskWarning, sortWarnings } from "./checkinLogic";
import { ciText, t } from "./checkinV3Text";
import { useMaskRevealMap } from "./usePrivacyMask";
import { eText, eTr } from "../emergency/emergencyText";
import { EMERGENCY_HELP_ENABLED } from "../../utils/featureFlags";

const URGENT = ["emergency_now", "urgent_today"];

/**
 * The warning levels the answers triggered. Shown above the AI report and never
 * hidden: with the privacy mask on, the level phrase stays visible and only the
 * wording of the sign waits behind a tap.
 */
export default function WarningBanner({ warnings, lang, maskOn, showEmergencyCta = true }) {
  const [revealed, reveal] = useMaskRevealMap(maskOn);
  const list = sortWarnings(warnings ?? []).map((w) => maskWarning(w, maskOn));
  if (list.length === 0) return null;

  const urgent = list.filter((w) => URGENT.includes(w.level));
  const hasEmergencyNow = urgent.some((w) => w.level === "emergency_now");
  const other = list.filter((w) => !URGENT.includes(w.level));

  const sign = (w) => {
    const key = `${w.code}-${w.option_no}`;
    if (!w.masked || revealed[key]) return <span>{lang === "mm" && w.sign_mm ? w.sign_mm : w.sign_en}</span>;
    return (
      <button type="button" className="min-h-11 rounded-full border border-red-300 bg-white px-4 font-semibold text-red-800" onClick={() => reveal(key)}>
        {lang === "mm" ? w.neutral_mm : w.neutral_en}
      </button>
    );
  };

  return (
    <div className="space-y-4 text-left">
      {urgent.length > 0 && (
        <section role="alert" aria-label={t(ciText.warnTitle, lang)} className="rounded-3xl border-2 border-red-300 bg-red-50 p-5 text-red-900">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <TriangleAlert size={26} aria-hidden="true" />
            {t(ciText.warnTitle, lang)}
          </h2>
          <ul className="mt-3 space-y-3">
            {urgent.map((w) => (
              <li key={`${w.code}-${w.option_no}`} className="space-y-1 text-lg leading-relaxed">
                <p className="font-bold">{lang === "mm" ? w.text_mm : w.text_en}</p>
                <p className="text-base">{sign(w)}</p>
              </li>
            ))}
          </ul>
          {EMERGENCY_HELP_ENABLED && showEmergencyCta && hasEmergencyNow && (
            <div className="mt-4 pt-3 border-t border-red-200 flex flex-wrap gap-2.5">
              <Link
                to="/emergency"
                data-testid="banner-emergency-link"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#DC2626] px-5 text-sm font-bold text-white transition-colors hover:bg-[#B91C1C]"
              >
                <Phone size={18} aria-hidden="true" />
                {eTr(eText.ctaButton, lang)}
              </Link>
            </div>
          )}
        </section>
      )}
      {other.length > 0 && (
        <section className="rounded-3xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
          <h2 className="text-lg font-bold">{t(ciText.warnOther, lang)}</h2>
          <ul className="mt-2 space-y-2">
            {other.map((w) => (
              <li key={`${w.code}-${w.option_no}`} className="leading-relaxed">
                <p className="font-semibold">{lang === "mm" ? w.text_mm : w.text_en}</p>
                <p className="text-base">{sign(w)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
