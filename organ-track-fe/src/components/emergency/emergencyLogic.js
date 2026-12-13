// Pure helpers for Emergency Help & Nearby Parahita lookup (zero DOM/React dependencies).

export const MAX_EMERGENCY_CONTACTS = 3;
const STALE_DAYS_THRESHOLD = 180; // ~6 months

/** Strict phone sanitization for tel: hrefs (ASCII + and digits only; blocks USSD/DTMF *,#,,,;). */
export function sanitizePhoneForTel(phone) {
  if (typeof phone !== "string") return null;
  const trimmed = phone.trim();
  if (!/^\+?[0-9][0-9\s-]{2,19}$/.test(trimmed)) return null;
  const compact = trimmed.replace(/[\s-]+/g, "");
  return compact.length >= 3 ? compact : null;
}

/** Validate a user-entered emergency contact before calling the API. */
export function validatePersonalContact({ label, phone }) {
  const cleanLabel = typeof label === "string" ? label.trim() : "";
  if (cleanLabel.length === 0) return "labelRequired";
  if (cleanLabel.length > 80) return "labelTooLong";
  if (!sanitizePhoneForTel(phone)) return "phoneInvalid";
  return null;
}

/** Client-side great-circle (straight-line) distance in km. Coordinates are never sent to the server. */
export function haversineKm(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every((n) => typeof n === "number" && Number.isFinite(n))) {
    return null;
  }
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Sort directory entries nearest-first around `{ lat, lng }`, keeping approximate distanceKm. */
export function sortEntriesByDistance(entries, coords) {
  const list = Array.isArray(entries) ? entries : [];
  if (!coords || typeof coords.lat !== "number" || typeof coords.lng !== "number") {
    return list.map((entry) => ({ ...entry, distanceKm: null }));
  }
  return list
    .map((entry) => {
      const d = haversineKm(coords.lat, coords.lng, entry.lat, entry.lng);
      return {
        ...entry,
        distanceKm: d === null ? null : Math.round(d * 10) / 10,
      };
    })
    .sort((a, b) => {
      if (a.distanceKm === null && b.distanceKm === null) return 0;
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });
}

/** Flag entries whose lastChecked date is more than 180 days (6 months) old. */
export function isStaleEntry(lastChecked, now = new Date()) {
  if (typeof lastChecked !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(lastChecked)) {
    return true;
  }
  const checkedMs = Date.parse(`${lastChecked}T00:00:00Z`);
  if (!Number.isFinite(checkedMs)) return true;
  const diffDays = (now.getTime() - checkedMs) / (1000 * 60 * 60 * 24);
  return diffDays > STALE_DAYS_THRESHOLD;
}

/** Safe external web search URL for unlisted townships. */
export function buildExternalSearchUrl(query) {
  const clean = typeof query === "string" ? query.trim() : "";
  const q = clean || "Myanmar ပရဟိတ လူနာတင်ယာဉ် အရေးပေါ် ဖုန်းနံပါတ်";
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
