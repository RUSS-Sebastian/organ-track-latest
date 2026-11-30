import { Circle, CircleCheck } from "lucide-react";
import { PASSWORD_RULES, registerText as t } from "./authText";

/** Live checklist: each password rule turns green as it is met. */
export default function PasswordChecklist({ password, lang, id = "password-rules" }) {
  const ruleResults = PASSWORD_RULES.map(([key, test]) => [key, test(password)]);

  return (
    <div id={id} className="mt-3 rounded-2xl border border-line bg-brand-50/60 p-4">
      <p className="text-sm font-semibold text-ink">{t.rulesTitle[lang]}</p>
      <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {ruleResults.map(([key, ok]) => (
          <li key={key} className={`flex items-center gap-2 text-sm ${ok ? "font-semibold text-brand-800" : "text-body"}`}>
            {ok ? (
              <CircleCheck size={18} className="shrink-0 text-brand-600" aria-hidden="true" />
            ) : (
              <Circle size={18} className="shrink-0 text-muted/60" aria-hidden="true" />
            )}
            <span>
              {t.rules[key][lang]}
              <span className="sr-only"> ({ok ? t.ruleMet[lang] : t.ruleNotMet[lang]})</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
