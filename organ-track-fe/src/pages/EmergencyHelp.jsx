import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Flag,
  Loader2,
  MapPin,
  Phone,
  Siren,
} from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import {
  EMERGENCY_DIRECTORY,
  NATIONAL_HOTLINES,
  REGIONS,
  YANGON_ZONES,
} from "../data/myanmarEmergencyDirectory";
import {
  copyTextSafe,
} from "../components/caregiver/caregiverLogic";
import {
  buildExternalSearchUrl,
  isStaleEntry,
  sanitizePhoneForTel,
  sortEntriesByDistance,
} from "../components/emergency/emergencyLogic";
import { eText, eTr } from "../components/emergency/emergencyText";
import { getTextSize } from "../utils/displayPrefs";
import EmergencyContactsCard from "../components/emergency/EmergencyContactsCard";

function subscribeTextSize(callback) {
  window.addEventListener("textSizeChanged", callback);
  return () => window.removeEventListener("textSizeChanged", callback);
}

const REGION_STORAGE_KEY = "emergencyRegion";
const REPORT_REASONS = ["no_answer", "disconnected", "wrong_number", "other"];

const CATEGORY_CLS = {
  national: "border-[#FCA5A5] bg-[#FEE2E2] text-[#991B1B]",
  charity: "border-brand-200 bg-brand-100 text-brand-900",
  red_cross: "border-[#F5C2C2] bg-[#FFE4E6] text-[#9F1239]",
  hospital: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1E3A8A]",
};

function readInitialRegion() {
  try {
    const saved = localStorage.getItem(REGION_STORAGE_KEY);
    if (saved && REGIONS.some((r) => r.id === saved)) return saved;
  } catch {
    // Ignore storage access errors.
  }
  return "all";
}

function readInitialLang(user) {
  if (user?.language_preference === "Bur") return "mm";
  if (user?.language_preference === "Eng") return "en";
  try {
    const saved = localStorage.getItem("landingLang");
    return saved === "mm" || saved === "my" ? "mm" : "en";
  } catch {
    return "en";
  }
}

/**
 * /emergency: Public-capable & offline-ready Myanmar Emergency & Nearby Parahita Ambulance directory.
 * GPS coordinates stay strictly in memory on the device and are NEVER sent to the server or stored.
 */
