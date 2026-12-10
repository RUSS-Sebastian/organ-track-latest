import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import api from "../../api/axios";
import { btnPrimary, btnSecondary } from "../landing/styles";
import {
  buildShareUrl,
  copyTextSafe,
  formatCaregiverDigits,
  formatShareDate,
  splitActiveShares,
} from "../caregiver/caregiverLogic";
import {
  CAREGIVER_EXPIRY_DAYS,
  CAREGIVER_LABEL_PRESETS,
  cgText,
  cgTr,
} from "../caregiver/caregiverText";

function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export default function CaregiverShareCard({ lang = "en" }) {
  const isMm = lang === "mm";

  const [state, setState] = useState({
    loading: true,
    error: false,
    shares: [],
    maxActive: 5,
    weeklyTextEn: "",
    weeklyTextMm: "",
  });

  const [weeklyCopyStatus, setWeeklyCopyStatus] = useState("idle"); // idle | copied | error
  const [newLinkCopyStatus, setNewLinkCopyStatus] = useState("idle"); // idle | copied | error
  const [labelInput, setLabelInput] = useState("");
  const [expiresInDays, setExpiresInDays] = useState(30);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createdLink, setCreatedLink] = useState(null); // { id, url, label } | null
  const [revokingId, setRevokingId] = useState(null);
  const [revokeStatus, setRevokeStatus] = useState({ type: "idle", message: "" }); // idle | revoked | error

  const weeklyTimerRef = useRef(null);
  const linkTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (weeklyTimerRef.current) clearTimeout(weeklyTimerRef.current);
      if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
    };
  }, []);

  const loadShares = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: false }));
    api
      .get("/caregiver/shares", { params: { tz: getBrowserTimeZone() } })
      .then((res) => {
        const data = res.data || {};
        setState({
          loading: false,
          error: false,
          shares: Array.isArray(data.shares) ? data.shares : [],
          maxActive: Number(data.max_active) || 5,
          weeklyTextEn: data.weekly_text_en || "",
          weeklyTextMm: data.weekly_text_mm || "",
        });
      })
      .catch(() => {
        setState((prev) => ({ ...prev, loading: false, error: true }));
      });
  }, []);

  useEffect(() => {
    loadShares();
  }, [loadShares]);

  const activeShares = splitActiveShares(state.shares);
  const maxActive = state.maxActive;
  const atLimit = activeShares.length >= maxActive;

  const weeklyText = isMm
    ? state.weeklyTextMm || state.weeklyTextEn
    : state.weeklyTextEn || state.weeklyTextMm;

  const handleCopyWeekly = async () => {
    if (!weeklyText) return;
    const ok = await copyTextSafe(weeklyText);
    if (weeklyTimerRef.current) clearTimeout(weeklyTimerRef.current);
    setWeeklyCopyStatus(ok ? "copied" : "error");
    weeklyTimerRef.current = setTimeout(() => {
      setWeeklyCopyStatus("idle");
    }, 3000);
  };

  const handleCopyCreatedLink = async () => {
    if (!createdLink?.url) return;
    const ok = await copyTextSafe(createdLink.url);
    if (linkTimerRef.current) clearTimeout(linkTimerRef.current);
    setNewLinkCopyStatus(ok ? "copied" : "error");
    linkTimerRef.current = setTimeout(() => {
      setNewLinkCopyStatus("idle");
    }, 3000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (creating || atLimit) return;

    const trimmed = labelInput.trim();
    if (!trimmed) {
      setCreateError(cgTr(cgText.labelRequired, lang));
      return;
    }

    setCreating(true);
    setCreateError("");
    setRevokeStatus({ type: "idle", message: "" });

    try {
      const res = await api.post("/caregiver/shares", {
        label: trimmed,
        expires_in_days: expiresInDays,
      });
      const data = res.data || {};
      const fallbackPath = data.token ? `/caregiver/${data.token}` : "";
      const fullUrl = buildShareUrl(data.share_path || fallbackPath);

      setCreatedLink({
        id: data.share?.id ?? null,
        url: fullUrl,
        label: data.share?.label || trimmed,
      });
      setNewLinkCopyStatus("idle");
      setLabelInput("");

      if (data.share) {
        setState((prev) => ({
          ...prev,
          shares: [data.share, ...prev.shares.filter((s) => s.id !== data.share.id)],
        }));
      } else {
        loadShares();
      }
    } catch (err) {
      if (err?.response?.status === 422) {
        setCreateError(
          cgTr(cgText.limitReached, lang, {
            max: formatCaregiverDigits(maxActive, lang),
          }),
        );
      } else {
        setCreateError(cgTr(cgText.createError, lang));
      }
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (shareId) => {
    if (revokingId !== null) return;
    setRevokingId(shareId);
    setRevokeStatus({ type: "idle", message: "" });

    try {
      await api.delete(`/caregiver/shares/${shareId}`);
      setState((prev) => ({
        ...prev,
        shares: prev.shares.filter((s) => s.id !== shareId),
      }));
      if (createdLink?.id === shareId) {
        setCreatedLink(null);
      }
      setRevokeStatus({ type: "revoked", message: cgTr(cgText.revokedToast, lang) });
    } catch {
      setRevokeStatus({ type: "error", message: cgTr(cgText.revokeError, lang) });
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <section
      aria-labelledby="caregiver-share-title"
      data-testid="caregiver-share-card"
      className="rounded-3xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Users size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="caregiver-share-title"
            className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}
          >
            {cgTr(cgText.cardTitle, lang)}
          </h2>
          <p className={`mt-1 text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
            {cgTr(cgText.cardSubtitle, lang)}
          </p>
        </div>
      </div>

      {state.loading && (
        <div
          aria-hidden="true"
          className="mt-5 animate-pulse space-y-3 motion-reduce:animate-none"
        >
          <div className="h-12 w-full rounded-full bg-[#EEF2F0]" />
          <div className="h-28 w-full rounded-2xl bg-[#F4F8F6]" />
          <div className="h-24 w-full rounded-2xl bg-[#F4F8F6]" />
        </div>
      )}

      {!state.loading && state.error && (
        <div role="alert" className="mt-5 rounded-2xl border border-[#F3C4C4] bg-[#FFF5F5] p-4">
          <p className={`font-semibold text-[#B91C1C] ${isMm ? "leading-[1.85]" : ""}`}>
            {cgTr(cgText.loadError, lang)}
          </p>
          <button
            type="button"
            onClick={loadShares}
            className={`${btnSecondary} mt-3 w-full sm:w-auto`}
          >
            {cgTr(cgText.retryBtn, lang)}
          </button>
        </div>
      )}

      {!state.loading && !state.error && (
        <div className="mt-5 space-y-6">
          {/* 1-tap weekly summary copy */}
          <div className="rounded-2xl border border-line bg-[#F8FBF9] p-4">
            {weeklyText && (
              <div className="mb-3">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
                  {cgTr(cgText.weeklyPreviewLabel, lang)}
                </p>
                <p
                  data-testid="caregiver-weekly-preview"
                  className={`mt-1.5 whitespace-pre-line rounded-xl border border-line bg-white p-3 text-sm text-ink ${
                    isMm ? "leading-[1.85]" : "leading-relaxed"
                  }`}
                >
                  {weeklyText}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="caregiver-copy-weekly-btn"
                onClick={handleCopyWeekly}
                disabled={!weeklyText}
                className={`${btnPrimary} w-full sm:w-auto disabled:opacity-60`}
              >
                {weeklyCopyStatus === "copied" ? (
                  <Check size={19} aria-hidden="true" />
                ) : (
                  <Copy size={19} aria-hidden="true" />
                )}
                <span>{cgTr(cgText.copyWeeklyBtn, lang)}</span>
              </button>

              {weeklyCopyStatus === "copied" && (
                <span
                  role="status"
                  data-testid="caregiver-weekly-copied"
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-900"
                >
                  <Check size={16} aria-hidden="true" />
                  {cgTr(cgText.copiedToast, lang)}
                </span>
              )}
              {weeklyCopyStatus === "error" && (
                <span role="alert" className="text-sm font-semibold text-[#B91C1C]">
                  {cgTr(cgText.copyFailed, lang)}
                </span>
              )}
            </div>
          </div>

          {/* What family sees / never sees */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
              <div className="flex items-center gap-2 font-bold text-brand-900">
                <Eye size={18} className="shrink-0 text-brand-700" aria-hidden="true" />
                <h3 className={isMm ? "leading-[1.6]" : ""}>
                  {cgTr(cgText.canSeeTitle, lang)}
                </h3>
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-ink">
                {cgText.canSeeItems.map((item) => (
                  <li
                    key={item.en}
                    className={`flex items-start gap-2 ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}
                  >
                    <ShieldCheck
                      size={16}
                      className="mt-1 shrink-0 text-brand-700"
                      aria-hidden="true"
                    />
                    <span>{cgTr(item, lang)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-[#F4F8F6] p-4">
              <div className="flex items-center gap-2 font-bold text-ink">
                <EyeOff size={18} className="shrink-0 text-muted" aria-hidden="true" />
                <h3 className={isMm ? "leading-[1.6]" : ""}>
                  {cgTr(cgText.hiddenTitle, lang)}
                </h3>
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-body">
                {cgText.hiddenItems.map((item) => (
                  <li
                    key={item.en}
                    className={`flex items-start gap-2 ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted"
                    />
                    <span>{cgTr(item, lang)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* One-time created link banner */}
          {createdLink && (
            <div
              role="region"
              aria-labelledby="caregiver-new-link-title"
              data-testid="caregiver-new-link-banner"
              className="rounded-2xl border-2 border-brand-500 bg-brand-50 p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <Link2 size={20} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <h3
                    id="caregiver-new-link-title"
                    className={`font-extrabold text-brand-900 ${isMm ? "leading-[1.65]" : ""}`}
                  >
                    {cgTr(cgText.newLinkTitle, lang)}
                  </h3>
                  <p className={`mt-1 text-sm text-brand-900 ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
                    {cgTr(cgText.newLinkHint, lang)}
                  </p>
                </div>
              </div>

              <p className="mt-3 break-all rounded-xl border border-brand-200 bg-white px-3.5 py-2.5 font-mono text-sm text-ink select-all">
                {createdLink.url}
              </p>

              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  data-testid="caregiver-copy-new-link-btn"
                  onClick={handleCopyCreatedLink}
                  className={`${btnPrimary} w-full sm:w-auto`}
                >
                  {newLinkCopyStatus === "copied" ? (
                    <Check size={18} aria-hidden="true" />
                  ) : (
                    <Copy size={18} aria-hidden="true" />
                  )}
                  <span>{cgTr(cgText.copyLinkBtn, lang)}</span>
                </button>

                <a
                  href={createdLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="caregiver-preview-link"
                  className={`${btnSecondary} w-full sm:w-auto`}
                >
                  <ExternalLink size={18} aria-hidden="true" />
                  <span>{cgTr(cgText.openPreviewBtn, lang)}</span>
                </a>

                {newLinkCopyStatus === "copied" && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-900"
                  >
                    <Check size={16} aria-hidden="true" />
                    {cgTr(cgText.copiedToast, lang)}
                  </span>
                )}
                {newLinkCopyStatus === "error" && (
                  <span role="alert" className="text-sm font-semibold text-[#B91C1C]">
                    {cgTr(cgText.copyFailed, lang)}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Create read-only link form */}
          <form onSubmit={handleCreate} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <h3 className={`text-base font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
              {cgTr(cgText.createTitle, lang)}
            </h3>
            <p className={`mt-1 text-sm text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
              {cgTr(cgText.createHint, lang, {
                max: formatCaregiverDigits(maxActive, lang),
              })}
            </p>

            <div className="mt-4">
              <label
                htmlFor="caregiver-share-label"
                className={`block text-sm font-bold text-ink ${isMm ? "leading-[1.7]" : ""}`}
              >
                {cgTr(cgText.labelField, lang)}
              </label>

              <div className="mt-2 flex flex-wrap gap-2">
                {CAREGIVER_LABEL_PRESETS.map((preset) => {
                  const presetText = cgTr(preset, lang);
                  const selected = labelInput.trim() === presetText;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      disabled={creating || atLimit}
                      onClick={() => {
                        setLabelInput(presetText);
                        setCreateError("");
                      }}
                      className={`min-h-12 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${
                        selected
                          ? "border-brand-600 bg-brand-50 text-brand-900"
                          : "border-line bg-white text-ink hover:border-brand-300"
                      }`}
                    >
                      {presetText}
                    </button>
                  );
                })}
              </div>

              <input
                id="caregiver-share-label"
                data-testid="caregiver-label-input"
                type="text"
                maxLength={60}
                value={labelInput}
                disabled={creating || atLimit}
                onChange={(e) => {
                  setLabelInput(e.target.value);
                  if (createError) setCreateError("");
                }}
                placeholder={cgTr(cgText.labelPlaceholder, lang)}
                className="mt-3 min-h-12 w-full rounded-2xl border-2 border-line bg-white px-4 py-2.5 text-base text-ink placeholder:text-muted focus:border-brand-600 focus:outline-none disabled:bg-[#F4F8F6]"
              />
            </div>

            <div className="mt-4">
              <p
                id="caregiver-expiry-label"
                className={`text-sm font-bold text-ink ${isMm ? "leading-[1.7]" : ""}`}
              >
                {cgTr(cgText.expiryField, lang)}
              </p>
              <div
                role="group"
                aria-labelledby="caregiver-expiry-label"
                className="mt-2 grid grid-cols-3 gap-2.5"
              >
                {CAREGIVER_EXPIRY_DAYS.map((days) => {
                  const selected = expiresInDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      aria-pressed={selected}
                      disabled={creating || atLimit}
                      onClick={() => setExpiresInDays(days)}
                      className={`min-h-12 rounded-2xl border-2 px-3 py-2 text-center text-sm font-bold transition-colors disabled:opacity-50 ${
                        selected
                          ? "border-brand-600 bg-brand-50 text-brand-900"
                          : "border-line bg-white text-ink hover:border-brand-300"
                      }`}
                    >
                      {cgTr(cgText.expiryDays, lang, {
                        days: formatCaregiverDigits(days, lang),
                      })}
                    </button>
                  );
                })}
              </div>
            </div>

            {atLimit && (
              <p
                role="note"
                className={`mt-4 rounded-2xl border border-[#F2D57E] bg-[#FFF8E6] px-3.5 py-2.5 text-sm font-semibold text-[#7A5200] ${
                  isMm ? "leading-[1.85]" : ""
                }`}
              >
                {cgTr(cgText.limitReached, lang, {
                  max: formatCaregiverDigits(maxActive, lang),
                })}
              </p>
            )}

            {createError && (
              <p
                role="alert"
                className={`mt-4 rounded-2xl bg-[#FFF5F5] px-3.5 py-2.5 text-sm font-semibold text-[#B91C1C] ${
                  isMm ? "leading-[1.85]" : ""
                }`}
              >
                {createError}
              </p>
            )}

            <div className="mt-4">
              <button
                type="submit"
                data-testid="caregiver-create-link-btn"
                disabled={creating || atLimit}
                className={`${btnPrimary} w-full sm:w-auto disabled:opacity-60`}
              >
                {creating ? (
                  <Loader2 size={19} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Link2 size={19} aria-hidden="true" />
                )}
                <span>{cgTr(creating ? cgText.creatingBtn : cgText.createBtn, lang)}</span>
              </button>
            </div>
          </form>

          {/* Active links list */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={`text-base font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                {cgTr(cgText.activeLinksTitle, lang, {
                  count: formatCaregiverDigits(activeShares.length, lang),
                  max: formatCaregiverDigits(maxActive, lang),
                })}
              </h3>
              {revokeStatus.type === "revoked" && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700"
                >
                  <Check size={16} aria-hidden="true" />
                  {revokeStatus.message}
                </span>
              )}
            </div>

            {revokeStatus.type === "error" && (
              <p
                role="alert"
                className={`mt-2 rounded-2xl bg-[#FFF5F5] px-3.5 py-2.5 text-sm font-semibold text-[#B91C1C] ${
                  isMm ? "leading-[1.85]" : ""
                }`}
              >
                {revokeStatus.message}
              </p>
            )}

            {activeShares.length === 0 ? (
              <p
                className={`mt-2.5 rounded-2xl border border-dashed border-line bg-[#FAFDFB] px-4 py-4 text-sm text-muted ${
                  isMm ? "leading-[1.85]" : ""
                }`}
              >
                {cgTr(cgText.noActiveLinks, lang)}
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {activeShares.map((share) => {
                  const isRevoking = revokingId === share.id;
                  return (
                    <li
                      key={share.id}
                      data-testid={`caregiver-share-item-${share.id}`}
                      className="flex flex-col gap-3 rounded-2xl border border-line bg-[#FAFDFB] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <p className={`truncate font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                          {share.label}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-body">
                          <span>
                            {cgTr(cgText.expiresOn, lang, {
                              date: formatShareDate(share.expires_at, lang),
                            })}
                          </span>
                          <span>
                            {share.last_viewed_at
                              ? cgTr(cgText.lastViewed, lang, {
                                  date: formatShareDate(share.last_viewed_at, lang),
                                })
                              : cgTr(cgText.notViewedYet, lang)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`caregiver-revoke-btn-${share.id}`}
                        disabled={revokingId !== null}
                        onClick={() => handleRevoke(share.id)}
                        className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#F3C4C4] bg-white px-5 py-2 text-sm font-bold text-[#B91C1C] transition-colors hover:bg-[#FFF5F5] disabled:opacity-60 sm:w-auto"
                      >
                        {isRevoking ? (
                          <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 size={17} aria-hidden="true" />
                        )}
                        <span>{cgTr(isRevoking ? cgText.revokingBtn : cgText.revokeBtn, lang)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
