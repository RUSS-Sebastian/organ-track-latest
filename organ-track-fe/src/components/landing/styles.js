// Shared class names for the landing page.

export const container = "mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8";

// Large tap targets (48px+) and high-contrast colours for older users.
export const btnPrimary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-700 px-6 py-2.5 text-center text-[1.0625rem] font-semibold leading-snug text-white shadow-[0_10px_24px_-10px_rgba(11,122,62,0.65)] transition-colors duration-200 hover:bg-brand-800";

export const btnSecondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line bg-white px-6 py-2.5 text-center text-[1.0625rem] font-semibold leading-snug text-ink transition-colors duration-200 hover:border-brand-300 hover:bg-brand-50";

// Colours for the three organ statuses (same meaning as the app's badges).
export const statusStyles = {
  good: {
    dot: "bg-brand-500",
    pill: "bg-brand-100 text-brand-800",
    bar: "bg-brand-500",
    soft: "bg-brand-50",
  },
  moderate: {
    dot: "bg-[#F2B705]",
    pill: "bg-[#FFF4CC] text-[#7A5200]",
    bar: "bg-[#F2B705]",
    soft: "bg-[#FFFAEB]",
  },
  attention: {
    dot: "bg-[#E5484D]",
    pill: "bg-[#FDE8E8] text-[#B91C1C]",
    bar: "bg-[#E5484D]",
    soft: "bg-[#FFF5F5]",
  },
};
