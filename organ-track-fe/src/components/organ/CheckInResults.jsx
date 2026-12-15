import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye } from "lucide-react";
import axios from "../../api/axios";
import { checkInDateString, getDayResetHour } from "../../utils/checkInClock";
import { useUser } from "../../context/UserContext";
import { organs as ORGAN_LIST } from "../../data/organ";
import { isPrivateOrgan, organVisual } from "../questions/organVisuals";
import { tr } from "../questions/questionsText";
import SmallStepCard from "../checkin/SmallStepCard";
import { useMaskReveal } from "../checkin/usePrivacyMask";
import { fallbackNote, habitTitle, isHidden, noteIsHidden } from "./buildUpLogic";
import { oText } from "./organText";

const POLL_MS = 3000;
const MAX_WAIT_MS = 60000; // then the fixed text is shown

const KNOWN = new Set([...ORGAN_LIST.common, ...ORGAN_LIST.male, ...ORGAN_LIST.female].map((o) => o.name));

/** The AI note of one report: undefined while waiting, null when there is none. */
function useNote(reportId) {
  const [result, setResult] = useState({ id: null, note: undefined });
  useEffect(() => {
    if (!reportId) return undefined;
    let cancelled = false;
    let timer;
    const startedAt = Date.now();
    const poll = () => {
      const again = () => {
        if (Date.now() - startedAt < MAX_WAIT_MS) timer = setTimeout(poll, POLL_MS);
        else setResult({ id: reportId, note: null });
      };
      axios
        .get(`/report-status/${reportId}`)
        .then((res) => {
          if (cancelled) return;
          if (res.data.status === "completed" || res.data.status === "failed") setResult({ id: reportId, note: res.data.note ?? null });
          else again();
        })
        .catch(() => {
          if (!cancelled) again();
        });
    };
    poll();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [reportId]);
  return result.id === reportId ? result.note : undefined;
}

function organNames(names, lang, maskPrivate = false) {
  return names
    .map((name) => {
      if (maskPrivate && isPrivateOrgan(name)) return tr(oText.privateOrgan, lang);
      return KNOWN.has(name) ? organVisual(name, lang).label : name;
    })
    .join(lang === "mm" ? "၊ " : ", ");
}

function RevealButton({ lang, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-4 font-semibold text-brand-700"
    >
      <Eye size={18} aria-hidden="true" />
      {tr(oText.tapToSee, lang)}
    </button>
  );
}

/** One habit from today's answers. Each private one is revealed on its own. */
function TouchedHabit({ effect, lang, maskOn }) {
  const [revealed, reveal] = useMaskReveal(maskOn);
  const hidden = isHidden(effect, maskOn) && !revealed;
  const harms = effect.effect === "harms";
  const Arrow = harms ? ArrowDown : ArrowUp;
  return (
    <li className="flex gap-3">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ${harms ? "bg-[#C98A00]" : "bg-brand-600"}`}>
        <Arrow size={20} aria-hidden="true" />
      </span>
      <div className={`min-w-0 ${lang === "mm" ? "leading-[1.85]" : "leading-relaxed"}`}>
        <p className="font-bold text-ink">{habitTitle(effect, hidden, lang)}</p>
        {hidden ? (
          <RevealButton lang={lang} onClick={reveal} />
        ) : (
          <p className="text-body">
            {tr(harms ? oText.canHarm : oText.canHelp, lang)}: {organNames(effect.organs, lang, maskOn && !revealed)}
          </p>
        )}
      </div>
    </li>
  );
}

/** Today's note, then which organs today's answers touched (rules, shown at once), plus One Small Step Today. */
export default function CheckInResults({ reportId, effects, lang, maskOn, today }) {
  const { user } = useUser();
  const resolvedToday = today || checkInDateString(new Date(), getDayResetHour(user?.id));
  const note = useNote(reportId);
  const [noteRevealed, revealNote] = useMaskReveal(maskOn);
  const leading = lang === "mm" ? "leading-[1.85]" : "leading-relaxed";

  return (
    <div className="space-y-5">
      <section aria-labelledby="note-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
        <h2 id="note-title" className="text-lg font-bold text-ink">
          {tr(oText.noteTitle, lang)}
        </h2>
        {noteIsHidden(maskOn, noteRevealed) ? (
          <RevealButton lang={lang} onClick={revealNote} />
        ) : (
          <div role="status">
            {note === undefined ? (
              <p className={`mt-2 text-muted ${leading}`}>{tr(oText.noteWriting, lang)}</p>
            ) : (
              <>
                <p className={`mt-2 text-lg text-ink ${leading}`}>{note ? note[lang === "mm" ? "mm" : "en"] : fallbackNote(lang)}</p>
                {note && <p className="mt-2 text-sm text-muted">{tr(oText.noteSource, lang)}</p>}
              </>
            )}
          </div>
        )}
      </section>

      {effects?.length > 0 && (
        <section aria-labelledby="touched-title" className="rounded-3xl border border-line bg-white p-5 sm:p-6">
          <h2 id="touched-title" className={`text-lg font-bold text-ink ${leading}`}>
            {tr(oText.touchedTitle, lang)}
          </h2>
          <ul className="mt-3 space-y-3">
            {effects.map((effect) => (
              <TouchedHabit key={`${effect.code}-${effect.effect}`} effect={effect} lang={lang} maskOn={maskOn} />
            ))}
          </ul>
        </section>
      )}

      <SmallStepCard today={resolvedToday} lang={lang} />
    </div>
  );
}
