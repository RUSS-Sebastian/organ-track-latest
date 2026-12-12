import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CircleHelp, Eye, EyeOff, LockOpen, ShieldCheck, X } from "lucide-react";
import { btnPrimary, btnSecondary } from "../landing/styles";
import { ciText, t as ciT } from "./checkinV3Text";

/**
 * Interactive Before/After sample card shown inside the Privacy Shield help modal.
 * Gently alternates between Visible (Off) and Hidden (On) unless the user picks
 * a tab manually or prefers reduced motion.
 */
function PrivacySamplePreview({ lang }) {
  const isMm = lang === "mm";
  const [previewMasked, setPreviewMasked] = useState(true);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (manual) return undefined;
    if (typeof window === "undefined") return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return undefined;
    const id = window.setInterval(() => {
      setPreviewMasked((prev) => !prev);
    }, 3200);
    return () => window.clearInterval(id);
  }, [manual]);

  const choose = (masked) => {
    setManual(true);
    setPreviewMasked(masked);
  };

  const leading = isMm ? "leading-[1.8]" : "leading-snug";

  return (
    <div className="mt-4 rounded-2xl border border-line bg-[#F6FAF7] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand-800">
          {ciT(ciText.privacySampleHeading, lang)}
        </p>
        <div
          role="tablist"
          aria-label={ciT(ciText.privacySampleTabsAria, lang)}
          className="inline-flex rounded-full border border-line bg-white p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!previewMasked}
            onClick={() => choose(false)}
            className={`min-h-9 rounded-full px-3 text-xs font-bold transition-colors ${
              !previewMasked ? "bg-ink text-white" : "text-body hover:text-ink"
            }`}
          >
            {ciT(ciText.privacyOff, lang)}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewMasked}
            onClick={() => choose(true)}
            className={`min-h-9 rounded-full px-3 text-xs font-bold transition-colors ${
              previewMasked ? "bg-brand-700 text-white" : "text-body hover:text-ink"
            }`}
          >
            {ciT(ciText.privacyOn, lang)}
          </button>
        </div>
      </div>

      {/* Animated preview card */}
      <div
        className={`mt-3 rounded-2xl border-2 bg-white p-3.5 transition-colors duration-500 motion-reduce:transition-none ${
          previewMasked ? "border-brand-500 shadow-[0_8px_24px_-16px_rgba(11,122,62,0.55)]" : "border-line"
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-line">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors duration-300 motion-reduce:transition-none ${
              previewMasked ? "bg-brand-100 text-brand-900" : "bg-[#EEF2F0] text-body"
            }`}
          >
            {previewMasked ? (
              <EyeOff size={13} aria-hidden="true" />
            ) : (
              <Eye size={13} aria-hidden="true" />
            )}
            {ciT(previewMasked ? ciText.privacySampleStateOn : ciText.privacySampleStateOff, lang)}
          </span>
          <button
            type="button"
            onClick={() => choose(!previewMasked)}
            className="text-xs font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900"
          >
            {ciT(previewMasked ? ciText.privacySampleTryOff : ciText.privacySampleTryOn, lang)}
          </button>
        </div>

        {/* Sample Row 1: Sensitive habit */}
        <div className="relative mt-3 min-h-[3.75rem]">
          <div
            aria-hidden={previewMasked}
            className={`transition-all duration-500 motion-reduce:transition-none ${
              previewMasked
                ? "pointer-events-none absolute inset-0 translate-y-1 opacity-0"
                : "relative translate-y-0 opacity-100"
            }`}
          >
            <div className="flex items-start gap-2.5 rounded-xl bg-[#FFFBEB] px-3 py-2.5 border border-[#F2D57E]">
              <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C98A00]" />
              <div className="min-w-0">
                <p className={`text-sm font-bold text-ink ${leading}`}>
                  {ciT(ciText.privacySampleHabitVisible, lang)}
                </p>
                <p className={`text-xs text-body ${leading}`}>
                  {ciT(ciText.privacySampleHabitSub, lang)}
                </p>
              </div>
            </div>
          </div>

          <div
            aria-hidden={!previewMasked}
            className={`transition-all duration-500 motion-reduce:transition-none ${
              previewMasked
                ? "relative translate-y-0 opacity-100"
                : "pointer-events-none absolute inset-0 -translate-y-1 opacity-0"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-50/70 px-3 py-2.5 border border-brand-200">
              <div className="flex items-center gap-2 min-w-0">
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#C98A00]" />
                <p className={`text-sm font-bold text-ink ${leading}`}>
                  {ciT(ciText.privacySampleHabitHidden, lang)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-brand-300 bg-white px-2.5 py-1 text-xs font-semibold text-brand-700">
                <Eye size={13} aria-hidden="true" />
                {ciT(ciText.privacySampleTapBadge, lang)}
              </span>
            </div>
          </div>
        </div>

        {/* Sample Row 2: Private sign / question */}
        <div className="relative mt-2.5 min-h-[3.5rem]">
          <div
            aria-hidden={previewMasked}
            className={`transition-all duration-500 motion-reduce:transition-none ${
              previewMasked
                ? "pointer-events-none absolute inset-0 translate-y-1 opacity-0"
                : "relative translate-y-0 opacity-100"
            }`}
          >
            <div className="rounded-xl border border-line bg-[#FAFDFB] px-3 py-2.5">
              <p className={`text-sm font-bold text-ink ${leading}`}>
                {ciT(ciText.privacySampleSignVisible, lang)}
              </p>
            </div>
          </div>

          <div
            aria-hidden={!previewMasked}
            className={`transition-all duration-500 motion-reduce:transition-none ${
              previewMasked
                ? "relative translate-y-0 opacity-100"
                : "pointer-events-none absolute inset-0 -translate-y-1 opacity-0"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-200 bg-brand-50/70 px-3 py-2.5">
              <p className={`text-sm font-bold text-ink ${leading}`}>
                {ciT(ciText.privacySampleSignHidden, lang)}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-brand-300 bg-white px-2.5 py-1 text-xs font-semibold text-brand-700">
                <Eye size={13} aria-hidden="true" />
                {ciT(ciText.privacySampleTapBadge, lang)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Accessible modal explaining Privacy Shield with a live Before/After sample.
 */
export function PrivacyMaskHelpModal({ open, onClose, lang, maskOn, onToggleMask }) {
  const panelRef = useRef(null);
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";

  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    const target = panelRef.current?.querySelector("[data-autofocus]") ?? panelRef.current;
    target?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (prevFocus && typeof prevFocus.focus === "function") prevFocus.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      data-lang={lang}
      className="app-dialog fixed inset-0 z-50 grid place-items-center bg-[#0f2d22]/45 p-3 backdrop-blur-sm motion-safe:animate-[splash-in_0.2s_ease-out_both] sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-help-title"
        aria-describedby="privacy-help-desc"
        data-testid="privacy-help-modal"
        tabIndex={-1}
        className="no-scrollbar max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 font-display shadow-[0_30px_80px_-30px_rgba(15,45,34,0.6)] outline-none sm:p-7"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <ShieldCheck size={24} aria-hidden="true" />
            </span>
            <h2
              id="privacy-help-title"
              className={`text-xl font-extrabold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}
            >
              {ciT(ciText.privacyHelpTitle, lang)}
            </h2>
          </div>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            aria-label={ciT(ciText.privacyHelpClose, lang)}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-body transition-colors hover:bg-brand-50 hover:text-ink"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <p id="privacy-help-desc" className={`mt-3 text-base text-body ${leading}`}>
          {ciT(ciText.privacyHelpIntro, lang)}
        </p>

        <PrivacySamplePreview lang={lang} />

        <ul className={`mt-4 space-y-2 text-sm text-body ${leading}`}>
          <li className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
            <span>{ciT(ciText.privacyHelpBulletCheckin, lang)}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
            <span>{ciT(ciText.privacyHelpBulletPages, lang)}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <LockOpen size={16} className="mt-1 shrink-0 text-muted" aria-hidden="true" />
            <span>{ciT(ciText.privacyHelpBulletNotLock, lang)}</span>
          </li>
        </ul>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            data-testid="privacy-help-toggle-btn"
            onClick={() => {
              onToggleMask(!maskOn);
              onClose();
            }}
            className={`${btnPrimary} w-full sm:flex-1`}
          >
            {maskOn ? <Eye size={19} aria-hidden="true" /> : <EyeOff size={19} aria-hidden="true" />}
            {ciT(maskOn ? ciText.privacyHelpTurnOff : ciText.privacyHelpTurnOn, lang)}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`${btnSecondary} w-full sm:w-auto`}
          >
            {ciT(ciText.privacyHelpDone, lang)}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Shared Privacy Shield ON/OFF switch pill, with an optional `?` help button
 * that opens the animated Before/After explanation modal.
 */
export default function PrivacyMaskToggle({
  maskOn,
  onToggle,
  lang,
  showHelp = false,
  showActiveHint = false,
  compact = false,
}) {
  const [helpOpen, setHelpOpen] = useState(false);
  const isMm = lang === "mm";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={maskOn}
          data-testid="privacy-mask-toggle"
          onClick={() => onToggle(!maskOn)}
          className={`inline-flex min-h-12 items-center gap-2.5 rounded-full border-2 px-4 py-2 text-left font-semibold transition-colors duration-200 ${
            compact ? "text-sm" : "text-[0.95rem]"
          } ${
            maskOn
              ? "border-brand-600 bg-brand-50 text-brand-900 hover:bg-brand-100/70"
              : "border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50/50"
          }`}
        >
          {maskOn ? (
            <EyeOff size={19} className="shrink-0 text-brand-700" aria-hidden="true" />
          ) : (
            <Eye size={19} className="shrink-0 text-muted" aria-hidden="true" />
          )}
          <span className={isMm ? "leading-[1.6]" : "leading-snug"}>
            {ciT(ciText.privacyLabel, lang)}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors ${
              maskOn ? "bg-brand-700 text-white" : "bg-[#E9F0EC] text-body"
            }`}
          >
            {ciT(maskOn ? ciText.privacyOn : ciText.privacyOff, lang)}
          </span>
        </button>

        {showHelp && (
          <button
            type="button"
            data-testid="privacy-help-btn"
            onClick={() => setHelpOpen(true)}
            aria-label={ciT(ciText.privacyHelpAria, lang)}
            title={ciT(ciText.privacyHelpAria, lang)}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-white text-body transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
          >
            <CircleHelp size={21} aria-hidden="true" />
          </button>
        )}
      </div>

      {showActiveHint && maskOn && (
        <p
          role="status"
          className={`mt-2 max-w-xl text-sm text-brand-900 ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}
        >
          {ciT(ciText.privacyActiveHint, lang)}
        </p>
      )}

      {showHelp && (
        <PrivacyMaskHelpModal
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          lang={lang}
          maskOn={maskOn}
          onToggleMask={onToggle}
        />
      )}
    </div>
  );
}