export default function EmergencyHelp() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [lang, setLang] = useState(() => readInitialLang(user));
  const textSize = useSyncExternalStore(
    subscribeTextSize,
    () => getTextSize(user?.id),
    () => "normal",
  );
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";

  const hasToken = typeof localStorage !== "undefined" && Boolean(localStorage.getItem("token"));
  const [savedContacts, setSavedContacts] = useState([]);

  const [region, setRegion] = useState(readInitialRegion);
  const [yangonZone, setYangonZone] = useState("all");

  // Ephemeral device GPS state (strictly client-side in memory).
  const [gpsStatus, setGpsStatus] = useState("idle"); // idle | locating | ready | unsupported | denied | error
  const [coords, setCoords] = useState(null);

  const [copiedPhone, setCopiedPhone] = useState(null);
  const [reportOpenId, setReportOpenId] = useState(null);
  const [reportingId, setReportingId] = useState(null);
  const [reportedIds, setReportedIds] = useState({});

  useEffect(() => {
    if (user?.language_preference === "Bur") setLang("mm");
    else if (user?.language_preference === "Eng") setLang("en");
  }, [user?.language_preference]);

  useEffect(() => {
    if (!hasToken) return undefined;
    let cancelled = false;
    axios
      .get("/emergency-contacts", { skipAuthRedirect: true })
      .then((res) => {
        if (!cancelled && Array.isArray(res.data?.contacts)) {
          setSavedContacts(res.data.contacts);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [hasToken]);

  const chooseRegion = (id) => {
    setRegion(id);
    if (id !== "yangon") setYangonZone("all");
    try {
      localStorage.setItem(REGION_STORAGE_KEY, id);
    } catch {
      // Ignore storage errors.
    }
  };

  const requestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("unsupported");
      return;
    }
    setGpsStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGpsStatus("ready");
        // Show all cities sorted closest-first once GPS is read.
        setRegion("all");
        setYangonZone("all");
      },
      (err) => {
        setGpsStatus(err?.code === 1 ? "denied" : "error");
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 },
    );
  };

  const clearLocation = () => {
    setCoords(null);
    setGpsStatus("idle");
  };

  const handleCopy = async (raw) => {
    const ok = await copyTextSafe(raw);
    if (ok) {
      setCopiedPhone(raw);
      window.setTimeout(() => setCopiedPhone(null), 2000);
    }
  };

  const submitBrokenReport = async (entryId, reason) => {
    if (reportingId) return;
    setReportingId(entryId);
    try {
      await axios.post(
        "/emergency-directory/report",
        { entry_id: entryId, reason },
        { skipAuthRedirect: true },
      );
      setReportedIds((prev) => ({ ...prev, [entryId]: true }));
      setReportOpenId(null);
    } catch {
      // Still let user continue calling other lines cleanly.
      setReportOpenId(null);
    } finally {
      setReportingId(null);
    }
  };

  const selectedRegionObj = REGIONS.find((r) => r.id === region) ?? REGIONS[0];

  const sortedAll = useMemo(
    () => sortEntriesByDistance(EMERGENCY_DIRECTORY, coords),
    [coords],
  );

  const visibleDirectory = useMemo(() => {
    if (region === "all") return sortedAll;
    if (!selectedRegionObj.hasDirectory) {
      // For unlisted towns, show nearest major-city numbers as backup below the honest notice.
      return coords ? sortedAll.slice(0, 6) : sortedAll.filter((e) => e.region === "yangon").slice(0, 6);
    }
    return sortedAll.filter((entry) => {
      if (entry.region !== region) return false;
      if (region === "yangon" && yangonZone !== "all") {
        return entry.zone === yangonZone;
      }
      return true;
    });
  }, [region, selectedRegionObj, sortedAll, yangonZone, coords]);

  const closestDistanceKm = sortedAll[0]?.distanceKm ?? null;
  const isFarFromListed = gpsStatus === "ready" && closestDistanceKm !== null && closestDistanceKm > 40;
  const showUnlistedFallback = !selectedRegionObj.hasDirectory || isFarFromListed;

  const fallbackSearchUrl = buildExternalSearchUrl(
    selectedRegionObj.searchQuery || "Myanmar ပရဟိတ လူနာတင်ယာဉ် အရေးပေါ် ဖုန်းနံပါတ်",
  );

  return (
    <div data-lang={lang} data-text-size={textSize} className="public-page min-h-screen bg-[#F5F9F7] px-3 py-5 font-display sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-[920px] space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
            >
              <ArrowLeft size={20} aria-hidden="true" />
              {eTr(eText.back, lang)}
            </button>

            {hasToken && (
              <Link
                to="/"
                className="inline-flex min-h-12 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-body transition-colors hover:bg-brand-50 hover:text-ink"
              >
                {eTr(eText.home, lang)}
              </Link>
            )}
          </div>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex rounded-full border border-line bg-white p-1"
          >
            {[
              { id: "en", label: "English" },
              { id: "mm", label: "မြန်မာ" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={lang === opt.id}
                onClick={() => setLang(opt.id)}
                className={`min-h-12 rounded-full px-4 text-sm font-bold transition-colors ${
                  lang === opt.id ? "bg-brand-700 text-white" : "text-body hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Urgent Header */}
        <header className="rounded-3xl border-2 border-[#DC2626] bg-[#FEF2F2] p-5 text-[#7F1D1D] sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#DC2626] text-white">
              <Siren size={24} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className={`text-2xl font-extrabold sm:text-[1.9rem] ${isMm ? "leading-[1.5]" : "leading-tight"}`}>
                {eTr(eText.title, lang)}
              </h1>
              <p className={`mt-2 text-base font-medium ${leading}`}>{eTr(eText.subtitle, lang)}</p>
              <p className={`mt-2 text-sm font-semibold text-[#991B1B] ${leading}`}>
                {eTr(eText.offlineNote, lang)}
              </p>
            </div>
          </div>
        </header>

        {/* Saved Personal Numbers at VERY TOP (when signed in and user has any) */}
        {savedContacts.length > 0 && (
          <section aria-labelledby="top-saved-title" className="rounded-3xl border-2 border-brand-500 bg-white p-5 sm:p-6">
            <h2 id="top-saved-title" className={`text-xl font-extrabold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
              {eTr(eText.savedHeading, lang)}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {savedContacts.map((c) => {
                const tel = sanitizePhoneForTel(c.phone);
                return (
                  <li key={c.id} className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
                    <span className="inline-flex rounded-full bg-brand-700 px-2.5 py-0.5 text-xs font-bold text-white">
                      {eTr(eText.categories[c.category] ?? eText.categories.charity, lang)}
                    </span>
                    <p className={`mt-1.5 font-bold text-ink ${leading}`}>{c.label}</p>
                    {c.note && <p className={`text-sm text-body ${leading}`}>{c.note}</p>}
                    <p className="mt-1 font-mono text-xl font-extrabold text-ink" dir="ltr">
                      {c.phone}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tel && (
                        <a
                          href={`tel:${tel}`}
                          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#DC2626] px-4 font-bold text-white transition-colors hover:bg-[#B91C1C]"
                        >
                          <Phone size={18} aria-hidden="true" />
                          {eTr(eText.callBtn, lang)}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(c.phone)}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-brand-50"
                      >
                        {copiedPhone === c.phone ? (
                          <Check size={16} className="text-brand-700" aria-hidden="true" />
                        ) : (
                          <Copy size={16} aria-hidden="true" />
                        )}
                        {eTr(copiedPhone === c.phone ? eText.copiedBtn : eText.copyBtn, lang)}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Instant National Hotlines Strip */}
        <section aria-labelledby="national-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 id="national-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
            {eTr(eText.nationalHeading, lang)}
          </h2>
          <p className={`mt-1 text-sm text-body ${leading}`}>{eTr(eText.honest192Note, lang)}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {NATIONAL_HOTLINES.map((item) => {
              const rawPhone = item.phones[0];
              const tel = sanitizePhoneForTel(rawPhone);
              return (
                <div key={item.id} className="flex flex-col justify-between rounded-2xl border border-line bg-[#FAFDFB] p-4">
                  <div>
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold ${CATEGORY_CLS[item.category] ?? CATEGORY_CLS.national}`}>
                      {eTr(eText.categories[item.category] ?? eText.categories.national, lang)}
                    </span>
                    <h3 className={`mt-1.5 font-bold text-ink ${leading}`}>
                      {isMm ? item.name_mm : item.name_en}
                    </h3>
                    <p className={`mt-0.5 text-sm text-body ${leading}`}>
                      {isMm ? item.area_mm : item.area_en}
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-2xl font-extrabold text-ink" dir="ltr">
                      {rawPhone}
                    </span>
                    <div className="flex items-center gap-2">
                      {tel && (
                        <a
                          href={`tel:${tel}`}
                          className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-[#DC2626] px-5 font-bold text-white transition-colors hover:bg-[#B91C1C]"
                        >
                          <Phone size={18} aria-hidden="true" />
                          {eTr(eText.callBtn, lang)}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(rawPhone)}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink hover:bg-brand-50"
                      >
                        {copiedPhone === rawPhone ? (
                          <Check size={16} className="text-brand-700" aria-hidden="true" />
                        ) : (
                          <Copy size={16} aria-hidden="true" />
                        )}
                        {eTr(copiedPhone === rawPhone ? eText.copiedBtn : eText.copyBtn, lang)}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Voluntary Near-Me Sort + 1-Tap City/Region Picker */}
        <section aria-labelledby="region-picker-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="region-picker-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                {eTr(eText.pickCityLabel, lang)}
              </h2>
              <p className={`mt-0.5 text-sm text-muted ${leading}`}>
                {eTr(eText.locationPrivacyNote, lang)}
              </p>
            </div>

            {gpsStatus === "ready" ? (
              <button
                type="button"
                onClick={clearLocation}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-brand-300 bg-brand-50 px-5 font-bold text-brand-900 hover:bg-brand-100"
              >
                <MapPin size={18} aria-hidden="true" />
                {eTr(eText.clearLocation, lang)}
              </button>
            ) : (
              <button
                type="button"
                data-testid="locate-me-btn"
                disabled={gpsStatus === "locating"}
                onClick={requestLocation}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-700 px-5 font-bold text-white transition-colors hover:bg-brand-800 disabled:opacity-60"
              >
                {gpsStatus === "locating" ? (
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                ) : (
                  <MapPin size={18} aria-hidden="true" />
                )}
                {eTr(gpsStatus === "locating" ? eText.locating : eText.locateBtn, lang)}
              </button>
            )}
          </div>

          {gpsStatus === "ready" && (
            <p role="status" className={`rounded-2xl bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-900 ${leading}`}>
              {eTr(eText.locationActive, lang)}
            </p>
          )}
          {(gpsStatus === "unsupported" || gpsStatus === "denied" || gpsStatus === "error") && (
            <p role="status" className={`rounded-2xl border border-[#F2D57E] bg-[#FFFBEB] px-4 py-2.5 text-sm font-semibold text-[#78350F] ${leading}`}>
              {eTr(
                gpsStatus === "unsupported"
                  ? eText.locationUnsupported
                  : gpsStatus === "denied"
                    ? eText.locationDenied
                    : eText.locationFailed,
                lang,
              )}
            </p>
          )}

          {/* Region Chips */}
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                data-testid={`region-chip-${r.id}`}
                aria-pressed={region === r.id}
                onClick={() => chooseRegion(r.id)}
                className={`min-h-12 rounded-full border-2 px-4 text-sm font-bold transition-colors ${
                  region === r.id
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-line bg-[#FAFDFB] text-ink hover:border-brand-300"
                }`}
              >
                {isMm ? r.label_mm : r.label_en}
              </button>
            ))}
          </div>

          {/* Yangon Sub-zones */}
          {region === "yangon" && (
            <div className="pt-2 border-t border-line">
              <p className={`mb-2 text-xs font-bold uppercase tracking-[0.08em] text-muted ${leading}`}>
                {eTr(eText.yangonZoneLabel, lang)}
              </p>
              <div className="flex flex-wrap gap-2">
                {YANGON_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    aria-pressed={yangonZone === z.id}
                    onClick={() => setYangonZone(z.id)}
                    className={`min-h-12 rounded-full border px-3.5 text-xs font-bold transition-colors ${
                      yangonZone === z.id
                        ? "border-brand-600 bg-brand-50 text-brand-900"
                        : "border-line bg-white text-body hover:border-brand-300"
                    }`}
                  >
                    {isMm ? z.label_mm : z.label_en}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Honest Unlisted-Area Fallback */}
        {showUnlistedFallback && (
          <section
            data-testid="unlisted-fallback-card"
            className="rounded-3xl border-2 border-[#F2D57E] bg-[#FFFBEB] p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={22} className="mt-0.5 shrink-0 text-[#B45309]" aria-hidden="true" />
              <div className="min-w-0 flex-1 space-y-2">
                <h2 className={`text-lg font-extrabold text-[#78350F] ${isMm ? "leading-[1.6]" : ""}`}>
                  {eTr(eText.unlistedTitle, lang, {
                    area: isMm ? selectedRegionObj.label_mm : selectedRegionObj.label_en,
                  })}
                </h2>
                <p className={`text-body ${leading}`}>{eTr(eText.unlistedBody, lang)}</p>
                <div className="pt-1">
                  <a
                    href={fallbackSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D97706] bg-white px-5 font-bold text-[#78350F] transition-colors hover:bg-[#FEF3C7]"
                  >
                    <ExternalLink size={18} aria-hidden="true" />
                    {eTr(eText.externalSearchBtn, lang)}
                  </a>
                </div>
                <p className={`text-xs font-semibold text-[#92400E] ${leading}`}>
                  {eTr(eText.externalSearchWarning, lang)}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Directory List */}
        <section aria-labelledby="directory-list-title" className="space-y-4">
          <h2 id="directory-list-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
            {eTr(eText.directoryHeading, lang)}
          </h2>

          <ul className="space-y-4">
            {visibleDirectory.map((entry) => {
              const stale = isStaleEntry(entry.lastChecked);
              const catLabel = eTr(eText.categories[entry.category] ?? eText.categories.charity, lang);
              const reportOpen = reportOpenId === entry.id;
              const alreadyReported = Boolean(reportedIds[entry.id]);

              return (
                <li
                  key={entry.id}
                  data-testid={`directory-card-${entry.id}`}
                  className="rounded-3xl border border-line bg-white p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-bold ${CATEGORY_CLS[entry.category] ?? CATEGORY_CLS.charity}`}>
                        {catLabel}
                      </span>
                      {entry.distanceKm !== null && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-900">
                          <MapPin size={12} aria-hidden="true" />
                          {eTr(eText.distanceLabel, lang, { km: String(entry.distanceKm) })}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-muted" dir="ltr">
                      {eTr(eText.lastChecked, lang, { date: entry.lastChecked })}
                    </span>
                  </div>

                  {stale && (
                    <p className={`mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#F2D57E] bg-[#FFFBEB] px-3 py-1 text-xs font-bold text-[#78350F] ${leading}`}>
                      <AlertTriangle size={14} aria-hidden="true" />
                      {eTr(eText.staleWarning, lang)}
                    </p>
                  )}

                  <h3 className={`mt-2.5 text-lg font-extrabold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                    {isMm ? entry.name_mm : entry.name_en}
                  </h3>
                  <p className={`text-sm text-body ${leading}`}>
                    {isMm ? entry.area_mm : entry.area_en}
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {entry.phones.map((rawPhone) => {
                      const tel = sanitizePhoneForTel(rawPhone);
                      return (
                        <div
                          key={rawPhone}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-[#FAFDFB] px-4 py-3"
                        >
                          <span className="font-mono text-lg font-extrabold tracking-wide text-ink" dir="ltr">
                            {rawPhone}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {tel && (
                              <a
                                href={`tel:${tel}`}
                                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-700 px-5 font-bold text-white transition-colors hover:bg-brand-800"
                              >
                                <Phone size={18} aria-hidden="true" />
                                {eTr(eText.callBtn, lang)}
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopy(rawPhone)}
                              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-brand-50"
                            >
                              {copiedPhone === rawPhone ? (
                                <Check size={16} className="text-brand-700" aria-hidden="true" />
                              ) : (
                                <Copy size={16} aria-hidden="true" />
                              )}
                              {eTr(copiedPhone === rawPhone ? eText.copiedBtn : eText.copyBtn, lang)}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Report broken number */}
                  <div className="mt-3 pt-2">
                    {alreadyReported ? (
                      <p className={`inline-flex items-center gap-1.5 text-xs font-semibold text-brand-800 ${leading}`}>
                        <Check size={14} aria-hidden="true" />
                        {eTr(eText.reportThanks, lang)}
                      </p>
                    ) : !reportOpen ? (
                      <button
                        type="button"
                        data-testid={`report-btn-${entry.id}`}
                        onClick={() => setReportOpenId(entry.id)}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-full px-2 text-xs font-semibold text-muted transition-colors hover:text-ink"
                      >
                        <Flag size={13} aria-hidden="true" />
                        {eTr(eText.reportBtn, lang)}
                      </button>
                    ) : (
                      <div className="mt-2 rounded-2xl border border-line bg-[#FAFDFB] p-3.5 space-y-2.5">
                        <p className={`text-xs font-bold text-ink ${leading}`}>
                          {eTr(eText.reportReasonPrompt, lang)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {REPORT_REASONS.map((reason) => (
                            <button
                              key={reason}
                              type="button"
                              data-testid={`report-reason-${entry.id}-${reason}`}
                              disabled={reportingId === entry.id}
                              onClick={() => submitBrokenReport(entry.id, reason)}
                              className="min-h-12 rounded-full border border-line bg-white px-3.5 text-xs font-bold text-ink hover:border-brand-400 hover:bg-brand-50 disabled:opacity-60"
                            >
                              {eTr(eText.reportReasons[reason], lang)}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setReportOpenId(null)}
                            className="min-h-12 rounded-full px-3 text-xs font-semibold text-muted hover:text-ink"
                          >
                            {eTr(eText.reportCancel, lang)}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Manage personal emergency contacts right from /emergency if signed in */}
        {hasToken && (
          <EmergencyContactsCard
            lang={lang}
            initialContacts={savedContacts}
            onContactsChange={setSavedContacts}
          />
        )}
      </div>
    </div>
  );
}
