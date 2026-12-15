import { Fragment, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Loader2,
  Phone,
  RotateCcw,
  Siren,
  Stethoscope,
  Trash2,
  WifiOff,
} from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { formatNumber } from "../components/landing/content";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import usePrivacyMask, { useMaskRevealMap } from "../components/checkin/usePrivacyMask";
import { organVisual } from "../components/questions/organVisuals";
import { ConfirmDialog, HistoryRow, HistorySkeleton, RenameDialog } from "../components/symptoms/SymptomParts";
import { tr } from "../components/questions/questionsText";
import { sText } from "../components/symptoms/symptomText";
import { normalizeUiLang, shouldMaskSensitive, urgencyMeta } from "../components/symptoms/symptomCheckV2Logic";
import { formatCheckDateTime, v2Text, v2Tr } from "../components/symptoms/symptomCheckV2Text";
import { eText, eTr } from "../components/emergency/emergencyText";
import { EMERGENCY_HELP_ENABLED } from "../utils/featureFlags";

const PER_PAGE = 10;

/** /track: Symptom Check v2 Hub + collapsed read-only archive of older v1 reports. */
export default function TrackSyms() {
  const navigate = useNavigate();
  const { user } = useUser();
  const lang = normalizeUiLang(user?.language_preference);
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const [maskOn, setMaskOn] = usePrivacyMask();
  const [revealed, reveal] = useMaskRevealMap(maskOn);

  // v2 History state
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [checks, setChecks] = useState({ status: "loading", items: [], totalPages: 0, key: null });
  const [sawBusyId, setSawBusyId] = useState(null);
  const [sawError, setSawError] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Collapsed legacy v1 archive state (lazy loaded only when user opens it)
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archivePage, setArchivePage] = useState(1);
  const [archiveReloadKey, setArchiveReloadKey] = useState(0);
  const [archive, setArchive] = useState({ status: "idle", items: [], totalPages: 0, key: null });
  const [archiveDialog, setArchiveDialog] = useState(null);

  const historyKey = `${page}:${reloadKey}`;
  const archiveKey = `${archivePage}:${archiveReloadKey}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${page}:${reloadKey}`;
    axios
      .get("/symptom-checks", { params: { page, perPage: PER_PAGE } })
      .then((res) => {
        if (cancelled) return;
        const items = Array.isArray(res.data?.data) ? res.data.data : [];
        const totalPages = res.data?.pagination?.totalPages ?? 1;
        if (items.length === 0 && page > 1) {
          setPage(Math.max(1, Math.min(page - 1, totalPages)));
          return;
        }
        setChecks({ status: "ready", items, totalPages, key });
      })
      .catch(() => {
        if (!cancelled) setChecks({ status: "error", items: [], totalPages: 0, key });
      });
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  useEffect(() => {
    if (!archiveOpen) return undefined;
    let cancelled = false;
    const key = `${archivePage}:${archiveReloadKey}`;
    setArchive((prev) => ({ ...prev, status: "loading" }));
    axios
      .get("/tracks", { params: { page: archivePage, perPage: PER_PAGE } })
      .then((res) => {
        if (cancelled) return;
        const items = Array.isArray(res.data?.data) ? res.data.data : [];
        const totalPages = res.data?.pagination?.totalPages ?? 1;
        if (items.length === 0 && archivePage > 1) {
          setArchivePage(Math.max(1, Math.min(archivePage - 1, totalPages)));
          return;
        }
        setArchive({ status: "ready", items, totalPages, key });
      })
      .catch(() => {
        if (!cancelled) setArchive({ status: "error", items: [], totalPages: 0, key });
      });
    return () => {
      cancelled = true;
    };
  }, [archiveOpen, archivePage, archiveReloadKey]);

  const loading = checks.key !== historyKey || checks.status === "loading";

  const handleSawDoctor = async (item) => {
    if (sawBusyId !== null) return;
    setSawBusyId(item.id);
    setSawError(false);
    try {
      const res = await axios.post(`/symptom-checks/${item.id}/saw-doctor`);
      setChecks((prev) => ({
        ...prev,
        items: prev.items.map((it) =>
          it.id === item.id ? { ...it, status: res.data.status, saw_doctor_at: res.data.saw_doctor_at } : it,
        ),
      }));
    } catch {
      setSawError(true);
    } finally {
      setSawBusyId(null);
    }
  };

  const confirmDeleteCheck = () => {
    const id = deleteTarget.item.id;
    setDeleteTarget((d) => ({ ...d, busy: true, error: false }));
    axios
      .delete(`/symptom-checks/${id}`)
      .then(() => {
        setDeleteTarget(null);
        setReloadKey((k) => k + 1);
      })
      .catch(() => setDeleteTarget((d) => (d ? { ...d, busy: false, error: true } : d)));
  };

  const saveArchiveRename = (name) => {
    const { item } = archiveDialog;
    setArchiveDialog((d) => ({ ...d, busy: true, error: false }));
    axios
      .put(`/tracks/${item.id}`, { report_name: name })
      .then(() => {
        setArchive((prev) => ({
          ...prev,
          items: prev.items.map((it) => (it.id === item.id ? { ...it, report_name: name } : it)),
        }));
        setArchiveDialog(null);
      })
      .catch(() => setArchiveDialog((d) => (d ? { ...d, busy: false, error: true } : d)));
  };

  const confirmArchiveDelete = () => {
    const { item } = archiveDialog;
    setArchiveDialog((d) => ({ ...d, busy: true, error: false }));
    axios
      .delete(`/tracks/${item.id}`)
      .then(() => {
        setArchiveDialog(null);
        setArchiveReloadKey((k) => k + 1);
      })
      .catch(() => setArchiveDialog((d) => (d ? { ...d, busy: false, error: true } : d)));
  };

  const pager =
    "inline-flex min-h-12 items-center gap-1 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1120px] font-display">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1
            className={`font-extrabold text-ink ${
              isMm ? "text-[1.65rem] leading-[1.55]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"
            }`}
          >
            {v2Tr(v2Text.hubTitle, lang)
              .split(" ")
              .map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className="inline-block whitespace-nowrap">{word}</span>
                </Fragment>
              ))}
          </h1>
          <p className={`mt-2 max-w-2xl text-lg text-body ${leading}`}>{v2Tr(v2Text.hubSubtitle, lang)}</p>
        </div>

        <div className="shrink-0">
          <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} showHelp showActiveHint />
        </div>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr]">
        {/* Red emergency guidance stays pinned & visible first on mobile and top-right on desktop */}
        <div className="lg:col-start-2 lg:row-start-1">
          <aside
            aria-labelledby="urgent-v2-title"
            className="rounded-3xl border-2 border-[#F5C2C2] bg-[#FFF5F5] p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#DC2626] text-white">
                <Siren size={22} aria-hidden="true" />
              </span>
              <h2 id="urgent-v2-title" className={`text-lg font-extrabold text-[#7F1D1D] ${isMm ? "leading-[1.5]" : "leading-snug"}`}>
                {v2Tr(v2Text.emergencyBannerTitle, lang)}
              </h2>
            </div>
            <p className={`mt-3 font-semibold text-[#7F1D1D] ${leading}`}>
              {v2Tr(v2Text.emergencyBannerBody, lang)}
            </p>
            <p className={`mt-2 text-sm text-[#5C2626] ${leading}`}>
              {v2Tr(v2Text.emergencySignsShort, lang)}
            </p>
            {EMERGENCY_HELP_ENABLED && (
              <div className="mt-4">
                <Link
                  to="/emergency"
                  data-testid="hub-emergency-link"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#DC2626] px-5 font-bold text-white transition-colors hover:bg-[#B91C1C]"
                >
                  <Phone size={18} aria-hidden="true" />
                  {eTr(eText.ctaButton, lang)}
                </Link>
              </div>
            )}
          </aside>
        </div>

        <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {/* Primary CTA Card */}
          <section className="rounded-3xl border-2 border-brand-200 bg-white p-6 shadow-[0_20px_50px_-34px_rgba(11,122,62,0.45)] sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className={`text-2xl font-extrabold text-ink ${isMm ? "leading-[1.55]" : ""}`}>
                  {v2Tr(v2Text.startCardTitle, lang)}
                </h2>
                <p className={`mt-1 text-body ${leading}`}>{v2Tr(v2Text.startCtaHint, lang)}</p>
              </div>
              <button
                type="button"
                data-testid="start-symptom-check-btn"
                onClick={() => navigate("/track/new")}
                className={`${btnPrimary} w-full sm:w-auto`}
              >
                {v2Tr(v2Text.startCta, lang)}
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Your Symptom Checks v2 History */}
          <section aria-labelledby="v2-history-title">
            <h2 id="v2-history-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
              {v2Tr(v2Text.historyTitle, lang)}
            </h2>
            {!loading && checks.status === "ready" && checks.items.length > 0 && (
              <p className={`mt-1 text-body ${leading}`}>{v2Tr(v2Text.historySubtitle, lang)}</p>
            )}

            <div className="mt-4">
              {loading && (
                <>
                  <p className="sr-only" role="status">{v2Tr(v2Text.loading, lang)}</p>
                  <HistorySkeleton />
                </>
              )}

              {!loading && checks.status === "error" && (
                <div role="alert" className="flex flex-col items-start gap-4 rounded-3xl border border-line bg-white p-6 sm:flex-row sm:items-center">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
                    <WifiOff size={24} aria-hidden="true" />
                  </span>
                  <p className={`flex-1 text-body ${leading}`}>{v2Tr(v2Text.historyLoadError, lang)}</p>
                  <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={btnSecondary}>
                    <RotateCcw size={20} aria-hidden="true" />
                    {v2Tr(v2Text.retry, lang)}
                  </button>
                </div>
              )}

              {!loading && checks.status === "ready" && checks.items.length === 0 && (
                <div className="flex items-start gap-4 rounded-3xl border border-dashed border-brand-300 bg-white p-6">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                    <ClipboardList size={24} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{v2Tr(v2Text.historyEmptyTitle, lang)}</h3>
                    <p className={`mt-1 text-body ${leading}`}>{v2Tr(v2Text.historyEmptyBody, lang)}</p>
                  </div>
                </div>
              )}

              {!loading && checks.status === "ready" && checks.items.length > 0 && (
                <>
                  {sawError && (
                    <p
                      role="alert"
                      className={`mb-3 rounded-2xl border border-[#F5C2C2] bg-[#FFF5F5] px-4 py-3 text-sm font-semibold text-[#8F1D1D] ${leading}`}
                    >
                      {v2Tr(v2Text.sawDoctorError, lang)}
                    </p>
                  )}
                  <ul className="space-y-3">
                    {checks.items.map((item) => {
                      const meta = urgencyMeta(item.urgency_level);
                      const tier = v2Text.tiers[item.urgency_level] ?? v2Text.tiers.watch;
                      const key = `check:${item.id}`;
                      const masked = shouldMaskSensitive(item.sensitive, maskOn, revealed, key);
                      const checkAgainUrl = `/track/new?areas=${encodeURIComponent(
                        (item.primary_areas ?? []).join(","),
                      )}&topics=${encodeURIComponent((item.topic_ids ?? []).join(","))}`;

                      return (
                        <li
                          key={item.id}
                          data-testid={`symptom-check-card-${item.id}`}
                          className="rounded-3xl border border-line bg-white p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-extrabold ${meta.badgeBg}`}>
                                  {v2Tr(tier.badge, lang)}
                                </span>
                                {item.status === "resolved" ? (
                                  <span className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-900">
                                    <CheckCircle2 size={13} aria-hidden="true" />
                                    {v2Tr(v2Text.statusResolved, lang)}
                                  </span>
                                ) : (
                                  meta.isSerious && (
                                    <span className="inline-flex rounded-full border border-line bg-[#F4F8F6] px-2.5 py-0.5 text-xs font-semibold text-body">
                                      {v2Tr(v2Text.statusActive, lang)}
                                    </span>
                                  )
                                )}
                              </div>

                              {masked ? (
                                <button
                                  type="button"
                                  data-testid={`reveal-check-${item.id}`}
                                  onClick={() => reveal(key)}
                                  className="inline-flex min-h-12 items-center rounded-2xl border border-dashed border-brand-300 bg-brand-50/70 px-3.5 py-1.5 text-sm font-bold text-brand-900"
                                >
                                  {v2Tr(v2Text.privateCheckLabel, lang)}
                                </button>
                              ) : (
                                <h3 className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : "leading-snug"}`}>
                                  {isMm ? item.title_mm : item.title_en}
                                </h3>
                              )}

                              <p className="text-sm text-body">
                                {formatCheckDateTime(item.checked_at || item.checked_date, lang)}
                              </p>
                            </div>

                            <button
                              type="button"
                              aria-label={
                                masked
                                  ? `${v2Tr(v2Text.delete, lang)} (${v2Tr(v2Text.privateCheckLabel, lang)})`
                                  : `${v2Tr(v2Text.delete, lang)} ${isMm ? item.title_mm : item.title_en}`
                              }
                              onClick={() => setDeleteTarget({ item, busy: false, error: false })}
                              className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-body transition-colors hover:bg-[#FFF5F5] hover:text-[#B91C1C]"
                            >
                              <Trash2 size={19} aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-2.5">
                            <Link
                              to={`/track/check/${item.id}`}
                              className="inline-flex min-h-12 items-center gap-1.5 rounded-full bg-brand-700 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-800"
                            >
                              {v2Tr(v2Text.openCheck, lang)}
                              <ArrowRight size={16} aria-hidden="true" />
                            </Link>

                            {meta.isSerious && item.status === "active" && (
                              <button
                                type="button"
                                disabled={sawBusyId === item.id}
                                onClick={() => handleSawDoctor(item)}
                                className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60"
                              >
                                {sawBusyId === item.id ? (
                                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                                ) : (
                                  <Stethoscope size={16} aria-hidden="true" />
                                )}
                                {v2Tr(v2Text.sawDoctorBtn, lang)}
                              </button>
                            )}

                            <Link
                              to={checkAgainUrl}
                              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-brand-50"
                            >
                              <RotateCcw size={15} aria-hidden="true" />
                              {v2Tr(v2Text.checkAgain, lang)}
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {checks.totalPages > 1 && (
                    <nav aria-label={v2Tr(v2Text.historyTitle, lang)} className="mt-5 flex items-center justify-between gap-3">
                      <button type="button" className={pager} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                        <ChevronLeft size={18} aria-hidden="true" />
                        {v2Tr(v2Text.previous, lang)}
                      </button>
                      <span className="text-sm font-semibold text-body">
                        {v2Tr(v2Text.pageOf, lang, {
                          page: formatNumber(page, lang),
                          total: formatNumber(checks.totalPages, lang),
                        })}
                      </span>
                      <button type="button" className={pager} disabled={page >= checks.totalPages} onClick={() => setPage((p) => p + 1)}>
                        {v2Tr(v2Text.next, lang)}
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </nav>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Collapsed Older Past Reports (Legacy v1 read-only archive) */}
          <section className="rounded-3xl border border-line bg-white">
            <button
              type="button"
              aria-expanded={archiveOpen}
              data-testid="legacy-archive-toggle"
              onClick={() => setArchiveOpen((o) => !o)}
              className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-4 text-left sm:px-6"
            >
              <div>
                <span className={`block font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
                  {v2Tr(v2Text.archiveTitle, lang)}
                </span>
                <span className={`mt-0.5 block text-sm text-muted ${leading}`}>
                  {v2Tr(v2Text.archiveHint, lang)}
                </span>
              </div>
              <ChevronDown
                size={20}
                className={`shrink-0 text-body transition-transform ${archiveOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>

            {archiveOpen && (
              <div className="border-t border-line p-5 sm:p-6">
                {(archive.key !== archiveKey || archive.status === "loading") && <HistorySkeleton />}
                {archive.status === "error" && (
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-body">{tr(sText.historyError, lang)}</p>
                    <button type="button" onClick={() => setArchiveReloadKey((k) => k + 1)} className={btnSecondary}>
                      {tr(sText.retry, lang)}
                    </button>
                  </div>
                )}
                {archive.key === archiveKey && archive.status === "ready" && archive.items.length === 0 && (
                  <p className={`text-body ${leading}`}>{v2Tr(v2Text.archiveEmpty, lang)}</p>
                )}
                {archive.key === archiveKey && archive.status === "ready" && archive.items.length > 0 && (
                  <>
                    <ul className="space-y-3">
                      {archive.items.map((item) => (
                        <li key={item.id}>
                          <HistoryRow
                            lang={lang}
                            item={item}
                            visual={item.organ_name ? organVisual(item.organ_name, lang) : null}
                            onRename={() => setArchiveDialog({ type: "rename", item, busy: false, error: false })}
                            onDelete={() => setArchiveDialog({ type: "delete", item, busy: false, error: false })}
                          />
                        </li>
                      ))}
                    </ul>

                    {archive.totalPages > 1 && (
                      <nav aria-label={v2Tr(v2Text.archiveTitle, lang)} className="mt-5 flex items-center justify-between gap-3">
                        <button
                          type="button"
                          className={pager}
                          disabled={archivePage <= 1}
                          onClick={() => setArchivePage((p) => p - 1)}
                        >
                          <ChevronLeft size={18} aria-hidden="true" />
                          {v2Tr(v2Text.previous, lang)}
                        </button>
                        <span className="text-sm font-semibold text-body">
                          {v2Tr(v2Text.pageOf, lang, {
                            page: formatNumber(archivePage, lang),
                            total: formatNumber(archive.totalPages, lang),
                          })}
                        </span>
                        <button
                          type="button"
                          className={pager}
                          disabled={archivePage >= archive.totalPages}
                          onClick={() => setArchivePage((p) => p + 1)}
                        >
                          {v2Tr(v2Text.next, lang)}
                          <ChevronRight size={18} aria-hidden="true" />
                        </button>
                      </nav>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>

        {/* How it works sidebar */}
        <div className="lg:col-start-2 lg:row-start-2 lg:self-start">
          <section aria-labelledby="how-v2-title" className="rounded-3xl border border-line bg-white p-6">
            <h2 id="how-v2-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
              {v2Tr(v2Text.howTitle, lang)}
            </h2>
            <ol className="mt-4 space-y-4">
              {v2Text.howSteps.map((st, idx) => (
                <li key={idx} className="space-y-1">
                  <h3 className={`font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>{v2Tr(st.title, lang)}</h3>
                  <p className={`text-sm text-body ${leading}`}>{v2Tr(st.text, lang)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      {deleteTarget && (
        <ConfirmDialog
          lang={lang}
          title={v2Tr(v2Text.deleteConfirmTitle, lang)}
          text={v2Tr(v2Text.deleteConfirmBody, lang)}
          confirmLabel={v2Tr(v2Text.delete, lang)}
          cancelLabel={v2Tr(v2Text.cancel, lang)}
          busy={deleteTarget.busy}
          error={deleteTarget.error}
          onConfirm={confirmDeleteCheck}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {archiveDialog?.type === "delete" && (
        <ConfirmDialog
          lang={lang}
          title={tr(sText.deleteTitle, lang)}
          text={tr(sText.deleteText, lang, { name: archiveDialog.item.report_name || `#${archiveDialog.item.id}` })}
          confirmLabel={tr(sText.delete, lang)}
          cancelLabel={tr(sText.cancel, lang)}
          busy={archiveDialog.busy}
          error={archiveDialog.error}
          onConfirm={confirmArchiveDelete}
          onCancel={() => setArchiveDialog(null)}
        />
      )}

      {archiveDialog?.type === "rename" && (
        <RenameDialog
          lang={lang}
          initial={archiveDialog.item.report_name ?? ""}
          busy={archiveDialog.busy}
          error={archiveDialog.error}
          onSave={saveArchiveRename}
          onCancel={() => setArchiveDialog(null)}
        />
      )}
    </div>
  );
}
