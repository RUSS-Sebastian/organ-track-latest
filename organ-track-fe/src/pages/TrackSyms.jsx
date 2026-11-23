import { Fragment, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight, ClipboardList, Info, RotateCcw, WifiOff } from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { useOrgan } from "../context/OrganContext";
import { organs as ORGAN_LIST } from "../data/organ";
import { getUserDrafts, deleteDraft } from "../utils/draftStorage";
import { formatNumber } from "../components/landing/content";
import { btnSecondary } from "../components/landing/styles";
import { organVisual } from "../components/questions/organVisuals";
import { tr } from "../components/questions/questionsText";
import { formatShortDate } from "../components/home/homeText";
import { ymd } from "../components/organ/organText";
import {
  ConfirmDialog,
  DraftCard,
  HistoryRow,
  HistorySkeleton,
  OrganPickCard,
  RenameDialog,
  StepsCard,
  UrgentCard,
} from "../components/symptoms/SymptomParts";
import { sText } from "../components/symptoms/symptomText";
import { useHealthProfile } from "../components/healthProfile/useHealthProfile";
import { isRemovedName } from "../components/healthProfile/profileEntry";

gsap.registerPlugin(useGSAP);

const ALL_ORGANS = [...ORGAN_LIST.common, ...ORGAN_LIST.male, ...ORGAN_LIST.female];
const PER_PAGE = 10;

const answered = (value) => (Array.isArray(value) ? value.length > 0 : value !== null && value !== undefined);

/** Symptom drafts saved on this device (same keys as before), newest first. */
function readDrafts(userId, lang) {
  if (!userId) return [];
  return getUserDrafts(userId)
    .filter((d) => d && d.organId != null)
    .map((d) => {
      const meta = ALL_ORGANS.find((o) => String(o.id) === String(d.organId));
      return {
        organId: d.organId,
        visual: organVisual(meta?.name ?? d.organName ?? "", lang),
        answered: Object.values(d.answers ?? {}).filter(answered).length,
        savedLabel: d.timestamp ? formatShortDate(ymd(new Date(d.timestamp)), lang) : "",
        timestamp: d.timestamp ?? 0,
      };
    })
    .sort((a, b) => b.timestamp - a.timestamp);
}

