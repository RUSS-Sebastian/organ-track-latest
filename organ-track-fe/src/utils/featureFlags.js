/**
 * Parse a boolean feature flag from Vite env strings with a safe default.
 */
export function isFlagEnabled(rawValue, fallback = false) {
  if (rawValue === undefined || rawValue === null) return fallback;
  const normalized = String(rawValue).trim().toLowerCase();
  if (normalized === "") return fallback;
  if (normalized === "true" || normalized === "1") return true;
  if (normalized === "false" || normalized === "0") return false;
  return fallback;
}

export const EMERGENCY_HELP_ENABLED = isFlagEnabled(
  typeof import.meta !== "undefined" ? import.meta.env?.VITE_ENABLE_EMERGENCY_HELP : undefined,
  false,
);
