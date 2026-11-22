import { useCallback, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { formatNumber } from "../landing/content";
import { tr } from "../questions/questionsText";
import { MONTHS_SHORT, oText, ymd } from "./organText";

gsap.registerPlugin(useGSAP);

const HEIGHT = 240;
const PAD = { left: 36, right: 14, top: 12, bottom: 30 };

/** First day of the current (offset 0) or previous (offset -1) period, local time. */
function periodStart(range, offset) {
  const now = new Date();
  if (range === "week") {
    const monday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - ((now.getDay() + 6) % 7),
    );
    monday.setDate(monday.getDate() + 7 * offset);
    return monday;
  }
  if (range === "month")
    return new Date(now.getFullYear(), now.getMonth() + offset, 1);
  return new Date(now.getFullYear() + offset, 0, 1);
}

/**
 * Scores keyed by date -> one value per slot (null = no check-in).
 * Week: 7 days. Month: days of the current month. Year: monthly averages.
 */
function buildSeries(range, scores = {}, start, slots) {
  const values = [];
  for (let i = 0; i < slots; i++) {
    if (range === "year") {
      const prefix = `${start.getFullYear()}-${String(i + 1).padStart(2, "0")}`;
      const month = Object.entries(scores)
        .filter(([date]) => date.startsWith(prefix))
        .map(([, s]) => Number(s));
      values.push(
        month.length ? month.reduce((a, b) => a + b, 0) / month.length : null,
      );
    } else {
      const day = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + i,
      );
      const sameMonth =
        range !== "month" || day.getMonth() === start.getMonth();
      const value = sameMonth ? scores[ymd(day)] : undefined;
      values.push(value === undefined || value === null ? null : Number(value));
    }
  }
  return values;
}

const average = (values) => {
  const real = values.filter((v) => v !== null);
  return real.length ? real.reduce((a, b) => a + b, 0) / real.length : null;
};

