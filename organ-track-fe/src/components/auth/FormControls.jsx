import { useState } from "react";
import { CircleAlert, CircleCheck, Eye, EyeOff } from "lucide-react";

const inputBase =
  "h-[52px] w-full rounded-xl border bg-white pl-11 text-[1.0625rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/60 focus:ring-4";

function inputState(error) {
  return error
    ? "border-[#E5484D] focus:border-[#E5484D] focus:ring-[#FDE8E8]"
    : "border-line hover:border-brand-300 focus:border-brand-600 focus:ring-brand-100";
}

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-[0.95rem] font-medium text-[#B91C1C]">
      <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Label above a text input with a leading icon and an error below. */
export function TextField({ id, label, icon, error, hint, ...inputProps }) {
  const Icon = icon;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-[0.95rem] font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
      <div className="relative mt-2">
        <Icon size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id={id}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`${inputBase} pr-4 ${inputState(error)}`}
          {...inputProps}
        />
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Password input with a show/hide button. `describedBy` links extra help text. */
export function PasswordField({ id, label, icon, error, showLabel, hideLabel, describedBy, ...inputProps }) {
  const Icon = icon;
  const [visible, setVisible] = useState(false);
  const ids = [describedBy, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="block text-[0.95rem] font-semibold text-ink">
        {label}
      </label>
      <div className="relative mt-2">
        <Icon size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={ids}
          className={`${inputBase} pr-14 ${inputState(error)}`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-brand-50 hover:text-ink"
        >
          {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

/** Page-level message: red for errors, green for success. */
export function FormAlert({ tone = "error", children, ref, tabIndex }) {
  if (!children) return null;
  const error = tone === "error";
  const Icon = error ? CircleAlert : CircleCheck;
  return (
    <div
      ref={ref}
      tabIndex={tabIndex}
      role={error ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-2xl border p-4 font-medium leading-relaxed outline-none focus:ring-2 ${
        error
          ? "border-[#F5C2C2] bg-[#FDF0F0] text-[#9B1C1C] focus:ring-[#B91C1C]/35"
          : "border-brand-200 bg-brand-50 text-brand-900 focus:ring-brand-600/35"
      }`}
    >
      <Icon size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
