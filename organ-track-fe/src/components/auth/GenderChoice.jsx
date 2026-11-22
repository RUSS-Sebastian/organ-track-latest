import { Mars, Venus } from "lucide-react";
import { FieldError } from "./FormControls";
import { registerText as t } from "./authText";

/**
 * Gender: two large choices instead of a dropdown. Used by Register and the
 * Google "Finish sign-up" page. `error` is already-translated text.
 */
export default function GenderChoice({ lang, value, onChange, error }) {
  return (
    <fieldset aria-describedby={`gender-hint${error ? " gender-error" : ""}`}>
      <legend className="text-[0.95rem] font-semibold text-ink">{t.gender[lang]}</legend>
      <p id="gender-hint" className="mt-1 text-sm text-muted">
        {t.genderHint[lang]}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[
          { value: "male", label: t.male[lang], icon: Mars, tint: "text-sky-brand" },
          { value: "female", label: t.female[lang], icon: Venus, tint: "text-[#b4235a]" },
        ].map((option) => {
          const Icon = option.icon;
          return (
            <label
              key={option.value}
              className={`flex min-h-[56px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border bg-white px-4 text-[1.0625rem] font-semibold text-ink transition-colors hover:border-brand-300 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 ${
                error ? "border-[#E5484D]" : "border-line"
              }`}
            >
              <input
                type="radio"
                name="gender"
                value={option.value}
                checked={value === option.value}
                onChange={onChange}
                className="sr-only"
              />
              <Icon size={22} className={option.tint} aria-hidden="true" />
              {option.label}
            </label>
          );
        })}
      </div>
      <FieldError id="gender-error">{error}</FieldError>
    </fieldset>
  );
}