/** Path pieces for runs of consecutive values; gaps stay gaps (never drawn as 0). */
function segments(values, x, y) {
  const parts = [];
  let current = [];
  values.forEach((v, i) => {
    if (v === null) {
      if (current.length) parts.push(current);
      current = [];
    } else {
      current.push([x(i), y(v)]);
    }
  });
  if (current.length) parts.push(current);
  return parts.map((pts) =>
    pts
      .map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`)
      .join(" "),
  );
}

/** Slots with a value but no neighbour on either side: a line needs two points, so these get a dot. */
const lonePoints = (values) =>
  values.reduce(
    (found, v, i) =>
      v !== null && values[i - 1] == null && values[i + 1] == null
        ? [...found, i]
        : found,
    [],
  );

// "Last week" -> "last week" inside an English sentence (Burmese has no case).
const midSentence = (text, lang) => (lang === "en" ? text.toLowerCase() : text);

/** Everything the chart needs for one range, from the API's date->score maps. */
function buildModel(data, range, lang) {
  if (!data) return null;
  const start = periodStart(range, 0);
  const prevStart = periodStart(range, -1);
  // A month axis must fit the longer of the two months, or the 31st of a
  // longer last month would be cut off when this month has 30 days or fewer.
  const daysIn = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const slots =
    range === "week"
      ? 7
      : range === "month"
        ? Math.max(daysIn(start), daysIn(prevStart))
        : 12;
  const current = buildSeries(range, data.current, start, slots);
  const previous = buildSeries(range, data.previous, prevStart, slots);
  const labels = Array.from({ length: slots }, (_, i) => {
    if (range === "year") return MONTHS_SHORT[lang][i];
    // Month: the label is the day of the month (a date computed from the
    // start would roll over to day 1 of the next month past the last day).
    if (range === "month") return formatNumber(i + 1, lang);
    const day = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + i,
    );
    return formatNumber(day.getDate(), lang);
  });
  const checkins =
    range === "year"
      ? Object.keys(data.current ?? {}).length
      : current.filter((v) => v !== null).length;
  const real = current.filter((v) => v !== null);
  return {
    slots,
    current,
    previous,
    labels,
    avg: average(current),
    prevAvg: average(previous),
    best: real.length ? Math.max(...real) : null,
    checkins,
  };
}

export default function ScoreChart({ lang, range, data, failed }) {
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);

  // Draw in real pixels so text keeps its size on small screens. Measure as
  // soon as the box exists (not only on resize), then follow size changes.
  const measureRef = useCallback((el) => {
    boxRef.current = el;
    if (!el) return undefined;
    setWidth(Math.round(el.getBoundingClientRect().width));
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const model = buildModel(data, range, lang);

  const ready = model && width > 0;
  const innerW = Math.max(1, width - PAD.left - PAD.right);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i) =>
    PAD.left +
    (model && model.slots > 1 ? (i * innerW) / (model.slots - 1) : innerW / 2);
  const y = (v) => PAD.top + ((100 - v) / 100) * innerH;

  // Show fewer x labels when space is tight.
  const labelEvery = model
    ? Math.max(1, Math.ceil((model.slots * (lang === "mm" ? 34 : 28)) / innerW))
    : 1;

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-trend-line]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" },
        );
        gsap.from("[data-trend-dot]", {
          scale: 0,
          transformOrigin: "50% 50%",
          duration: 0.3,
          stagger: 0.02,
          delay: 0.5,
        });
      });
    },
    { scope: boxRef, dependencies: [ready, range, data] },
  );

  const fmt = (v) => formatNumber(Math.round(v), lang);
  const diff =
    model && model.avg !== null && model.prevAvg !== null
      ? Math.round(model.avg) - Math.round(model.prevAvg)
      : null;

  return (
    <div>
      <div
        ref={measureRef}
        className="relative w-full"
        style={{ height: HEIGHT }}
      >
        {!data && !failed && (
          <div className="h-full w-full animate-pulse rounded-2xl bg-[#EEF2F0] motion-reduce:animate-none" />
        )}
        {failed && (
          <div className="grid h-full place-items-center rounded-2xl bg-[#F4F8F6] text-body">
            {tr(oText.chartLoadError, lang)}
          </div>
        )}
        {ready && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={tr(oText.chartAria, lang, {
              period: tr(oText.legendCurrent[range], lang),
              avg: model.avg !== null ? fmt(model.avg) : "–",
            })}
          >
            {/* Status bands: good / moderate / needs attention */}
            <rect
              x={PAD.left}
              width={innerW}
              y={y(100)}
              height={y(75) - y(100)}
              fill="#14ae5c"
              opacity="0.07"
            />
            <rect
              x={PAD.left}
              width={innerW}
              y={y(75)}
              height={y(60) - y(75)}
              fill="#F2B705"
              opacity="0.1"
            />
            <rect
              x={PAD.left}
              width={innerW}
              y={y(60)}
              height={y(0) - y(60)}
              fill="#E5484D"
              opacity="0.06"
            />

            {[0, 25, 50, 75, 100].map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={PAD.left + innerW}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="#e3ece7"
                />
                <text
                  x={PAD.left - 8}
                  y={y(tick) + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="#55675f"
                >
                  {formatNumber(tick, lang)}
                </text>
              </g>
            ))}

            {model.labels.map((label, i) =>
              i % labelEvery === 0 || i === model.slots - 1 ? (
                <text
                  key={i}
                  x={x(i)}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#55675f"
                >
                  {label}
                </text>
              ) : null,
            )}

            {segments(model.previous, x, y).map((d, i) => (
              <path
                key={`p${i}`}
                d={d}
                fill="none"
                stroke="#9aaca4"
                strokeWidth="2"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
            ))}

            {lonePoints(model.previous).map((i) => (
              <circle
                key={`pd${i}`}
                cx={x(i)}
                cy={y(model.previous[i])}
                r="3"
                fill="#9aaca4"
              >
                <title>{`${model.labels[i]}: ${fmt(model.previous[i])}`}</title>
              </circle>
            ))}

            {segments(model.current, x, y).map((d, i) => (
              <path
                key={`c${i}`}
                data-trend-line
                d={d}
                fill="none"
                stroke="#0b7a3e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset="0"
              />
            ))}

            {model.current.map((v, i) =>
              v === null ? null : (
                <circle
                  key={i}
                  data-trend-dot
                  cx={x(i)}
                  cy={y(v)}
                  r="4.5"
                  fill="#fff"
                  stroke="#0b7a3e"
                  strokeWidth="2.5"
                >
                  <title>{`${model.labels[i]}: ${fmt(v)}`}</title>
                </circle>
              ),
            )}
          </svg>
        )}
      </div>

      {data && !failed && (
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <span className="flex items-center gap-2 font-medium text-ink">
            <span
              className="h-[3px] w-6 rounded-full bg-brand-700"
              aria-hidden="true"
            />
            {tr(oText.legendCurrent[range], lang)}
          </span>
          <span className="flex items-center gap-2 font-medium text-body">
            <span
              className="h-0 w-6 border-t-2 border-dashed border-[#9aaca4]"
              aria-hidden="true"
            />
            {tr(oText.legendPrevious[range], lang)}
          </span>
        </div>
      )}

      {model && (
        <>
          <dl className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              [oText.average, model.avg !== null ? fmt(model.avg) : "–"],
              [oText.best, model.best !== null ? fmt(model.best) : "–"],
              [oText.checkins, formatNumber(model.checkins, lang)],
            ].map(([label, value]) => (
              <div key={label.en} className="flex flex-col rounded-2xl bg-[#F4F8F6] p-3">
                <dt className="text-sm leading-snug text-body">{tr(label, lang)}</dt>
                <dd
                  className={`mt-auto pt-1 text-2xl font-extrabold text-ink ${lang === "mm" ? "leading-[1.5]" : "leading-tight"}`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {diff !== null && (
            <p
              className={`mt-3 text-sm font-semibold ${diff > 0 ? "text-brand-700" : diff < 0 ? "text-[#B91C1C]" : "text-muted"}`}
            >
              {tr(oText.average, lang)}
              {lang === "mm" ? " - " : ": "}
              {diff === 0
                ? tr(oText.sameAsPrevious, lang, {
                    period: midSentence(tr(oText.legendPrevious[range], lang), lang),
                  })
                : tr(oText.vsPrevious, lang, {
                    diff: `${diff > 0 ? "+" : ""}${formatNumber(diff, lang)}`,
                    period: midSentence(tr(oText.legendPrevious[range], lang), lang),
                  })}
            </p>
          )}
          {model.avg === null && <p className="mt-3 text-body">{tr(oText.noScores, lang)}</p>}
        </>
      )}
    </div>
  );
}
