import { CircleCheck, Lightbulb } from "lucide-react";
import heartImg from "../../assets/landing/heart.webp";
import kidneyImg from "../../assets/landing/kidney.webp";
import liverImg from "../../assets/landing/liver.webp";
import stomachImg from "../../assets/landing/stomach.webp";
import { lineCountText, tileText } from "../organ/buildUpLogic";

// Example data only, in the same words the app uses.
const ROWS = [
  { key: "heart", img: heartImg, enough: true, watch: 2, helping: 1 },
  { key: "kidney", img: kidneyImg, enough: true, watch: 1, helping: 0 },
  { key: "liver", img: liverImg, enough: true, watch: 0, helping: 1 },
  { key: "stomach", img: stomachImg, enough: false, watch: 0, helping: 0 },
];
const EXAMPLE_LINE = { period: "day", days: 5, answered: 7 };

const FLOAT_CARD = "rounded-3xl border border-line bg-white p-4 shadow-[0_24px_48px_-28px_rgba(15,45,34,0.5)]";

export default function DashboardPreview({ t, lang }) {
  const leading = lang === "mm" ? "leading-[1.8]" : "leading-snug";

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

        <p className={`mt-5 rounded-2xl bg-brand-50 px-4 py-3 font-semibold text-ink ${leading}`}>{t.preview.summary}</p>

        <p className="mt-5 text-sm font-bold text-ink">{t.preview.statusTitle}</p>
        <ul className="mt-3 space-y-3">
          {ROWS.map((row) => (
            <li key={row.key} className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50">
                <img src={row.img} alt="" width="36" height="36" className="h-9 w-9 object-contain" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{t.organs.names[row.key]}</p>
                <p className={`flex items-start gap-2 text-sm text-body ${leading}`}>
                  {row.watch > 0 && <span aria-hidden="true" className="mt-[0.45em] h-2 w-2 shrink-0 rounded-full bg-[#C98A00]" />}
                  <span className="min-w-0">{tileText(row, lang)}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Two small cards that overlap only the dashboard's bottom padding */}
      <div className="relative z-10 -mt-4 grid gap-3 px-2 sm:grid-cols-2 sm:px-4">
        <div data-float-card className={FLOAT_CARD}>
          <p className={`font-semibold text-ink ${leading}`}>{t.preview.habit}</p>
          <p className={`mt-2 text-sm text-body ${leading}`}>{lineCountText(EXAMPLE_LINE, lang)}</p>
        </div>

        {/* Note card: hidden on the smallest screens to keep the page short */}
        <div data-float-card className={`hidden sm:block ${FLOAT_CARD}`}>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-brand">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#e8f1fa]">
              <Lightbulb size={15} aria-hidden="true" />
            </span>
            {t.preview.noteLabel}
          </p>
          <p className={`mt-3 text-[0.95rem] font-semibold text-ink ${leading}`}>{t.preview.note}</p>
        </div>
      </div>
    </div>
  );
}
