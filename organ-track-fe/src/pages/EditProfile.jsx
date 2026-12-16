import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Circle,
  CircleCheck,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  Mars,
  RotateCcw,
  ShieldCheck,
  UserRound,
  Venus,
  WifiOff,
} from "lucide-react";
import api from "../api/axios";
import { useUser } from "../context/UserContext";
import { UserAvatar } from "../components/app/AppNav";
import GoogleBadge from "../components/auth/GoogleBadge";
import { FieldError, FormAlert, PasswordField, TextField } from "../components/auth/FormControls";
import { PASSWORD_RULES, registerText } from "../components/auth/authText";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { tr } from "../components/questions/questionsText";
import { PHOTO_MAX_BYTES, PHOTO_TYPES, pText } from "../components/settings/profileText";
import { mapPasswordApiError, validatePasswordForm } from "../components/settings/passwordValidation";
import { resizeAvatarFile } from "../utils/resizeAvatarImage";

const card = "rounded-3xl border border-line bg-white p-5 sm:p-7";
const EMPTY_PHOTO = { file: null, preview: null, error: "" };
const EMPTY_PW = { current: "", password: "", confirm: "" };

/** /EditProfile: photo, name, gender and (separately) password update. */
export default function EditProfile() {
  const navigate = useNavigate();
  const { user, refreshUser, updateUser } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const authLang = lang === "mm" ? "my" : "en"; // sign-up texts use en / my
  const isMm = lang === "mm";
  const canChangePassword = user?.has_password !== false; // Google-only accounts have no password
  const fileRef = useRef(null);

  const [load, setLoad] = useState({ status: "loading", profile: null });
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState({ name: "", gender: "" });
  const [photo, setPhoto] = useState(EMPTY_PHOTO);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", message: null }); // idle | saving | saved | error | info

  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState(EMPTY_PW);
  const [pwErrors, setPwErrors] = useState({});
  const [pwStatus, setPwStatus] = useState({ state: "idle", message: null }); // idle | saving | saved | error

  useEffect(() => {
    let cancelled = false;
    api
      .get("/profile")
      .then((res) => {
        if (cancelled) return;
        const p = res.data ?? {};
        setLoad({ status: "ready", profile: { name: p.name ?? "", email: p.email ?? "", gender: p.gender ?? "", image: p.image ?? null } });
        setForm({ name: p.name ?? "", gender: p.gender ?? "" });
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error", profile: null });
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const profile = load.profile;
  const ruleResults = PASSWORD_RULES.map(([key, test]) => [key, test(pw.password)]);
  const detailsChanged = profile && (form.name.trim() !== profile.name || form.gender !== profile.gender);
  const busy = status.state === "saving";
  const pwBusy = pwStatus.state === "saving";

  const clearStatus = () => status.state !== "saving" && status.state !== "idle" && setStatus({ state: "idle", message: null });
  const clearPwStatus = () => pwStatus.state !== "saving" && pwStatus.state !== "idle" && setPwStatus({ state: "idle", message: null });

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    clearStatus();
    if (!PHOTO_TYPES.includes(file.type)) {
      setPhoto({ ...EMPTY_PHOTO, error: tr(pText.photoType, lang) });
      return;
    }
    if (file.size > PHOTO_MAX_BYTES) {
      setPhoto({ ...EMPTY_PHOTO, error: tr(pText.photoSize, lang) });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setPhoto({ file, preview: reader.result, error: "" });
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = tr(pText.nameRequired, lang);
    return errs;
  };

  const save = async (e) => {
    e.preventDefault();
    if (busy || !profile) return;
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus({ state: "error", message: tr(pText.fixErrors, lang) });
      return;
    }
    if (!detailsChanged && !photo.file) {
      setStatus({ state: "info", message: tr(pText.noChanges, lang) });
      return;
    }

    setStatus({ state: "saving", message: null });
    let photoSaved = false;
    let savedImageUrl = null;
    try {
      if (photo.file) {
        const uploadFile = await resizeAvatarFile(photo.file);
        const data = new FormData();
        data.append("image", uploadFile);
        const imgRes = await api.post("/profile/image", data);
        savedImageUrl = imgRes?.data?.image ?? photo.preview;
        photoSaved = true;
      }
      if (detailsChanged) {
        await api.put("/profile", {
          name: form.name.trim(),
          gender: form.gender,
        });
      }
      const nextName = form.name.trim();
      setLoad((l) => ({
        ...l,
        profile: { ...l.profile, name: nextName, gender: form.gender, image: savedImageUrl ?? l.profile.image },
      }));
      updateUser({
        name: nextName,
        gender: form.gender,
        ...(savedImageUrl ? { image: savedImageUrl } : {}),
      });
      setForm((f) => ({ ...f, name: nextName }));
      setPhoto(EMPTY_PHOTO);
      setStatus({ state: "saved", message: tr(pText.saved, lang) });
      refreshUser(); // sidebar name, avatar and gender organ update without a reload
    } catch (err) {
      const fields = err?.response?.data?.messages ?? {};
      const next = {};
      if (fields.name) next.name = tr(pText.nameRequired, lang);
      if (fields.image) setPhoto((p) => ({ ...p, error: tr(pText.photoType, lang) }));
      setErrors(next);
      if (photoSaved) {
        setLoad((l) => ({ ...l, profile: { ...l.profile, image: savedImageUrl ?? l.profile.image } }));
        if (savedImageUrl) updateUser({ image: savedImageUrl });
        setPhoto(EMPTY_PHOTO);
        refreshUser();
      }
      const message = Object.keys(fields).length
        ? tr(pText.fixErrors, lang)
        : photoSaved
          ? tr(pText.photoSavedOnly, lang)
          : tr(pText.saveFailed, lang);
      setStatus({ state: "error", message });
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pwBusy) return;

    const rawErrs = validatePasswordForm(pw);
    if (Object.keys(rawErrs).length) {
      const translated = {};
      for (const [field, key] of Object.entries(rawErrs)) {
        translated[field] = tr(pText[key], lang);
      }
      setPwErrors(translated);
      setPwStatus({ state: "error", message: tr(pText.fixErrors, lang) });
      return;
    }

    setPwErrors({});
    setPwStatus({ state: "saving", message: null });
    try {
      await api.put("/profile/password", {
        current_password: pw.current,
        password: pw.password,
        password_confirmation: pw.confirm,
      });
      setPw(EMPTY_PW);
      setPwErrors({});
      setPwOpen(false);
      setPwStatus({ state: "saved", message: tr(pText.passwordSaved, lang) });
    } catch (err) {
      const { fields, bannerKey } = mapPasswordApiError(err);
      const translated = {};
      for (const [field, key] of Object.entries(fields)) {
        translated[field] = tr(pText[key], lang);
      }
      setPwErrors(translated);
      setPwStatus({ state: "error", message: tr(pText[bannerKey], lang) });
    }
  };

  const genderOptions = [
    { value: "male", label: tr(pText.male, lang), icon: Mars, tint: "text-sky-brand" },
    { value: "female", label: tr(pText.female, lang), icon: Venus, tint: "text-[#b4235a]" },
  ];

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[760px] font-display">
      <button
        type="button"
        onClick={() => navigate("/settings")}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
      >
        <ArrowLeft size={20} aria-hidden="true" />
        {tr(pText.back, lang)}
      </button>

      <header className="mt-6">
        <h1
          className={`font-extrabold text-ink ${isMm ? "text-[1.65rem] leading-[1.55]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"
            }`}
        >
          {tr(pText.title, lang)}
        </h1>
        <p className="mt-2 text-lg leading-relaxed text-body">{tr(canChangePassword ? pText.subtitle : pText.subtitleGoogle, lang)}</p>
      </header>

      <div className="mt-8">
        {load.status === "loading" && (
          <>
            <p className="sr-only" role="status">
              {tr(pText.loading, lang)}
            </p>
            <div aria-hidden="true" className="space-y-5 animate-pulse motion-reduce:animate-none">
              <div className="h-40 rounded-3xl bg-white" />
              <div className="h-80 rounded-3xl bg-white" />
            </div>
          </>
        )}

        {load.status === "error" && (
          <div role="alert" className="rounded-3xl border border-line bg-white p-8 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
              <WifiOff size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-ink">{tr(pText.loadError, lang)}</h2>
            <button
              type="button"
              onClick={() => {
                setLoad({ status: "loading", profile: null });
                setReloadKey((k) => k + 1);
              }}
              className={`${btnSecondary} mt-6`}
            >
              <RotateCcw size={20} aria-hidden="true" />
              {tr(pText.retry, lang)}
            </button>
          </div>
        )}

        {load.status === "ready" && profile && (
          <>
            <form onSubmit={save} noValidate className="space-y-5">
              {/* Photo */}
              <section aria-labelledby="photo-title" className={card}>
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                  <UserAvatar user={{ name: form.name || profile.name }} src={photo.preview ?? profile.image} size="xl" />
                  <div className="min-w-0 flex-1">
                    <h2 id="photo-title" className="text-lg font-bold text-ink">
                      {tr(pText.photoTitle, lang)}
                    </h2>
                    <p id="photo-hint" className="mt-1 text-body">
                      {tr(pText.photoHint, lang)}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        aria-describedby="photo-hint"
                        className={btnSecondary}
                        disabled={busy}
                      >
                        <Camera size={20} aria-hidden="true" />
                        {tr(pText.choosePhoto, lang)}
                      </button>
                      {photo.file && (
                        <button
                          type="button"
                          onClick={() => setPhoto(EMPTY_PHOTO)}
                          className="inline-flex min-h-12 items-center rounded-full px-4 font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                          disabled={busy}
                        >
                          {tr(pText.undoPhoto, lang)}
                        </button>
                      )}
                    </div>
                    <input
                      ref={fileRef}
                      type="file"
                      accept={PHOTO_TYPES.join(",")}
                      onChange={pickPhoto}
                      className="hidden"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    {photo.file && <p className="mt-3 text-sm font-semibold text-brand-800">{tr(pText.newPhoto, lang)}</p>}
                    <FieldError id="photo-error">{photo.error}</FieldError>
                  </div>
                </div>
              </section>

              {/* Details */}
              <section aria-labelledby="details-title" className={`${card} space-y-6`}>
                <h2 id="details-title" className="text-lg font-bold text-ink">
                  {tr(pText.detailsTitle, lang)}
                </h2>
                <TextField
                  id="name"
                  name="name"
                  label={tr(pText.name, lang)}
                  icon={UserRound}
                  autoComplete="name"
                  maxLength={255}
                  value={form.name}
                  error={errors.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }));
                    if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                    clearStatus();
                  }}
                />
                <TextField
                  id="email"
                  label={tr(pText.email, lang)}
                  icon={Mail}
                  value={profile.email}
                  hint={tr(pText.emailHint, lang)}
                  readOnly
                  aria-readonly="true"
                  className="h-[52px] w-full cursor-not-allowed rounded-xl border border-line bg-[#F4F8F6] pl-11 pr-4 text-[1.0625rem] text-body outline-none"
                />
                {user?.google_connected && <GoogleBadge label={tr(pText.googleConnected, lang)} className="-mt-3" />}
                <fieldset aria-describedby="gender-hint">
                  <legend className="text-[0.95rem] font-semibold text-ink">{tr(pText.gender, lang)}</legend>
                  <p id="gender-hint" className="mt-1 text-sm text-muted">
                    {tr(pText.genderHint, lang)}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {genderOptions.map((option) => {
                      const Icon = option.icon;
                      return (
                        <label
                          key={option.value}
                          className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-line bg-white px-4 text-[1.0625rem] font-semibold text-ink transition-colors hover:border-brand-300 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100"
                        >
                          <input
                            type="radio"
                            name="gender"
                            value={option.value}
                            checked={form.gender === option.value}
                            onChange={() => {
                              setForm((f) => ({ ...f, gender: option.value }));
                              clearStatus();
                            }}
                            className="sr-only"
                          />
                          <Icon size={22} className={option.tint} aria-hidden="true" />
                          {option.label}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </section>

              {/* Profile result + actions */}
              <div aria-live="polite">
                {status.message && status.state === "info" && (
                  <p className="rounded-2xl border border-line bg-white p-4 font-medium text-body">{status.message}</p>
                )}
                {status.message && status.state !== "info" && (
                  <FormAlert tone={status.state === "saved" ? "success" : "error"}>{status.message}</FormAlert>
                )}
              </div>
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => navigate("/settings")} disabled={busy} className={btnSecondary}>
                  {tr(pText.cancel, lang)}
                </button>
                <button type="submit" disabled={busy} className={`${btnPrimary} disabled:opacity-70 sm:min-w-48`}>
                  {busy && <Loader2 size={20} className="animate-spin" aria-hidden="true" />}
                  {busy ? tr(pText.saving, lang) : tr(pText.save, lang)}
                </button>
              </div>
            </form>

            {/* Password (separate form, not offered to Google-only accounts) */}
            {canChangePassword && (
              <section aria-labelledby="password-title" className={`${card} mt-5`}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <KeyRound size={20} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 id="password-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                        {tr(pText.passwordTitle, lang)}
                      </h2>
                      {!pwOpen && (
                        <p className={`mt-1 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
                          {tr(pText.passwordIntro, lang)}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-expanded={pwOpen}
                    aria-controls="password-fields"
                    onClick={() => {
                      const nextOpen = !pwOpen;
                      setPwOpen(nextOpen);
                      setPw(EMPTY_PW);
                      setPwErrors({});
                      clearPwStatus();
                      if (nextOpen) {
                        requestAnimationFrame(() => document.getElementById("current-password")?.focus());
                      }
                    }}
                    className={`${btnSecondary} w-full sm:w-auto`}
                    disabled={pwBusy}
                  >
                    {pwOpen ? tr(pText.keepPassword, lang) : tr(pText.changePassword, lang)}
                  </button>
                </div>

                {!pwOpen && pwStatus.message && pwStatus.state === "saved" && (
                  <div aria-live="polite" className="mt-5">
                    <FormAlert tone="success">{pwStatus.message}</FormAlert>
                  </div>
                )}

                {pwOpen && (
                  <form id="password-fields" onSubmit={savePassword} noValidate className="mt-6 space-y-5 border-t border-line pt-6">
                    <PasswordField
                      id="current-password"
                      name="current-password"
                      autoComplete="current-password"
                      label={tr(pText.currentPassword, lang)}
                      icon={KeyRound}
                      value={pw.current}
                      error={pwErrors.current}
                      showLabel={tr(pText.showPassword, lang)}
                      hideLabel={tr(pText.hidePassword, lang)}
                      onChange={(e) => {
                        setPw((p) => ({ ...p, current: e.target.value }));
                        if (pwErrors.current) setPwErrors((x) => ({ ...x, current: undefined }));
                        clearPwStatus();
                      }}
                    />

                    <div>
                      <PasswordField
                        id="new-password"
                        name="new-password"
                        autoComplete="new-password"
                        label={tr(pText.newPassword, lang)}
                        icon={LockKeyhole}
                        value={pw.password}
                        error={pwErrors.password}
                        describedBy="password-rules"
                        showLabel={tr(pText.showPassword, lang)}
                        hideLabel={tr(pText.hidePassword, lang)}
                        onChange={(e) => {
                          setPw((p) => ({ ...p, password: e.target.value }));
                          if (pwErrors.password) setPwErrors((x) => ({ ...x, password: undefined }));
                          clearPwStatus();
                        }}
                      />
                      {/* Same live checklist and rules as sign-up */}
                      <div id="password-rules" className="mt-3 rounded-2xl border border-line bg-brand-50/60 p-4">
                        <p className="text-sm font-semibold text-ink">{registerText.rulesTitle[authLang]}</p>
                        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                          {ruleResults.map(([key, ok]) => (
                            <li key={key} className={`flex items-center gap-2 text-sm ${ok ? "font-semibold text-brand-800" : "text-body"}`}>
                              {ok ? (
                                <CircleCheck size={18} className="shrink-0 text-brand-600" aria-hidden="true" />
                              ) : (
                                <Circle size={18} className="shrink-0 text-muted/60" aria-hidden="true" />
                              )}
                              <span>
                                {registerText.rules[key][authLang]}
                                <span className="sr-only">
                                  {" "}
                                  ({ok ? registerText.ruleMet[authLang] : registerText.ruleNotMet[authLang]})
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <PasswordField
                      id="confirm-password"
                      name="confirm-password"
                      autoComplete="new-password"
                      label={tr(pText.confirmPassword, lang)}
                      icon={ShieldCheck}
                      value={pw.confirm}
                      error={pwErrors.confirm}
                      showLabel={tr(pText.showPassword, lang)}
                      hideLabel={tr(pText.hidePassword, lang)}
                      onChange={(e) => {
                        setPw((p) => ({ ...p, confirm: e.target.value }));
                        if (pwErrors.confirm) setPwErrors((x) => ({ ...x, confirm: undefined }));
                        clearPwStatus();
                      }}
                    />

                    <p className={`rounded-2xl bg-[#FFFAEB] p-3.5 text-sm text-[#7A5200] ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
                      {tr(pText.otherDevices, lang)}
                    </p>

                    <div aria-live="polite">
                      {pwStatus.message && (
                        <FormAlert tone={pwStatus.state === "saved" ? "success" : "error"}>{pwStatus.message}</FormAlert>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button type="submit" disabled={pwBusy} className={`${btnPrimary} w-full disabled:opacity-70 sm:w-auto sm:min-w-52`}>
                        {pwBusy && <Loader2 size={20} className="animate-spin" aria-hidden="true" />}
                        {pwBusy ? tr(pText.updatingPassword, lang) : tr(pText.updatePassword, lang)}
                      </button>
                    </div>
                  </form>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
