import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Check, ChevronRight, Clock, Download, EyeOff, FileText, HeartPulse, Info, Languages, Loader2, LockKeyhole, LogOut, Mail, PencilLine, Trash2, Type } from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { DAY_RESET_PRESETS, formatResetHour, getDayResetHour, localDateString, setDayResetHour } from "../utils/checkInClock";
import { clearUserClientData } from "../utils/clearUserClientData";
import {
  REMINDER_HOURS,
  TEXT_SIZE_OPTIONS,
  formatReminderHour,
  getReminderPrefs,
  getTextSize,
  setReminderPrefs,
  setTextSize,
} from "../utils/displayPrefs";
import { UserAvatar } from "../components/app/AppNav";
import GoogleBadge from "../components/auth/GoogleBadge";
import { PasswordField } from "../components/auth/FormControls";
import { btnSecondary } from "../components/landing/styles";
import { Dialog } from "../components/questions/QuestionParts";
import { tr } from "../components/questions/questionsText";
import { LANGUAGES, stText } from "../components/settings/settingsText";
import { applyPrivacyMask } from "../components/checkin/usePrivacyMask";
import ConsentSwitch from "../components/healthProfile/ConsentSwitch";
import CaregiverShareCard from "../components/settings/CaregiverShareCard";
import EmergencyContactsCard from "../components/emergency/EmergencyContactsCard";
import { EMERGENCY_HELP_ENABLED } from "../utils/featureFlags";
import { useHealthProfile } from "../components/healthProfile/useHealthProfile";
import { stepsDone } from "../components/healthProfile/profileEntry";
import { STEPS } from "../components/healthProfile/profileSchema";
import { formatNumber } from "../components/landing/content";

const card = "rounded-3xl border border-line bg-white p-5 sm:p-6";
const rowLink =
  "flex min-h-16 items-center gap-4 rounded-2xl px-3 py-2 transition-colors hover:bg-[#F4F8F6]";