/** /track: pick an organ for a symptom check, resume drafts, and manage past results. */
export default function TrackSyms() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { setOrgan } = useOrgan();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isMm = lang === "mm";
  const userId = user?.id;
  const pickRef = useRef(null);

  // Drafts live in localStorage; bump this to re-read them after a change.
  const [, setDraftTick] = useState(0);
  const drafts = readDrafts(userId, lang);
  const draftIds = new Set(drafts.map((d) => String(d.organId)));

  // Same organ list as before: common organs plus the user's gender organ.
  const pickList = [...ORGAN_LIST.common, ...(user?.gender === "male" ? ORGAN_LIST.male : ORGAN_LIST.female)];
  // Removed organs stay selectable, with a note. A failed request just means no notes.
  const [profile] = useHealthProfile();

  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [history, setHistory] = useState({ status: "loading", items: [], totalPages: 0, key: null });
  // null | { type: "rename" | "delete" | "discard", item, busy, error }
  const [dialog, setDialog] = useState(null);

  const historyKey = `${page}:${reloadKey}`;

  useEffect(() => {
    let cancelled = false;
    const key = `${page}:${reloadKey}`;
    axios
      .get("/tracks", { params: { page, perPage: PER_PAGE } })
      .then((res) => {
        if (cancelled) return;
        const items = Array.isArray(res.data?.data) ? res.data.data : [];
        const totalPages = res.data?.pagination?.totalPages ?? 1;
        // After deleting the last result on a page, step back a page.
        if (items.length === 0 && page > 1) {
          setPage(Math.max(1, Math.min(page - 1, totalPages)));
          return;
        }
        setHistory({ status: "ready", items, totalPages, key });
      })
      .catch(() => {
        if (!cancelled) setHistory({ status: "error", items: [], totalPages: 0, key });
      });
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const historyLoading = history.key !== historyKey || history.status === "loading";

  // Organ cards rise in once (skipped for reduced motion).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-organ-pick]", {
          y: 12,
          autoAlpha: 0,
          duration: 0.4,
          stagger: 0.025,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        });
      });
    },
    { scope: pickRef },
  );

  const startCheck = (organId) => {
    setOrgan(organId);
    navigate(`/questions/${encodeURIComponent(organId)}`);
  };

  const visualForItem = (item) => {
    if (!item.organ_name) return null;
    return organVisual(item.organ_name, lang);
  };

  const closeDialog = () => setDialog(null);

  const confirmDiscard = () => {
    deleteDraft(dialog.item.organId, userId);
    setDraftTick((t) => t + 1);
    setDialog(null);
  };

  const saveRename = (name) => {
    const { item } = dialog;
    setDialog((d) => ({ ...d, busy: true, error: false }));
    axios
      .put(`/tracks/${item.id}`, { report_name: name })
      .then(() => {
        setHistory((h) => ({
          ...h,
          items: h.items.map((it) => (it.id === item.id ? { ...it, report_name: name } : it)),
        }));
        setDialog(null);
      })
      .catch(() => setDialog((d) => (d ? { ...d, busy: false, error: true } : d)));
  };

  const confirmDelete = () => {
    const { item } = dialog;
    setDialog((d) => ({ ...d, busy: true, error: false }));
    axios
      .delete(`/tracks/${item.id}`)
      .then(() => {
        setDialog(null);
        setReloadKey((k) => k + 1);
      })
      .catch(() => setDialog((d) => (d ? { ...d, busy: false, error: true } : d)));
  };

  const pager = "inline-flex min-h-11 items-center gap-1 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1120px] font-display">
      <header>
        <h1
          className={`font-extrabold text-ink ${
            isMm ? "text-[1.65rem] leading-[1.55]" : "text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]"
          }`}
        >
          {/* Break only between words (Burmese would otherwise split "စစ်ဆေးခြင်း"). */}
          {tr(sText.title, lang)
            .split(" ")
            .map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span className="inline-block whitespace-nowrap">{word}</span>
              </Fragment>
            ))}
        </h1>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed text-body">{tr(sText.subtitle, lang)}</p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr]">
        {/* Red flags first on phones; top of the side column on laptops. */}
        <div className="lg:col-start-2 lg:row-start-1">
          <UrgentCard lang={lang} />
        </div>

        <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {drafts.length > 0 && (
            <section aria-labelledby="drafts-title">
              <h2 id="drafts-title" className="text-xl font-bold text-ink">
                {tr(sText.draftsTitle, lang)}
              </h2>
              <ul className="mt-4 space-y-3">
                {drafts.map((draft) => (
                  <li key={draft.organId}>
                    <DraftCard
                      lang={lang}
                      draft={draft}
                      visual={draft.visual}
                      onContinue={() => startCheck(draft.organId)}
                      onDiscard={() => setDialog({ type: "discard", item: draft })}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="pick-title">
            <h2 id="pick-title" className="text-xl font-bold text-ink">
              {tr(sText.pickTitle, lang)}
            </h2>
            <p className="mt-1 leading-relaxed text-body">{tr(sText.pickHint, lang)}</p>
            <ul ref={pickRef} className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4 md:grid-cols-4">
              {pickList.map((organ) => (
                <li key={organ.id}>
                  <OrganPickCard
                    lang={lang}
                    visual={organVisual(organ.name, lang)}
                    hasDraft={draftIds.has(String(organ.id))}
                    removed={isRemovedName(profile.data, organ.name)}
                    onPick={() => startCheck(organ.id)}
                  />
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-muted">
              <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              {tr(sText.aiNote, lang)}
            </p>
          </section>

          <section aria-labelledby="history-title">
            <h2 id="history-title" className="text-xl font-bold text-ink">
              {tr(sText.historyTitle, lang)}
            </h2>
            {!historyLoading && history.status === "ready" && history.items.length > 0 && (
              <p className="mt-1 text-body">{tr(sText.historyHint, lang)}</p>
            )}

            <div className="mt-4">
              {historyLoading && (
                <>
                  <p className="sr-only" role="status">
                    {tr(sText.loading, lang)}
                  </p>
                  <HistorySkeleton />
                </>
              )}

              {!historyLoading && history.status === "error" && (
                <div role="alert" className="flex flex-col items-start gap-4 rounded-3xl border border-line bg-white p-6 sm:flex-row sm:items-center">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
                    <WifiOff size={24} aria-hidden="true" />
                  </span>
                  <p className="flex-1 text-body">{tr(sText.historyError, lang)}</p>
                  <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={btnSecondary}>
                    <RotateCcw size={20} aria-hidden="true" />
                    {tr(sText.retry, lang)}
                  </button>
                </div>
              )}

              {!historyLoading && history.status === "ready" && history.items.length === 0 && (
                <div className="flex items-start gap-4 rounded-3xl border border-dashed border-brand-300 bg-white p-6">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                    <ClipboardList size={24} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{tr(sText.historyEmptyTitle, lang)}</h3>
                    <p className="mt-1 leading-relaxed text-body">{tr(sText.historyEmptyText, lang)}</p>
                  </div>
                </div>
              )}

              {!historyLoading && history.status === "ready" && history.items.length > 0 && (
                <>
                  <ul className="space-y-3">
                    {history.items.map((item) => (
                      <li key={item.id}>
                        <HistoryRow
                          lang={lang}
                          item={item}
                          visual={visualForItem(item)}
                          onRename={() => setDialog({ type: "rename", item })}
                          onDelete={() => setDialog({ type: "delete", item })}
                        />
                      </li>
                    ))}
                  </ul>

                  {history.totalPages > 1 && (
                    <nav aria-label={tr(sText.historyTitle, lang)} className="mt-5 flex items-center justify-between gap-3">
                      <button type="button" className={pager} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                        <ChevronLeft size={18} aria-hidden="true" />
                        {tr(sText.previous, lang)}
                      </button>
                      <span className="text-sm font-semibold text-body">
                        {tr(sText.pageOf, lang, {
                          page: formatNumber(page, lang),
                          total: formatNumber(history.totalPages, lang),
                        })}
                      </span>
                      <button
                        type="button"
                        className={pager}
                        disabled={page >= history.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        {tr(sText.next, lang)}
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </nav>
                  )}
                </>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-start-2 lg:row-start-2 lg:self-start">
          <StepsCard lang={lang} />
        </div>
      </div>

      {dialog?.type === "discard" && (
        <ConfirmDialog
          lang={lang}
          title={tr(sText.discardTitle, lang)}
          text={tr(sText.discardText, lang, { organ: dialog.item.visual?.label ?? "" })}
          confirmLabel={tr(sText.discard, lang)}
          cancelLabel={tr(sText.keep, lang)}
          onConfirm={confirmDiscard}
          onCancel={closeDialog}
        />
      )}

      {dialog?.type === "delete" && (
        <ConfirmDialog
          lang={lang}
          title={tr(sText.deleteTitle, lang)}
          text={tr(sText.deleteText, lang, { name: dialog.item.report_name || `#${dialog.item.id}` })}
          confirmLabel={tr(sText.delete, lang)}
          cancelLabel={tr(sText.cancel, lang)}
          busy={dialog.busy}
          error={dialog.error}
          onConfirm={confirmDelete}
          onCancel={closeDialog}
        />
      )}

      {dialog?.type === "rename" && (
        <RenameDialog
          lang={lang}
          initial={dialog.item.report_name ?? ""}
          busy={dialog.busy}
          error={dialog.error}
          onSave={saveRename}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
}
