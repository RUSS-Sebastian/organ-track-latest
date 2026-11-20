import { statusStyles } from "./styles";

export function StatusPill({ status, children, size = "sm" }) {
  const sizing = size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ${sizing} ${statusStyles[status].pill}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${statusStyles[status].dot}`} />
      {children}
    </span>
  );
}

/** Eyebrow + title + subtitle used at the top of each section. */
export function SectionHeading({ eyebrow, title, subtitle, isMm, align = "center", id }) {
  const alignment = align === "center" ? "mx-auto text-center" : "text-left";
  const titleSize = isMm
    ? "text-[1.6rem] sm:text-[2rem] lg:text-[2.3rem]"
    : "text-[1.9rem] sm:text-[2.4rem] lg:text-[2.75rem] leading-[1.15] tracking-[-0.02em]";

  return (
    <div data-reveal className={`max-w-2xl ${alignment}`}>
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-700">{eyebrow}</p>
      <h2 id={id} className={`mt-3 font-extrabold text-ink ${titleSize}`}>
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-lg leading-relaxed text-body">{subtitle}</p>}
    </div>
  );
}