function RowIcon({ icon, tone = "brand" }) {
  const Icon = icon;
  return (
    <span
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
        tone === "danger" ? "bg-[#FDECEC] text-[#B91C1C]" : "bg-brand-50 text-brand-700"
      }`}
    >
      <Icon size={20} aria-hidden="true" />
    </span>
  );
}

const dangerBtn =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C62828] px-6 text-[1.0625rem] font-semibold text-white transition-colors duration-200 hover:bg-[#A61F1F] disabled:opacity-70";

/**
 * Health profile: steps filled in, Edit, the consent switch and "Clear all"
 * with a confirm step in place. A failed load counts as "no profile".
 */
function HealthProfileCard({ lang }) {
  const isMm = lang === "mm";
  const [profile, setProfile] = useHealthProfile();
  const data = profile.data;
  const done = stepsDone(data);
  const total = STEPS.length;
  const consent = Boolean(data?.consent);

  const [consentState, setConsentState] = useState({ busy: false, error: false });
  // null | { busy, error }: the in-place "are you sure?" step of Clear all
  const [clearing, setClearing] = useState(null);
  const [cleared, setCleared] = useState(false);
  const confirmRef = useRef(null);
  const clearBtnRef = useRef(null);
  const confirmOpen = clearing !== null;

  useEffect(() => {
    if (confirmOpen) confirmRef.current?.focus();
  }, [confirmOpen]);

  const changeConsent = (next) => {
    setConsentState({ busy: true, error: false });
    api
      .put("/health-profile/consent", { consent: next })
      .then((res) => {
        setProfile({ loaded: true, data: res.data });
        setConsentState({ busy: false, error: false });
      })
      .catch(() => setConsentState({ busy: false, error: true }));
  };

  const cancelClear = () => {
    setClearing(null);
    // Put focus back on the button that opened the confirm step.
    requestAnimationFrame(() => clearBtnRef.current?.focus());
  };

  const confirmClear = () => {
    setClearing({ busy: true, error: false });
    api
      .delete("/health-profile")
      .then((res) => {
        setProfile({ loaded: true, data: res.data });
        setClearing(null);
        setCleared(true);
      })
      .catch(() => setClearing({ busy: false, error: true }));
  };

  const canClear = done > 0 || consent;

  return (
    <section aria-labelledby="health-title" className={card}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <RowIcon icon={HeartPulse} />
          <div className="min-w-0">
            <h2 id="health-title" className="text-lg font-bold text-ink">
              {tr(stText.healthTitle, lang)}
            </h2>
            <p className={`mt-1 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>{tr(stText.healthHint, lang)}</p>
          </div>
        </div>
        <Link to="/health-profile" className={`${btnSecondary} w-full shrink-0 sm:w-auto`}>
          <PencilLine size={19} aria-hidden="true" />
          {tr(done > 0 ? stText.healthEdit : stText.healthStart, lang)}
        </Link>
      </div>

      {!profile.loaded ? (
        <div aria-hidden="true" className="mt-5 animate-pulse space-y-3 motion-reduce:animate-none">
          <div className="h-5 w-48 rounded-full bg-[#EEF2F0]" />
          <div className="h-2.5 w-full rounded-full bg-[#EEF2F0]" />
          <div className="h-40 w-full rounded-3xl bg-[#F4F8F6]" />
        </div>
      ) : (
        <>
          <div className="mt-5">
            <p className="font-semibold text-ink">
              {tr(stText.healthSteps, lang, { n: formatNumber(done, lang), total: formatNumber(total, lang) })}
            </p>
            <div className="mt-2 grid grid-cols-9 gap-1" aria-hidden="true">
              {STEPS.map((step, i) => (
                <span key={step.key} className={`h-2.5 rounded-full ${i < done ? "bg-brand-600" : "bg-line"}`} />
              ))}
            </div>
          </div>

          {cleared && (
            <p role="status" className="mt-4 flex items-start gap-2 rounded-2xl bg-brand-50 p-3 text-brand-900">
              <Check size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              {tr(stText.healthCleared, lang)}
            </p>
          )}

          <div className="mt-5">
            <ConsentSwitch
              id="settings-consent"
              consent={consent}
              onChange={changeConsent}
              busy={consentState.busy}
              error={consentState.error}
            />
          </div>

          {canClear && !confirmOpen && (
            <button
              ref={clearBtnRef}
              type="button"
              onClick={() => {
                setCleared(false);
                setClearing({ busy: false, error: false });
              }}
              className="mt-4 flex min-h-16 w-full items-center gap-4 rounded-2xl px-3 py-2 text-left transition-colors hover:bg-[#FFF5F5]"
            >
              <RowIcon icon={Trash2} tone="danger" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[#B91C1C]">{tr(stText.healthClear, lang)}</span>
                <span className="block text-sm text-body">{tr(stText.healthClearHint, lang)}</span>
              </span>
            </button>
          )}

          {confirmOpen && (
            <div
              ref={confirmRef}
              tabIndex={-1}
              role="group"
              aria-labelledby="health-clear-title"
              aria-describedby="health-clear-text"
              className="mt-4 rounded-3xl border-2 border-[#F3C4C4] bg-[#FFF7F7] p-5"
            >
              <h3 id="health-clear-title" className={`text-lg font-extrabold text-ink ${isMm ? "leading-[1.7]" : ""}`}>
                {tr(stText.healthClearTitle, lang)}
              </h3>
              <p id="health-clear-text" className={`mt-2 text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                {tr(stText.healthClearText, lang)}
              </p>
              {clearing.error && (
                <p role="alert" className="mt-3 rounded-2xl bg-white p-3 text-[#B91C1C]">
                  {tr(stText.healthClearFailed, lang)}
                </p>
              )}
              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={cancelClear} disabled={clearing.busy} className={`${btnSecondary} sm:flex-1`}>
                  {tr(stText.cancel, lang)}
                </button>
                <button type="button" onClick={confirmClear} disabled={clearing.busy} className={`${dangerBtn} sm:flex-1`}>
                  {clearing.busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Trash2 size={20} aria-hidden="true" />}
                  {tr(stText.healthClearYes, lang)}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** /settings: profile summary, health profile, language, about and log out. */
export default function Settings() {
  const navigate = useNavigate();
  const { user, refreshUser, setToken, updateUser } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";

  // Language: show the choice at once, save it, then update the user.
  const [pendingLang, setPendingLang] = useState(null);
  const [langStatus, setLangStatus] = useState("idle"); // idle | saving | saved | error
  const currentLang = pendingLang ?? user?.language_preference ?? "Eng";

  const [logout, setLogout] = useState(null); // null | { busy, error }
  const [exportStatus, setExportStatus] = useState("idle"); // idle | busy | done | error
  const [deleteDialog, setDeleteDialog] = useState(null); // null | { input, busy, error }
  const [privacyOverride, setPrivacyOverride] = useState(null); // { userId, value } | null
  const [privacyStatus, setPrivacyStatus] = useState("idle"); // idle | saving | saved | error
  const privacyMaskDefault =
    privacyOverride && privacyOverride.userId === user?.id
      ? privacyOverride.value
      : Boolean(user?.privacy_mask_default);

  const [resetOverride, setResetOverride] = useState(null); // { userId, hour } | null
  const resetHour = resetOverride && resetOverride.userId === user?.id ? resetOverride.hour : getDayResetHour(user?.id);
  const resetSaved = Boolean(resetOverride && resetOverride.userId === user?.id);

  const [textSizeOverride, setTextSizeOverride] = useState(null); // { userId, size } | null
  const textSize =
    textSizeOverride && textSizeOverride.userId === user?.id ? textSizeOverride.size : getTextSize(user?.id);
  const textSizeSaved = Boolean(textSizeOverride && textSizeOverride.userId === user?.id);

  const [reminderOverride, setReminderOverride] = useState(null); // { userId, prefs } | null
  const reminderPrefs =
    reminderOverride && reminderOverride.userId === user?.id ? reminderOverride.prefs : getReminderPrefs(user?.id);
  const reminderSaved = Boolean(reminderOverride && reminderOverride.userId === user?.id);

  const hasNotificationApi = typeof window !== "undefined" && "Notification" in window;
  const [notifPerm, setNotifPerm] = useState(() => (hasNotificationApi ? window.Notification.permission : "unsupported"));
  const [notifStatus, setNotifStatus] = useState("idle"); // idle | sent | denied | error

  const chooseTextSize = (size) => {
    const next = setTextSize(user?.id, size);
    setTextSizeOverride({ userId: user?.id, size: next });
  };

  const updateReminder = (patch) => {
    const next = setReminderPrefs(user?.id, { ...reminderPrefs, ...patch });
    setReminderOverride({ userId: user?.id, prefs: next });
  };

  const testBrowserNotification = async () => {
    if (!hasNotificationApi) return;
    try {
      let perm = window.Notification.permission;
      if (perm === "default") {
        perm = await window.Notification.requestPermission();
      }
      setNotifPerm(perm);
      if (perm === "granted") {
        new window.Notification(tr(stText.reminderTestTitle, lang), {
          body: tr(stText.reminderTestBody, lang),
          icon: "/favicon.svg",
        });
        setNotifStatus("sent");
      } else if (perm === "denied") {
        setNotifStatus("denied");
      }
    } catch {
      setNotifStatus("error");
    }
  };

  const chooseResetHour = (hour) => {
    const next = setDayResetHour(user?.id, hour);
    setResetOverride({ userId: user?.id, hour: next });
    api
      .put("/user/preferences", { day_reset_hour: next })
      .then(() => refreshUser())
      .catch(() => {});
  };

  const togglePrivacyMaskDefault = () => {
    if (privacyStatus === "saving") return;
    const next = !privacyMaskDefault;
    setPrivacyOverride({ userId: user?.id, value: next });
    setPrivacyStatus("saving");
    api
      .put("/user/preferences", { privacy_mask_default: next })
      .then(() => {
        applyPrivacyMask(next);
        setPrivacyStatus("saved");
        refreshUser();
      })
      .catch(() => {
        setPrivacyOverride(null);
        setPrivacyStatus("error");
      });
  };

  const handleExportData = async () => {
    if (exportStatus === "busy") return;
    setExportStatus("busy");
    try {
      const res = await api.get("/account/export", { responseType: "blob" });
      const blob =
        res.data instanceof Blob
          ? res.data
          : new Blob([JSON.stringify(res.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `organtrack-export-${localDateString(new Date())}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportStatus("done");
    } catch {
      setExportStatus("error");
    }
  };

  const confirmDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deleteDialog || deleteDialog.busy) return;
    const hasPassword = Boolean(user?.has_password);
    const trimmed = deleteDialog.input.trim();
    if (hasPassword && !deleteDialog.input) {
      setDeleteDialog((prev) => (prev ? { ...prev, error: tr(stText.deletePasswordRequired, lang) } : prev));
      return;
    }
    if (!hasPassword && !trimmed) {
      setDeleteDialog((prev) => (prev ? { ...prev, error: tr(stText.deleteConfirmRequired, lang) } : prev));
      return;
    }

    const payload = hasPassword ? { current_password: deleteDialog.input } : { confirm_text: trimmed };
    setDeleteDialog((prev) => (prev ? { ...prev, busy: true, error: "" } : prev));
    try {
      await api.delete("/account", { data: payload });
      clearUserClientData(user?.id);
      setToken(null);
      navigate("/Landing", { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const validationMsg =
        data?.errors?.current_password?.[0] ||
        data?.errors?.confirm_text?.[0] ||
        (status === 422 ? data?.message : "");
      setDeleteDialog((prev) =>
        prev
          ? {
              ...prev,
              busy: false,
              error: validationMsg || tr(stText.deleteFailed, lang),
            }
          : prev,
      );
    }
  };

  const chooseLanguage = (value) => {
    if (value === currentLang || langStatus === "saving") return;
    setPendingLang(value);
    setLangStatus("saving");
    api
      .put("/user/language", { language_preference: value })
      .then(() => {
        updateUser({ language_preference: value });
        setPendingLang(null);
        setLangStatus("saved");
        refreshUser();
      })
      .catch(() => {
        setPendingLang(null);
        setLangStatus("error");
      });
  };

  const confirmLogout = () => {
    setLogout({ busy: true, error: false });
    api
      .post("/logout")
      .then(() => {
        clearUserClientData(user?.id);
        // Also clear the signed-in user in memory (the old page left it set).
        setToken(null);
        navigate("/login", { replace: true });
      })
      .catch(() => setLogout({ busy: false, error: true }));
  };

  const gender = stText.gender[user?.gender];

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[760px] font-display">
      <header>
        <h1
          className={`font-extrabold text-ink ${
            isMm ? "text-[1.65rem] leading-[1.55]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"
          }`}
        >
          {tr(stText.title, lang)}
        </h1>
        <p className="mt-2 text-lg leading-relaxed text-body">{tr(stText.subtitle, lang)}</p>
      </header>

      <div className="mt-8 space-y-5">
        {/* Profile */}
        <section aria-labelledby="profile-title" className={card}>
          <h2 id="profile-title" className="sr-only">
            {tr(stText.profileTitle, lang)}
          </h2>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <UserAvatar user={user} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-xl font-bold text-ink">{user?.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-body">
                  <Mail size={16} className="shrink-0 text-muted" aria-hidden="true" />
                  <span className="truncate">{user?.email}</span>
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {user?.google_connected && <GoogleBadge label={tr(stText.googleConnected, lang)} />}
                  {gender && (
                    <span className="inline-flex rounded-full bg-[#F4F8F6] px-2.5 py-0.5 text-sm font-semibold text-body">
                      {tr(gender, lang)}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Link to="/EditProfile" className={`${btnSecondary} w-full shrink-0 sm:w-auto`}>
              <PencilLine size={19} aria-hidden="true" />
              {tr(stText.editProfile, lang)}
            </Link>
          </div>
          <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-muted">{tr(stText.genderNote, lang)}</p>
        </section>

        <HealthProfileCard lang={lang} />

        {/* Doctor summary */}
        <section aria-labelledby="clinic-summary-title" className={`${card} px-3 sm:px-4`}>
          <h2 id="clinic-summary-title" className="px-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
            {tr(stText.clinicTitle, lang)}
          </h2>
          <ul className="mt-2">
            <li>
              <Link to="/clinic-summary" className={rowLink}>
                <RowIcon icon={FileText} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{tr(stText.clinicSummary, lang)}</span>
                  <span className="block text-sm text-body">{tr(stText.clinicSummaryHint, lang)}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </section>

        <CaregiverShareCard lang={lang} />

        {EMERGENCY_HELP_ENABLED && <EmergencyContactsCard lang={lang} />}

        {/* Language */}
        <section aria-labelledby="language-title" className={card}>
          <div className="flex items-start gap-4">
            <RowIcon icon={Languages} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 id="language-title" className="text-lg font-bold text-ink">
                  {tr(stText.languageTitle, lang)}
                </h2>
                <p role="status" className="text-sm font-semibold">
                  {langStatus === "saving" && (
                    <span className="inline-flex items-center gap-1.5 text-body">
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      {tr(stText.saving, lang)}
                    </span>
                  )}
                  {langStatus === "saved" && (
                    <span className="inline-flex items-center gap-1.5 text-brand-700">
                      <Check size={16} aria-hidden="true" />
                      {tr(stText.saved, lang)}
                    </span>
                  )}
                </p>
              </div>
              <p className="mt-1 leading-relaxed text-body">{tr(stText.languageHint, lang)}</p>
            </div>
          </div>

          <div role="radiogroup" aria-labelledby="language-title" className="mt-5 grid gap-3 sm:grid-cols-2">
            {LANGUAGES.map((option) => {
              const selected = currentLang === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => chooseLanguage(option.value)}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                    selected ? "border-brand-600 bg-brand-50" : "border-line bg-white hover:border-brand-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                      selected ? "border-brand-700 bg-brand-700 text-white" : "border-[#B9C8C0]"
                    }`}
                  >
                    {selected && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-lg font-bold text-ink ${option.value === "Bur" ? "leading-[1.7]" : "leading-snug"}`}>{option.label}</span>
                    <span className="block text-sm text-muted">{tr(option.sub, lang)}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {langStatus === "error" && (
            <p role="alert" className="mt-3 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
              {tr(stText.saveFailed, lang)}
            </p>
          )}
        </section>

        {/* Day reset time (night shift) */}
        <section aria-labelledby="day-reset-title" className={card}>
          <div className="flex items-start gap-4">
            <RowIcon icon={Clock} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 id="day-reset-title" className="text-lg font-bold text-ink">
                  {tr(stText.dayResetTitle, lang)}
                </h2>
                {resetSaved && (
                  <p role="status" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    <Check size={16} aria-hidden="true" />
                    {tr(stText.saved, lang)}
                  </p>
                )}
              </div>
              <p className={`mt-1 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
                {tr(stText.dayResetHint, lang)}
              </p>
            </div>
          </div>

          <div role="group" aria-labelledby="day-reset-title" className="mt-5 grid gap-3 sm:grid-cols-2">
            {DAY_RESET_PRESETS.map((h) => {
              const selected = resetHour === h;
              return (
                <button
                  key={h}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => chooseResetHour(h)}
                  className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                    selected ? "border-brand-600 bg-brand-50 text-ink" : "border-line bg-white text-ink hover:border-brand-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                      selected ? "border-brand-700 bg-brand-700 text-white" : "border-[#B9C8C0]"
                    }`}
                  >
                    {selected && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className={`font-bold ${isMm ? "leading-[1.7]" : "leading-snug"}`}>
                    {formatResetHour(h, lang)}
                  </span>
                </button>
              );
            })}
          </div>
          {resetSaved && (
            <p className={`mt-3 rounded-2xl bg-brand-50 px-3.5 py-2.5 text-sm font-semibold text-brand-900 ${isMm ? "leading-[1.8]" : ""}`}>
              {tr(stText.dayResetSaved, lang, { time: formatResetHour(resetHour, lang) })}
            </p>
          )}
        </section>

        {/* Privacy mask default */}
        <section aria-labelledby="privacy-mask-title" className={card}>
          <div className="flex items-start gap-4">
            <RowIcon icon={EyeOff} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 id="privacy-mask-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                  {tr(stText.privacyMaskTitle, lang)}
                </h2>
                <p role="status" className="text-sm font-semibold">
                  {privacyStatus === "saving" && (
                    <span className="inline-flex items-center gap-1.5 text-body">
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      {tr(stText.saving, lang)}
                    </span>
                  )}
                  {privacyStatus === "saved" && (
                    <span className="inline-flex items-center gap-1.5 text-brand-700">
                      <Check size={16} aria-hidden="true" />
                      {tr(stText.saved, lang)}
                    </span>
                  )}
                </p>
              </div>
              <p className={`mt-1 text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                {tr(stText.privacyMaskHint, lang)}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <button
              type="button"
              role="switch"
              aria-checked={privacyMaskDefault}
              data-testid="privacy-mask-default-toggle"
              disabled={privacyStatus === "saving"}
              onClick={togglePrivacyMaskDefault}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors disabled:opacity-70 ${
                privacyMaskDefault
                  ? "border-brand-600 bg-brand-50 text-brand-900"
                  : "border-line bg-white text-ink hover:border-brand-300"
              }`}
            >
              <span className={isMm ? "leading-[1.85]" : ""}>
                {tr(privacyMaskDefault ? stText.privacyMaskOn : stText.privacyMaskOff, lang)}
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  privacyMaskDefault ? "bg-brand-700" : "bg-[#C7D4CD]"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    privacyMaskDefault ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </span>
            </button>
          </div>

          {privacyStatus === "error" && (
            <p role="alert" className={`mt-3 rounded-2xl bg-[#FFF5F5] p-3 text-sm font-semibold text-[#B91C1C] ${isMm ? "leading-[1.85]" : ""}`}>
              {tr(stText.privacyMaskSaveFailed, lang)}
            </p>
          )}

          <p className={`mt-3 text-sm text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
            {tr(stText.privacyMaskNote, lang)}
          </p>
        </section>

        {/* Text size */}
        <section aria-labelledby="text-size-title" className={card}>
          <div className="flex items-start gap-4">
            <RowIcon icon={Type} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 id="text-size-title" className="text-lg font-bold text-ink">
                  {tr(stText.textSizeTitle, lang)}
                </h2>
                {textSizeSaved && (
                  <p role="status" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    <Check size={16} aria-hidden="true" />
                    {tr(stText.saved, lang)}
                  </p>
                )}
              </div>
              <p className={`mt-1 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
                {tr(stText.textSizeHint, lang)}
              </p>
            </div>
          </div>

          <div role="radiogroup" aria-labelledby="text-size-title" className="mt-5 grid gap-3 sm:grid-cols-2">
            {TEXT_SIZE_OPTIONS.map((size) => {
              const selected = textSize === size;
              const label = tr(size === "large" ? stText.textSizeLarge : stText.textSizeNormal, lang);
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => chooseTextSize(size)}
                  className={`flex min-h-12 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                    selected ? "border-brand-600 bg-brand-50 text-ink" : "border-line bg-white text-ink hover:border-brand-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${
                      selected ? "border-brand-700 bg-brand-700 text-white" : "border-[#B9C8C0]"
                    }`}
                  >
                    {selected && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className={`font-bold ${size === "large" ? "text-lg" : ""} ${isMm ? "leading-[1.7]" : "leading-snug"}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
          {textSizeSaved && (
            <p className={`mt-3 rounded-2xl bg-brand-50 px-3.5 py-2.5 text-sm font-semibold text-brand-900 ${isMm ? "leading-[1.8]" : ""}`}>
              {tr(stText.textSizeSaved, lang, {
                size: tr(textSize === "large" ? stText.textSizeLarge : stText.textSizeNormal, lang),
              })}
            </p>
          )}
        </section>

        {/* Daily check-in reminder */}
        <section aria-labelledby="reminder-title" className={card}>
          <div className="flex items-start gap-4">
            <RowIcon icon={Bell} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h2 id="reminder-title" className="text-lg font-bold text-ink">
                  {tr(stText.reminderTitle, lang)}
                </h2>
                {reminderSaved && (
                  <p role="status" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    <Check size={16} aria-hidden="true" />
                    {tr(stText.saved, lang)}
                  </p>
                )}
              </div>
              <p className={`mt-1 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
                {tr(stText.reminderHint, lang)}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <button
              type="button"
              role="switch"
              aria-checked={reminderPrefs.enabled}
              onClick={() => updateReminder({ enabled: !reminderPrefs.enabled })}
              className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition-colors ${
                reminderPrefs.enabled
                  ? "border-brand-600 bg-brand-50 text-brand-900"
                  : "border-line bg-white text-ink hover:border-brand-300"
              }`}
            >
              <span>{tr(reminderPrefs.enabled ? stText.reminderToggleOn : stText.reminderToggleOff, lang)}</span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                  reminderPrefs.enabled ? "bg-brand-700" : "bg-[#C7D4CD]"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    reminderPrefs.enabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="mt-4">
            <p id="reminder-time-label" className="text-sm font-bold text-ink">
              {tr(stText.reminderTimeLabel, lang)}
            </p>
            <div role="group" aria-labelledby="reminder-time-label" className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {REMINDER_HOURS.map((h) => {
                const selected = reminderPrefs.hour === h;
                return (
                  <button
                    key={h}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateReminder({ hour: h })}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2 text-center font-bold transition-colors ${
                      selected ? "border-brand-600 bg-brand-50 text-brand-900" : "border-line bg-white text-ink hover:border-brand-300"
                    }`}
                  >
                    {selected && <Check size={15} strokeWidth={3} className="shrink-0" aria-hidden="true" />}
                    <span>{formatReminderHour(h, lang)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {hasNotificationApi && (
            <div className="mt-4">
              <button
                type="button"
                onClick={testBrowserNotification}
                className={`${btnSecondary} w-full sm:w-auto`}
              >
                <Bell size={18} aria-hidden="true" />
                {tr(notifPerm === "granted" ? stText.reminderNotifTest : stText.reminderNotifEnable, lang)}
              </button>
            </div>
          )}

          {notifStatus === "sent" && (
            <p role="status" className="mt-3 rounded-2xl bg-brand-50 px-3.5 py-2.5 text-sm font-semibold text-brand-900">
              {tr(stText.reminderNotifSent, lang)}
            </p>
          )}
          {(notifStatus === "denied" || (hasNotificationApi && notifPerm === "denied")) && (
            <p className="mt-3 rounded-2xl bg-[#FFF8E6] px-3.5 py-2.5 text-sm font-semibold text-[#7A5200]">
              {tr(stText.reminderNotifDenied, lang)}
            </p>
          )}
          {!hasNotificationApi && (
            <p className="mt-3 rounded-2xl bg-[#F4F8F6] px-3.5 py-2.5 text-sm text-body">
              {tr(stText.reminderNotifUnsupported, lang)}
            </p>
          )}

          <p className={`mt-3 text-sm text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
            {tr(stText.reminderHomeNote, lang)}
          </p>
        </section>

        {/* About */}
        <section aria-labelledby="about-title" className={`${card} px-3 sm:px-4`}>
          <h2 id="about-title" className="px-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
            {tr(stText.aboutTitle, lang)}
          </h2>
          <ul className="mt-2">
            <li>
              <Link to="/Terms" state={{ from: "/settings" }} className={rowLink}>
                <RowIcon icon={FileText} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{tr(stText.terms, lang)}</span>
                  <span className="block text-sm text-body">{tr(stText.termsHint, lang)}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          </ul>
          <p className="mx-3 mt-3 flex items-start gap-2 rounded-2xl bg-[#F4F8F6] p-4 text-sm leading-relaxed text-body">
            <Info size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
            {tr(stText.disclaimer, lang)}
          </p>
        </section>

        {/* Account */}
        <section aria-labelledby="account-title" className={`${card} px-3 sm:px-4`}>
          <h2 id="account-title" className="px-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
            {tr(stText.accountTitle, lang)}
          </h2>
          <div className="mt-2 space-y-1">
            <button
              type="button"
              data-testid="account-export-btn"
              onClick={handleExportData}
              disabled={exportStatus === "busy"}
              className="flex min-h-12 w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-[#F4F8F6] disabled:opacity-70"
            >
              <RowIcon icon={exportStatus === "busy" ? Loader2 : Download} />
              <span className="min-w-0 flex-1">
                <span className={`block font-bold text-ink ${isMm ? "leading-[1.85]" : ""}`}>
                  {tr(exportStatus === "busy" ? stText.exporting : stText.exportBtn, lang)}
                </span>
                <span className={`block text-sm text-body ${isMm ? "leading-[1.85]" : ""}`}>
                  {tr(stText.exportHint, lang)}
                </span>
              </span>
              {exportStatus === "busy" && (
                <Loader2 size={18} className="shrink-0 animate-spin text-brand-700" aria-hidden="true" />
              )}
              {exportStatus === "done" && (
                <span role="status" className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
                  <Check size={15} aria-hidden="true" />
                  {tr(stText.exported, lang)}
                </span>
              )}
            </button>

            {exportStatus === "error" && (
              <p role="alert" className={`mx-3 rounded-2xl bg-[#FFF5F5] p-3 text-sm font-semibold text-[#B91C1C] ${isMm ? "leading-[1.85]" : ""}`}>
                {tr(stText.exportFailed, lang)}
              </p>
            )}

            <button
              type="button"
              onClick={() => setLogout({ busy: false, error: false })}
              className="flex min-h-12 w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-[#FFF5F5]"
            >
              <RowIcon icon={LogOut} tone="danger" />
              <span className="min-w-0 flex-1">
                <span className={`block font-bold text-[#B91C1C] ${isMm ? "leading-[1.85]" : ""}`}>
                  {tr(stText.logout, lang)}
                </span>
                <span className={`block text-sm text-body ${isMm ? "leading-[1.85]" : ""}`}>
                  {tr(stText.logoutHint, lang)}
                </span>
              </span>
            </button>

            <button
              type="button"
              data-testid="account-delete-open-btn"
              onClick={() => setDeleteDialog({ input: "", busy: false, error: "" })}
              className="flex min-h-12 w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-[#FFF5F5]"
            >
              <RowIcon icon={Trash2} tone="danger" />
              <span className="min-w-0 flex-1">
                <span className={`block font-bold text-[#B91C1C] ${isMm ? "leading-[1.85]" : ""}`}>
                  {tr(stText.deleteAccountBtn, lang)}
                </span>
                <span className={`block text-sm text-body ${isMm ? "leading-[1.85]" : ""}`}>
                  {tr(stText.deleteAccountHint, lang)}
                </span>
              </span>
            </button>
          </div>
        </section>
      </div>

      {deleteDialog && (
        <Dialog
          data-testid="account-delete-dialog"
          labelledBy="account-delete-title"
          describedBy="account-delete-text"
          onClose={deleteDialog.busy ? undefined : () => setDeleteDialog(null)}
        >
          <form onSubmit={confirmDeleteAccount}>
            <h2 id="account-delete-title" className={`text-xl font-extrabold text-ink ${isMm ? "leading-[1.7]" : ""}`}>
              {tr(stText.deleteAccountTitle, lang)}
            </h2>
            <p id="account-delete-text" className={`mt-3 text-base text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
              {tr(stText.deleteAccountText, lang)}
            </p>

            <div className="mt-5">
              {user?.has_password ? (
                <PasswordField
                  id="account-delete-password"
                  data-testid="account-delete-password"
                  autoComplete="current-password"
                  icon={LockKeyhole}
                  label={tr(stText.deletePasswordLabel, lang)}
                  showLabel={tr(stText.showPassword, lang)}
                  hideLabel={tr(stText.hidePassword, lang)}
                  value={deleteDialog.input}
                  disabled={deleteDialog.busy}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDeleteDialog((prev) => (prev ? { ...prev, input: value, error: "" } : prev));
                  }}
                  data-autofocus
                />
              ) : (
                <div>
                  <label htmlFor="account-delete-confirm" className={`block text-[0.95rem] font-semibold text-ink ${isMm ? "leading-[1.85]" : ""}`}>
                    {tr(stText.deleteConfirmLabel, lang)}
                  </label>
                  <input
                    id="account-delete-confirm"
                    data-testid="account-delete-confirm"
                    type="text"
                    autoComplete="off"
                    placeholder={tr(stText.deleteConfirmPlaceholder, lang)}
                    value={deleteDialog.input}
                    disabled={deleteDialog.busy}
                    onChange={(e) => {
                      const value = e.target.value;
                      setDeleteDialog((prev) => (prev ? { ...prev, input: value, error: "" } : prev));
                    }}
                    data-autofocus
                    className="mt-2 min-h-12 w-full rounded-xl border border-line bg-white px-4 text-[1.0625rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/60 hover:border-brand-300 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 disabled:bg-[#F4F8F6]"
                  />
                </div>
              )}
            </div>

            {deleteDialog.error && (
              <p role="alert" className={`mt-4 rounded-2xl bg-[#FFF5F5] p-3 text-sm font-semibold text-[#B91C1C] ${isMm ? "leading-[1.85]" : ""}`}>
                {deleteDialog.error}
              </p>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setDeleteDialog(null)}
                disabled={deleteDialog.busy}
                className={`${btnSecondary} sm:flex-1`}
              >
                {tr(stText.cancel, lang)}
              </button>
              <button
                type="submit"
                data-testid="account-delete-submit-btn"
                disabled={deleteDialog.busy}
                className={`${dangerBtn} sm:flex-1`}
              >
                {deleteDialog.busy ? (
                  <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 size={20} aria-hidden="true" />
                )}
                {tr(deleteDialog.busy ? stText.deleteDeleting : stText.deleteConfirmBtn, lang)}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {logout && (
        <Dialog labelledBy="logout-title" describedBy="logout-text" onClose={logout.busy ? undefined : () => setLogout(null)}>
          <h2 id="logout-title" className="text-xl font-extrabold text-ink">
            {tr(stText.logoutTitle, lang)}
          </h2>
          <p id="logout-text" className="mt-3 text-lg leading-relaxed text-body">
            {tr(stText.logoutText, lang)}
          </p>
          {logout.error && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#FFF5F5] p-3 text-[#B91C1C]">
              {tr(stText.logoutFailed, lang)}
            </p>
          )}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setLogout(null)}
              disabled={logout.busy}
              className={`${btnSecondary} sm:flex-1`}
              data-autofocus
            >
              {tr(stText.cancel, lang)}
            </button>
            <button
              type="button"
              onClick={confirmLogout}
              disabled={logout.busy}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C62828] px-6 text-[1.0625rem] font-semibold text-white transition-colors duration-200 hover:bg-[#A61F1F] disabled:opacity-70 sm:flex-1"
            >
              {logout.busy ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <LogOut size={20} aria-hidden="true" />}
              {tr(stText.logout, lang)}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
