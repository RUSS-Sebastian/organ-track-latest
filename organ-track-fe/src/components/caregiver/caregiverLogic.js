// Pure helpers for Caregiver / Family Helper Mode (no React, no network).

const MY_DIGITS = ["၀", "၁", "၂", "၃", "၄", "၅", "၆", "၇", "၈", "၉"];
const MY_MONTHS = [
  "ဇန်နဝါရီ",
  "ဖေဖော်ဝါရီ",
  "မတ်",
  "ဧပြီ",
  "မေ",
  "ဇွန်",
  "ဇူလိုင်",
  "ဩဂုတ်",
  "စက်တင်ဘာ",
  "အောက်တိုဘာ",
  "နိုဝင်ဘာ",
  "ဒီဇင်ဘာ",
];

/** Convert ASCII digits to Burmese digits when lang === "mm". */
export function formatCaregiverDigits(value, lang) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  return lang === "mm" ? text.replace(/[0-9]/g, (d) => MY_DIGITS[d]) : text;
}

/**
 * Build a full share URL cleanly without double slashes.
 * Accepts relative sharePath (e.g. "/caregiver/abc") or full URLs.
 */
export function buildShareUrl(sharePath, origin) {
  if (!sharePath || typeof sharePath !== "string") return "";
  const trimmedPath = sharePath.trim();
  if (!trimmedPath) return "";
  if (/^https?:\/\//i.test(trimmedPath)) return trimmedPath;

  const fallbackOrigin = typeof window !== "undefined" && window.location?.origin ? window.location.origin : "";
  const rawOrigin = typeof origin === "string" ? origin : fallbackOrigin;
  const cleanOrigin = rawOrigin.trim().replace(/\/+$/, "");
  const cleanPath = `/${trimmedPath.replace(/^\/+/, "")}`;

  return cleanOrigin ? `${cleanOrigin}${cleanPath}` : cleanPath;
}

/**
 * Format an ISO timestamp or YYYY-MM-DD date string in readable EN or MM format.
 * Returns "—" when missing or invalid.
 */
export function formatShareDate(isoOrDate, lang = "en") {
  if (!isoOrDate) return "—";

  let date;
  if (isoOrDate instanceof Date) {
    date = isoOrDate;
  } else if (typeof isoOrDate === "string") {
    const trimmed = isoOrDate.trim();
    if (!trimmed) return "—";
    const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (ymdMatch) {
      const y = Number(ymdMatch[1]);
      const m = Number(ymdMatch[2]);
      const d = Number(ymdMatch[3]);
      date = new Date(y, m - 1, d);
      if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
        return "—";
      }
    } else {
      date = new Date(trimmed);
    }
  } else {
    return "—";
  }

  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "—";

  if (lang === "mm") {
    const month = MY_MONTHS[date.getMonth()];
    const day = formatCaregiverDigits(date.getDate(), "mm");
    const year = formatCaregiverDigits(date.getFullYear(), "mm");
    return `${month} ${day}၊ ${year}`;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Filter shares down to active, non-revoked entries. */
export function splitActiveShares(shares) {
  if (!Array.isArray(shares)) return [];
  return shares.filter((share) => Boolean(share) && share.is_active === true && !share.revoked_at);
}

/** Pick localized small step title for the caregiver view. */
export function smallStepLocalizedTitle(smallStep, lang = "en") {
  if (!smallStep) return "";
  if (lang === "mm") {
    return smallStep.title_mm || smallStep.title_en || "";
  }
  return smallStep.title_en || smallStep.title_mm || "";
}

/**
 * Copy text safely using navigator.clipboard.writeText with a textarea + execCommand fallback.
 * Returns Promise<boolean>.
 */
export async function copyTextSafe(text) {
  if (text === null || text === undefined) return false;
  const value = String(text);
  if (!value) return false;

  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === "undefined" || !document.body || typeof document.execCommand !== "function") {
    return false;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  textarea.style.opacity = "0";

  document.body.appendChild(textarea);
  try {
    textarea.focus?.();
    textarea.select?.();
    textarea.setSelectionRange?.(0, value.length);
    return Boolean(document.execCommand("copy"));
  } catch {
    return false;
  } finally {
    if (typeof textarea.remove === "function") {
      textarea.remove();
    } else if (textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }
  }
}
