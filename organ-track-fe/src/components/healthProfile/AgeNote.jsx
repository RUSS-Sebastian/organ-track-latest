import { Info } from "lucide-react";
import { tr } from "../questions/questionsText";
import { MESSAGES } from "./profileSchema";

/** Spec 5.4 note for results pages, shown when the profile's birth year is under 18. */
export default function AgeNote({ lang, note, className = "" }) {
  if (note !== "under13" && note !== "under18") return null;
  return (
    <p
      role="note"
      className={`flex items-start gap-3 rounded-2xl bg-[#FFF8E6] p-4 leading-relaxed text-[#7A5200] [[data-lang=mm]_&]:leading-[1.8] ${className}`}
    >
      <Info size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{tr(MESSAGES.under18, lang)}</span>
    </p>
  );
}
