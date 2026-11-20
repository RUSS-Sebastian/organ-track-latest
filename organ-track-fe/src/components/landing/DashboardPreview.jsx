import { CircleCheck, Lightbulb, TrendingUp } from "lucide-react";
import heartImg from "../../assets/landing/heart.png";
import kidneyImg from "../../assets/landing/kidney.png";
import liverImg from "../../assets/landing/liver.png";
import stomachImg from "../../assets/landing/stomach.png";
import { formatNumber } from "./content";
import { statusStyles } from "./styles";
import { StatusPill } from "./ui";

// Example data only. Scores follow the app's real rules: 0–100, and a
// change of at most 2 points per day (see the liver trend below).
const ROWS = [
  { key: "heart", img: heartImg, score: 82, status: "good" },
  { key: "kidney", img: kidneyImg, score: 78, status: "good" },
  { key: "liver", img: liverImg, score: 66, status: "moderate" },
  { key: "stomach", img: stomachImg, score: 57, status: "attention" },
];
const COUNTS = { good: 11, moderate: 3, attention: 1 };
const LIVER_WEEK = [62, 63, 63, 64, 65, 65, 66];

const CHART_W = 220;
const CHART_H = 72;
const points = LIVER_WEEK.map((value, i) => [
  (i * CHART_W) / (LIVER_WEEK.length - 1),
  CHART_H - 10 - (value - 60) * 8,
]);
const linePath = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const areaPath = `${linePath} L${CHART_W} ${CHART_H} L0 ${CHART_H} Z`;
const lastPoint = points[points.length - 1];

export default function DashboardPreview({ t, lang }) {
  const n = (value) => formatNumber(value, lang);

  return (
    <div data-hero-preview role="img" aria-label={t.preview.label} className="relative mx-auto w-full max-w-[460px] lg:max-w-[500px]">
      {/* Main dashboard card */}
      <div className="relative rounded-[28px] border border-line bg-white p-5 pb-8 shadow-[0_40px_80px_-40px_rgba(15,45,34,0.45)] sm:p-6 sm:pb-10">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-100 text-lg font-bold text-brand-800">A</span>
          <div className="min-w-0">
            <p className="text-sm text-muted">{t.preview.greeting}</p>
            <p className="flex items-center gap-1.5 text-[0.95rem] font-semibold text-ink">
              <CircleCheck size={17} className="shrink-0 text-brand-500" aria-hidden="true" />
              <span className="truncate">{t.preview.checkin}</span>
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {Object.entries(COUNTS).map(([status, count]) => (
            <div key={status} className={`rounded-2xl px-3 py-2.5 ${statusStyles[status].soft}`}>
              <p className="text-xl font-extrabold text-ink">{n(count)}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] font-semibold leading-tight text-body sm:text-xs">
                <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${statusStyles[status].dot}`} />
                {t.status[status]}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm font-bold text-ink">{t.preview.statusTitle}</p>
        <ul className="mt-3 space-y-3">
          {ROWS.map((row) => (
            <li key={row.key} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50">
                <img src={row.img} alt="" width="36" height="36" className="h-9 w-9 object-contain" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-ink">{t.organs.names[row.key]}</span>
                  <StatusPill status={row.status}>{t.status[row.status]}</StatusPill>
                </div>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                    <div
                      data-score-bar
                      className={`h-full rounded-full ${statusStyles[row.status].bar}`}
                      style={{ width: `${row.score}%` }}
                    />
                  </div>
                  <span className="w-7 text-right text-sm font-bold text-ink">{n(row.score)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Two small cards that overlap only the dashboard's bottom padding */}
      <div className="relative z-10 -mt-4 grid gap-3 px-2 sm:grid-cols-2 sm:px-4">
        <div
          data-float-card
          className="rounded-3xl border border-line bg-white p-4 shadow-[0_24px_48px_-28px_rgba(15,45,34,0.5)]"
        >
          <p className="text-sm font-semibold text-ink">{t.preview.chartTitle}</p>
          <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
            <TrendingUp size={13} aria-hidden="true" />
            {t.preview.chartChange}
          </p>
          <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="mt-3 h-[72px] w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="lp-chart-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14ae5c" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#14ae5c" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path data-chart-area d={areaPath} fill="url(#lp-chart-fill)" />
            <path
              data-chart-line
              d={linePath}
              fill="none"
              stroke="#0b7a3e"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset="0"
            />
            <circle data-chart-dot cx={lastPoint[0]} cy={lastPoint[1]} r="5" fill="#fff" stroke="#0b7a3e" strokeWidth="3" />
          </svg>
        </div>

        {/* AI suggestion card: hidden on the smallest screens to keep the page short */}
        <div
          data-float-card
          className="hidden rounded-3xl border border-line bg-white p-4 shadow-[0_24px_48px_-28px_rgba(15,45,34,0.5)] sm:block"
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-brand">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#e8f1fa]">
              <Lightbulb size={15} aria-hidden="true" />
            </span>
            {t.preview.tipLabel}
          </p>
          <p className="mt-3 text-[0.95rem] font-semibold leading-snug text-ink">{t.preview.tip}</p>
        </div>
      </div>
    </div>
  );
}
