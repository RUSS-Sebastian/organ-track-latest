import { useNavigate, useParams } from "react-router-dom";
import { ArrowRight, CircleCheck, House, Siren, Stethoscope } from "lucide-react";
import { useUser } from "../context/UserContext";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import { StatusCard } from "../components/questions/QuestionParts";
import { qText, tr } from "../components/questions/questionsText";
import { rText } from "../components/symptoms/resultText";

/**
 * /thanks/:type/:reportId?  Shown after a questionnaire is sent.
 * "syms": the symptom result is already generated, so offer to open it.
 * "daily": the organ report is still being prepared (the daily check-in now
 * shows this message in place, but the URL keeps working).
 */
export default function Thanks() {
  const navigate = useNavigate();
  const { type, reportId } = useParams();
  const { user } = useUser();
  const lang = user?.language_preference === "Bur" ? "mm" : "en";
  const isSymptom = type === "syms";

  return (
    <div data-lang={lang} className="mx-auto w-full max-w-[1120px] py-4 font-display sm:py-10">
      {isSymptom ? (
        <StatusCard icon={CircleCheck} title={tr(rText.thanksTitle, lang)} text={tr(rText.thanksText, lang)}>
          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(reportId ? `/trackResult/${reportId}` : "/track")}
              className={btnPrimary}
              data-autofocus
            >
              {tr(rText.viewResult, lang)}
              <ArrowRight size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => navigate("/track")} className={btnSecondary}>
              <Stethoscope size={20} aria-hidden="true" />
              {tr(rText.backShort, lang)}
            </button>
          </div>
          <p className="mt-8 flex items-start gap-3 rounded-2xl border border-[#F5C2C2] bg-[#FFF5F5] p-4 text-left leading-relaxed text-[#5C2626]">
            <Siren size={20} className="mt-0.5 shrink-0 text-[#E5484D]" aria-hidden="true" />
            {tr(rText.thanksUrgent, lang)}
          </p>
        </StatusCard>
      ) : (
        <StatusCard icon={CircleCheck} title={tr(qText.successTitle, lang)} text={tr(qText.successText, lang)}>
          <button type="button" onClick={() => navigate("/")} className={btnPrimary} data-autofocus>
            <House size={20} aria-hidden="true" />
            {tr(qText.goHome, lang)}
          </button>
        </StatusCard>
      )}
    </div>
  );
}
