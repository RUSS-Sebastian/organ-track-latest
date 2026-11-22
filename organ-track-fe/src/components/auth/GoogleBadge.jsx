import GoogleIcon from "./GoogleIcon";

/** Small pill shown when the account is connected with Google. */
export default function GoogleBadge({ label, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-2xl border border-line bg-white px-3 py-1 text-sm font-semibold leading-snug text-ink ${className}`}
    >
      <GoogleIcon size={16} />
      {label}
    </span>
  );
}
