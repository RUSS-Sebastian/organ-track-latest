import {
  computeMeasurementDelta,
  computeSparklinePoints,
  extractSparklineSeries,
  formatBp,
  formatClinicDate,
  formatClinicDigits,
  formatWeightDual,
  kgToLb,
} from "./clinicSummaryLogic";
import { csText, csTr } from "./clinicSummaryText";

const SIGNED_NUM = (n, lang) => {
  if (n === null || n === undefined) return "";
  const prefix = n > 0 ? "+" : n < 0 ? "−" : "";
  return `${prefix}${formatClinicDigits(Math.abs(n), lang)}`;
};

function formatLatestValue(kind, entry, lang) {
  if (!entry) return "";
  if (kind === "bp") return formatBp(entry, lang);
  if (kind === "sugar") return `${formatClinicDigits(entry.mg_dl, lang)} mg/dL`;
  if (kind === "weight") return formatWeightDual(entry.kg, lang);
  if (kind === "hba1c") return `${formatClinicDigits(entry.percent, lang)}%`;
  if (kind === "waist") return `${formatClinicDigits(entry.cm, lang)} cm`;
  return "";
}

function formatDeltaText(kind, deltaInfo, lang) {
  if (!deltaInfo || deltaInfo.count === 0) return "";
  if (deltaInfo.count === 1) return csTr(csText.sparklineSingle, lang);

  if (kind === "bp") {
    if (deltaInfo.systolicDelta === 0 && deltaInfo.diastolicDelta === 0) {
      return csTr(csText.sparklineNoChange, lang);
    }
    const diff = `${SIGNED_NUM(deltaInfo.systolicDelta, lang)}/${SIGNED_NUM(deltaInfo.diastolicDelta, lang)} mmHg`;
    return `${diff} ${csTr(csText.sparklineVsPrev, lang)}`;
  }

  if (deltaInfo.delta === 0) return csTr(csText.sparklineNoChange, lang);

  if (kind === "sugar") {
    return `${SIGNED_NUM(deltaInfo.delta, lang)} mg/dL ${csTr(csText.sparklineVsPrev, lang)}`;
  }
  if (kind === "weight") {
    const lbDiff = Math.round((kgToLb(deltaInfo.latest?.kg) - kgToLb(deltaInfo.previous?.kg)) * 10) / 10;
    return `${SIGNED_NUM(deltaInfo.delta, lang)} kg (${SIGNED_NUM(lbDiff, lang)} lb) ${csTr(csText.sparklineVsPrev, lang)}`;
  }
  if (kind === "hba1c") {
    return `${SIGNED_NUM(deltaInfo.delta, lang)}% ${csTr(csText.sparklineVsPrev, lang)}`;
  }
  if (kind === "waist") {
    return `${SIGNED_NUM(deltaInfo.delta, lang)} cm ${csTr(csText.sparklineVsPrev, lang)}`;
  }
  return "";
}

/**
 * Zero-library inline-SVG sparkline for BP, blood sugar, weight, HbA1c, or waist.
 * Accepts chronological or newest-first arrays and handles < 2 readings gracefully.
 */
export default function MeasurementSparkline({ kind, entries, lang = "en", title, compact = false }) {
  const series = extractSparklineSeries(kind, entries);
  if (series.length === 0) return null;

  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-snug";
  const geometry = computeSparklinePoints(series);
  const deltaInfo = computeMeasurementDelta(kind, entries);
  const latestText = formatLatestValue(kind, deltaInfo.latest, lang);
  const deltaText = formatDeltaText(kind, deltaInfo, lang);
  const resolvedTitle = title ?? csTr(csText[kind] ?? { en: kind, mm: kind }, lang);
  const ariaLabel = csTr(csText.sparklineAria, lang, {
    title: resolvedTitle,
    n: formatClinicDigits(series.length, lang),
    latest: latestText,
    delta: deltaText,
  });

  const firstDate = series[0]?.date ? formatClinicDate(series[0].date, lang) : "";
  const lastDate = series[series.length - 1]?.date ? formatClinicDate(series[series.length - 1].date, lang) : "";

  return (
    <div className={`min-w-0 ${compact ? "" : "rounded-2xl border border-line bg-white p-3"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-muted">{csTr(csText.sparklineLatest, lang)}</span>
          <p className={`break-words text-base font-extrabold text-ink ${leading}`}>{latestText}</p>
        </div>
        <span className="text-xs font-semibold text-muted">
          {csTr(csText.sparklineReadings, lang, { n: formatClinicDigits(series.length, lang) })}
        </span>
      </div>

      {deltaText && (
        <p className={`mt-1 text-xs font-semibold text-body ${leading}`}>{deltaText}</p>
      )}

      {geometry.hasChart && (
        <div className="mt-2.5">
          <svg
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={ariaLabel}
            className="block h-14 w-full overflow-visible rounded-xl bg-[#F4F8F6]"
          >
            <line
              x1="0"
              y1={geometry.height / 2}
              x2={geometry.width}
              y2={geometry.height / 2}
              stroke="#DCE7E1"
              strokeWidth="1"
              strokeDasharray="3 3"
              vectorEffect="non-scaling-stroke"
            />
            {geometry.secondaryPoints && (
              <polyline
                fill="none"
                stroke="#1d6fb8"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="5 3"
                vectorEffect="non-scaling-stroke"
                points={geometry.secondaryPoints}
              />
            )}
            <polyline
              fill="none"
              stroke="#0b7a3e"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              points={geometry.primaryPoints}
            />
          </svg>

          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[0.75rem] font-medium text-muted">
            {firstDate && lastDate && firstDate !== lastDate ? (
              <span className="min-w-0 truncate">
                {firstDate} → {lastDate}
              </span>
            ) : (
              lastDate && <span>{lastDate}</span>
            )}

            {kind === "bp" && (
              <span className="flex flex-wrap items-center gap-3 text-[0.75rem]">
                <span className="inline-flex items-center gap-1 text-brand-800">
                  <span aria-hidden="true" className="inline-block h-0.5 w-3 bg-[#0b7a3e]" />
                  {csTr(csText.sparklineSystolic, lang)}
                </span>
                <span className="inline-flex items-center gap-1 text-[#1d6fb8]">
                  <span aria-hidden="true" className="inline-block h-0.5 w-3 border-t-2 border-dashed border-[#1d6fb8]" />
                  {csTr(csText.sparklineDiastolic, lang)}
                </span>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
