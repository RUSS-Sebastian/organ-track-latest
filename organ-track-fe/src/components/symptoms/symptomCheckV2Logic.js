// Pure helper functions for Symptom Check v2 (tested with node --test).

export const MAX_PRIMARY_AREAS = 2;
export const MAX_SELECTED_TOPICS = 2;

export const URGENCY_META = {
  emergency_now: {
    tone: "red",
    status: "attention",
    bars: 3,
    bannerBg: "border-[#DC2626] bg-[#FEF2F2] text-[#7F1D1D]",
    badgeBg: "border-[#FCA5A5] bg-[#FEE2E2] text-[#991B1B]",
    iconBg: "bg-[#DC2626] text-white",
    isSerious: true,
    hideComfortTips: true,
  },
  urgent_today: {
    tone: "red",
    status: "attention",
    bars: 3,
    bannerBg: "border-[#F5C2C2] bg-[#FFF5F5] text-[#8F1D1D]",
    badgeBg: "border-[#F5C2C2] bg-[#FFE4E6] text-[#9F1239]",
    iconBg: "bg-[#E5484D] text-white",
    isSerious: true,
    hideComfortTips: false,
  },
  within_2_days: {
    tone: "amber",
    status: "moderate",
    bars: 2,
    bannerBg: "border-[#F2D57E] bg-[#FFFBEB] text-[#78350F]",
    badgeBg: "border-[#F2D57E] bg-[#FEF3C7] text-[#92400E]",
    iconBg: "bg-[#D97706] text-white",
    isSerious: false,
    hideComfortTips: false,
  },
  within_2_weeks: {
    tone: "amber",
    status: "moderate",
    bars: 2,
    bannerBg: "border-[#F2D57E] bg-[#FFFBEB] text-[#78350F]",
    badgeBg: "border-[#F2D57E] bg-[#FEF3C7] text-[#92400E]",
    iconBg: "bg-[#D97706] text-white",
    isSerious: false,
    hideComfortTips: false,
  },
  see_soon: {
    tone: "amber",
    status: "moderate",
    bars: 1,
    bannerBg: "border-[#E5D388] bg-[#FEFDF5] text-[#713F12]",
    badgeBg: "border-[#E5D388] bg-[#FEF9C3] text-[#854D0E]",
    iconBg: "bg-[#CA8A04] text-white",
    isSerious: false,
    hideComfortTips: false,
  },
  watch: {
    tone: "green",
    status: "good",
    bars: 1,
    bannerBg: "border-brand-300 bg-brand-50/70 text-brand-900",
    badgeBg: "border-brand-200 bg-brand-100 text-brand-900",
    iconBg: "bg-brand-700 text-white",
    isSerious: false,
    hideComfortTips: false,
  },
};

export function urgencyMeta(level) {
  return URGENCY_META[level] ?? URGENCY_META.watch;
}

/** Toggle a body area respecting the 1–2 area cap. */
export function toggleAreaSelection(current, areaId, max = MAX_PRIMARY_AREAS) {
  const list = Array.isArray(current) ? current : [];
  if (list.includes(areaId)) {
    return list.filter((id) => id !== areaId);
  }
  if (list.length >= max) {
    return list;
  }
  return [...list, areaId];
}

/** Toggle a symptom topic respecting the 2-topic cap so Step 2 stays clear and complete. */
export function toggleTopicSelection(current, topicId, max = MAX_SELECTED_TOPICS) {
  return toggleAreaSelection(current, topicId, max);
}

/** Topics belonging to the selected areas, preserving catalog order. */
export function topicsForAreas(catalog, selectedAreas) {
  const areas = new Set(Array.isArray(selectedAreas) ? selectedAreas : []);
  return (catalog?.topics ?? []).filter((topic) => areas.has(topic.area));
}

/** Merge & deduplicate checklist items across selected topics (capped cleanly). */
export function collectTopicChecks(topics, kind = "emergency_checks") {
  const seen = new Set();
  const out = [];
  for (const topic of topics ?? []) {
    for (const item of topic?.[kind] ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push({
        ...item,
        topic_id: topic.id,
        sensitive: Boolean(item.sensitive || topic.sensitive),
      });
    }
  }
  return out;
}

/** Quick area emergencies across selected areas (or all areas when none picked yet). */
export function collectQuickEmergencies(catalog, selectedAreas) {
  const areas = Array.isArray(selectedAreas) && selectedAreas.length > 0
    ? (catalog?.areas ?? []).filter((a) => selectedAreas.includes(a.id))
    : catalog?.areas ?? [];
  const seen = new Set();
  const out = [];
  for (const area of areas) {
    for (const item of area?.quick_emergencies ?? []) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}

/** Prune Step 2 emergency and urgent selections when chosen body areas or topics change. */
export function pruneStep2Selections(catalog, nextAreas, nextTopicIds, emergencyIds, urgentIds) {
  const pickedTopics = new Set(Array.isArray(nextTopicIds) ? nextTopicIds : []);
  const nextTopics = (catalog?.topics ?? []).filter((t) => pickedTopics.has(t.id));
  const areasList = Array.isArray(nextAreas) ? nextAreas : [];

  const quickAllowed =
    areasList.length > 0
      ? collectQuickEmergencies(catalog, areasList)
      : collectQuickEmergencies(catalog, []).slice(0, 6);
  const allowedEmergency = new Set([
    ...quickAllowed.map((item) => item.id),
    ...collectTopicChecks(nextTopics, "emergency_checks").map((item) => item.id),
  ]);
  const allowedUrgent = new Set(
    collectTopicChecks(nextTopics, "urgent_checks").map((item) => item.id),
  );

  return {
    emergencyIds: (Array.isArray(emergencyIds) ? emergencyIds : []).filter((id) => allowedEmergency.has(id)),
    urgentIds: (Array.isArray(urgentIds) ? urgentIds : []).filter((id) => allowedUrgent.has(id)),
  };
}

/** Whether any selected emergency sign immediately short-circuits Step 2. */
export function hasEmergencyShortCircuit(selectedEmergencyIds) {
  return Array.isArray(selectedEmergencyIds) && selectedEmergencyIds.length > 0;
}

/** Whether a check or item should stay masked until tapped. */
export function shouldMaskSensitive(sensitive, maskOn, revealedMap, key) {
  if (!maskOn || !sensitive) return false;
  return !revealedMap?.[key];
}

/** Get the device's local YYYY-MM-DD date string. */
export function localYmd(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Normalize user language preference -> "mm" | "en". */
export function normalizeUiLang(languagePreference) {
  return languagePreference === "Bur" ? "mm" : "en";
}
