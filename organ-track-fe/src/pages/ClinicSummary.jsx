import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BriefcaseMedical,
  CalendarDays,
  Check,
  Eye,
  FileText,
  HeartPulse,
  Info,
  Loader2,
  Pill,
  Printer,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  WifiOff,
} from "lucide-react";
import axios from "../api/axios";
import { useUser } from "../context/UserContext";
import { checkInDateString, getDayResetHour } from "../utils/checkInClock";
import { LanguageToggle } from "../components/landing/LandingHeader";
import { btnPrimary, btnSecondary } from "../components/landing/styles";
import usePrivacyMask, { useMaskRevealMap } from "../components/checkin/usePrivacyMask";
import PrivacyMaskToggle from "../components/checkin/PrivacyMaskToggle";
import { improvingBadgeText, isImprovingHabit } from "../components/organ/buildUpLogic";
import MeasurementSparkline from "../components/clinic/MeasurementSparkline";
import {
  DAYS_OPTIONS,
  formatBp,
  formatClinicDate,
  formatClinicDigits,
  formatMoodScore,
  hasAnyMeasurement,
  isSectionStale,
  normalizeConditionItems,
  normalizeMedicineItems,
  shouldMaskItem,
  warningTone,
} from "../components/clinic/clinicSummaryLogic";
import { isPrivateOrgan } from "../components/questions/organKeys";
import {
  csText,
  csTr,
  translateOrganName,
  translateProfileItem,
} from "../components/clinic/clinicSummaryText";

const cardCls = "rounded-3xl border border-line bg-white p-5 sm:p-6";

const WARNING_BADGE_CLS = {
  red: "border-[#F3C4C4] bg-[#FDE8E8] text-[#B91C1C]",
  amber: "border-[#F2D57E] bg-[#FFF4CC] text-[#7A5200]",
  slate: "border-slate-200 bg-slate-100 text-slate-700",
};

function RevealButton({ lang, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-left text-sm font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50"
    >
      <Eye size={18} className="shrink-0" aria-hidden="true" />
      <span>{label ?? csTr(csText.privateReveal, lang)}</span>
    </button>
  );
}

function MedicineBagsBanner({ lang }) {
  const isMm = lang === "mm";
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3.5 text-sm font-semibold text-brand-900"
    >
      <BriefcaseMedical size={19} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
      <p className={isMm ? "leading-[1.85]" : "leading-relaxed"}>{csTr(csText.medicineBagsBanner, lang)}</p>
    </div>
  );
}

function SectionUpdatedMeta({ date, referenceDate, lang }) {
  if (!date) return null;
  const isMm = lang === "mm";
  const stale = isSectionStale(date, referenceDate, 180);
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
      <span className={`font-medium text-muted ${isMm ? "leading-[1.7]" : ""}`}>
        {csTr(csText.lastUpdated, lang, { date: formatClinicDate(date, lang) })}
      </span>
      {stale && (
        <span className="inline-flex rounded-full border border-[#F2D57E] bg-[#FFF4CC] px-2.5 py-0.5 font-semibold text-[#7A5200]">
          {csTr(csText.mayNeedUpdating, lang)}
        </span>
      )}
    </div>
  );
}

function DisclaimerBox({ lang }) {
  const isMm = lang === "mm";
  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-2xl border border-[#E7DEC3] bg-[#FFFDF5] px-4 py-3.5 text-sm text-ink"
    >
      <Info size={18} className="mt-0.5 shrink-0 text-[#8A6200]" aria-hidden="true" />
      <p className={isMm ? "leading-[1.85]" : "leading-relaxed"}>{csTr(csText.disclaimer, lang)}</p>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div aria-hidden="true" className="space-y-5 animate-pulse motion-reduce:animate-none">
      <div className="h-44 rounded-3xl bg-white" />
      <div className="h-52 rounded-3xl bg-white" />
      <div className="h-44 rounded-3xl bg-white" />
      <div className="h-48 rounded-3xl bg-white" />
    </div>
  );
}

function TagList({ items, emptyText, isMm, translator, lang }) {
  if (!items || items.length === 0) {
    return <p className={`text-muted ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>{emptyText}</p>;
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={`inline-flex items-center rounded-full border border-line bg-[#F4F8F6] px-3 py-1 text-sm font-semibold text-ink ${
            isMm ? "leading-[1.7]" : "leading-snug"
          }`}
        >
          {translator ? translator(item, lang) : item}
        </li>
      ))}
    </ul>
  );
}

function PatientBackgroundSection({ profile, referenceDate, lang, maskOn, revealedKeys, onReveal }) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const hasProfile = Boolean(profile?.has_profile);
  const sectionDates = profile?.section_dates ?? {};
  const conditionItems = normalizeConditionItems(profile?.conditions);
  const medicineItems = normalizeMedicineItems(profile?.medicines, profile?.medicine_details);

  const genderLabel = profile?.gender ? csTr(csText.genderValues[profile.gender] ?? { en: profile.gender, mm: profile.gender }, lang) : csTr(csText.notRecorded, lang);
  const ageLabel =
    profile?.age !== null && profile?.age !== undefined
      ? csTr(csText.years, lang, { n: formatClinicDigits(profile.age, lang) })
      : csTr(csText.notRecorded, lang);
  const pregnantLabel = profile?.pregnant
    ? profile.pregnancy_weeks
      ? csTr(csText.pregnantWithWeeks, lang, { n: formatClinicDigits(profile.pregnancy_weeks, lang) })
      : csTr(csText.yes, lang)
    : null;

  return (
    <section aria-labelledby="clinic-bg-title" className={cardCls}>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <UserCheck size={22} aria-hidden="true" />
        </span>
        <h2 id="clinic-bg-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
          {csTr(csText.backgroundTitle, lang)}
        </h2>
      </div>

      {!hasProfile ? (
        <div className="mt-4 rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 p-4 sm:p-5">
          {pregnantLabel && (
            <p className="mb-3 inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-900">
              {csTr(csText.pregnant, lang)}: {pregnantLabel}
            </p>
          )}
          <p className={`font-bold text-ink ${leading}`}>{csTr(csText.noProfileTitle, lang)}</p>
          <p className={`mt-1 text-body ${leading}`}>{csTr(csText.noProfileText, lang)}</p>
          <Link to="/health-profile" className={`${btnSecondary} print-hidden mt-4`}>
            {csTr(csText.fillProfile, lang)}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
            <dt className="text-sm font-semibold text-muted">{csTr(csText.age, lang)}</dt>
            <dd className={`mt-1 text-lg font-bold text-ink ${leading}`}>{ageLabel}</dd>
            <SectionUpdatedMeta date={sectionDates.body} referenceDate={referenceDate} lang={lang} />
          </div>

          <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
            <dt className="text-sm font-semibold text-muted">{csTr(csText.gender, lang)}</dt>
            <dd className={`mt-1 text-lg font-bold text-ink ${leading}`}>{genderLabel}</dd>
            <SectionUpdatedMeta date={sectionDates.body} referenceDate={referenceDate} lang={lang} />
          </div>

          {pregnantLabel && (
            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 sm:col-span-2">
              {maskOn && !revealedKeys["profile:pregnancy"] ? (
                <>
                  <dt className="text-sm font-semibold text-brand-800">{csTr(csText.privatePregnancy, lang)}</dt>
                  <dd className="mt-2">
                    <RevealButton
                      lang={lang}
                      label={csTr(csText.privatePregnancy, lang)}
                      onClick={() => onReveal("profile:pregnancy")}
                    />
                  </dd>
                </>
              ) : (
                <>
                  <dt className="text-sm font-semibold text-brand-800">{csTr(csText.pregnant, lang)}</dt>
                  <dd className={`mt-1 text-lg font-bold text-brand-900 ${leading}`}>{pregnantLabel}</dd>
                </>
              )}
              <SectionUpdatedMeta date={sectionDates.sex_health} referenceDate={referenceDate} lang={lang} />
            </div>
          )}

          <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
            <dt className="mb-2 text-sm font-semibold text-muted">{csTr(csText.conditions, lang)}</dt>
            <dd>
              {conditionItems.length === 0 ? (
                <p className={`text-muted ${leading}`}>{csTr(csText.noneReported, lang)}</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {conditionItems.map((cond, idx) => {
                    const revealKey = `cond:${cond.key}-${idx}`;
                    const masked = shouldMaskItem(cond, maskOn, revealedKeys, revealKey);
                    if (masked) {
                      return (
                        <li key={revealKey} className="w-full sm:w-auto">
                          <RevealButton
                            lang={lang}
                            label={csTr(csText.privateCondition, lang)}
                            onClick={() => onReveal(revealKey)}
                          />
                        </li>
                      );
                    }
                    return (
                      <li
                        key={revealKey}
                        className={`inline-flex max-w-full items-center break-words rounded-full border border-line bg-[#F4F8F6] px-3 py-1 text-sm font-semibold text-ink ${
                          isMm ? "leading-[1.75]" : "leading-snug"
                        }`}
                      >
                        {translateProfileItem(cond.rawLabel, lang)}
                      </li>
                    );
                  })}
                </ul>
              )}
              <SectionUpdatedMeta date={sectionDates.conditions} referenceDate={referenceDate} lang={lang} />
            </dd>
          </div>

          <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
            <dt className="mb-2 text-sm font-semibold text-muted">{csTr(csText.medicines, lang)}</dt>
            <dd>
              {medicineItems.length === 0 ? (
                <p className={`text-muted ${leading}`}>{csTr(csText.noneReported, lang)}</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {medicineItems.map((med, idx) => {
                    const revealKey = `med:${med.key}-${idx}`;
                    const masked = shouldMaskItem(med, maskOn, revealedKeys, revealKey);
                    if (masked) {
                      return (
                        <li key={revealKey} className="w-full sm:w-auto">
                          <RevealButton
                            lang={lang}
                            label={csTr(csText.privateMedicine, lang)}
                            onClick={() => onReveal(revealKey)}
                          />
                        </li>
                      );
                    }
                    const category = translateProfileItem(med.rawLabel, lang);
                    const text = med.detail ? `${category} (${med.detail})` : category;
                    return (
                      <li
                        key={revealKey}
                        className={`inline-flex max-w-full items-center break-words rounded-full border border-line bg-[#F4F8F6] px-3 py-1 text-sm font-semibold text-ink ${
                          isMm ? "leading-[1.75]" : "leading-snug"
                        }`}
                      >
                        {text}
                      </li>
                    );
                  })}
                </ul>
              )}
              <SectionUpdatedMeta date={sectionDates.medicines} referenceDate={referenceDate} lang={lang} />
            </dd>
          </div>

          <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
            <dt className="mb-2 text-sm font-semibold text-muted">{csTr(csText.allergies, lang)}</dt>
            <dd>
              <TagList
                items={profile.allergies}
                emptyText={csTr(csText.noneReported, lang)}
                isMm={isMm}
                translator={translateProfileItem}
                lang={lang}
              />
              <SectionUpdatedMeta date={sectionDates.allergies} referenceDate={referenceDate} lang={lang} />
            </dd>
          </div>

          <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
            <dt className="mb-2 text-sm font-semibold text-muted">{csTr(csText.removedOrgans, lang)}</dt>
            <dd>
              <TagList
                items={profile.removed_organs}
                emptyText={csTr(csText.noneReported, lang)}
                isMm={isMm}
                translator={translateOrganName}
                lang={lang}
              />
              <SectionUpdatedMeta date={sectionDates.operations} referenceDate={referenceDate} lang={lang} />
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}

function WarningsSection({
  openSigns,
  recentWarnings,
  recentSymptomChecks = [],
  snoozedCount,
  lang,
  maskOn,
  revealedKeys,
  onReveal,
  onSnooze,
  snoozingId,
  snoozeError,
}) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const hasAny = openSigns.length > 0 || recentWarnings.length > 0 || recentSymptomChecks.length > 0;

  return (
    <section aria-labelledby="clinic-warnings-title" className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FFF4CC] text-[#7A5200]">
            <ShieldAlert size={22} aria-hidden="true" />
          </span>
          <h2 id="clinic-warnings-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
            {csTr(csText.warningsTitle, lang)}
          </h2>
        </div>

        {snoozedCount > 0 && (
          <span className="text-xs font-semibold text-muted">
            {csTr(csText.snoozedCountNote, lang, { n: formatClinicDigits(snoozedCount, lang) })}
          </span>
        )}
      </div>

      {!hasAny ? (
        <p className={`mt-4 text-body ${leading}`}>{csTr(csText.emptyWarnings, lang)}</p>
      ) : (
        <div className="mt-5 space-y-6">
          {openSigns.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-muted">
                {csTr(csText.openSignsSub, lang)}
              </h3>
              <ul className="mt-3 space-y-3">
                {openSigns.map((sign) => {
                  const key = `open:${sign.id ?? sign.sign_code}`;
                  const masked = shouldMaskItem(sign, maskOn, revealedKeys, key);
                  const statusLabel = csTr(
                    csText.signStatus[sign.status] ?? { en: sign.status, mm: sign.status },
                    lang,
                  );
                  const label = isMm && sign.label_mm ? sign.label_mm : sign.label_en;
                  return (
                    <li
                      key={key}
                      className="flex flex-col gap-3 rounded-2xl border border-line bg-[#FAFDFB] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex rounded-full border border-[#F2D57E] bg-[#FFF4CC] px-2.5 py-0.5 text-xs font-bold text-[#7A5200]">
                            {statusLabel}
                          </span>
                          {sign.opened_on && (
                            <span className="text-xs font-semibold text-muted">
                              {csTr(csText.openedOn, lang, { date: formatClinicDate(sign.opened_on, lang) })}
                            </span>
                          )}
                        </div>
                        {masked ? (
                          <div className="pt-1">
                            <RevealButton lang={lang} onClick={() => onReveal(key)} />
                          </div>
                        ) : (
                          <p className={`break-words font-bold text-ink ${leading}`}>{label}</p>
                        )}
                      </div>

                      {sign.snoozeable === true && (
                        <button
                          type="button"
                          disabled={snoozingId !== null}
                          onClick={() => onSnooze(sign)}
                          className="print-hidden inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60 sm:w-auto"
                        >
                          {snoozingId === sign.id ? (
                            <>
                              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                              {csTr(csText.snoozing, lang)}
                            </>
                          ) : (
                            <>
                              <Check size={17} aria-hidden="true" />
                              {csTr(csText.snoozeButton, lang)}
                            </>
                          )}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {snoozeError && (
                <p role="alert" className={`print-hidden mt-3 text-sm font-semibold text-[#B91C1C] ${leading}`}>
                  {snoozeError}
                </p>
              )}
            </div>
          )}

          {recentWarnings.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-muted">
                {csTr(csText.recentWarningsSub, lang)}
              </h3>
              <ul className="mt-3 space-y-3">
                {recentWarnings.map((w, idx) => {
                  const key = `warn:${w.code}-${w.option_no}-${w.date}-${idx}`;
                  const masked = shouldMaskItem(w, maskOn, revealedKeys, key);
                  const tone = warningTone(w.level);
                  const badgeCls = WARNING_BADGE_CLS[tone];
                  const levelText =
                    csTr(csText.warningLevels[w.level], lang) ||
                    (isMm && w.text_mm ? w.text_mm : w.text_en);
                  const signText = isMm && w.sign_mm ? w.sign_mm : w.sign_en;
                  const adviceText = isMm && w.text_mm ? w.text_mm : w.text_en;
                  return (
                    <li key={key} className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${badgeCls}`}>
                          {tone === "red" && <AlertTriangle size={13} aria-hidden="true" />}
                          {levelText}
                        </span>
                        {w.date && (
                          <span className="text-xs font-semibold text-muted">
                            {formatClinicDate(w.date, lang)}
                          </span>
                        )}
                      </div>
                      <div className="mt-2">
                        {masked ? (
                          <RevealButton lang={lang} onClick={() => onReveal(key)} />
                        ) : (
                          <>
                            <p className={`font-bold text-ink ${leading}`}>{signText || adviceText}</p>
                            {adviceText && signText && adviceText !== signText && (
                              <p className={`mt-1 text-sm text-body ${leading}`}>{adviceText}</p>
                            )}
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {recentSymptomChecks.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-muted">
                {csTr(csText.recentSymptomChecksSub, lang)}
              </h3>
              <ul className="mt-3 space-y-3">
                {recentSymptomChecks.map((sc) => {
                  const key = `sc:${sc.id}`;
                  const masked = shouldMaskItem(sc, maskOn, revealedKeys, key);
                  const tone = warningTone(sc.urgency_level);
                  const badgeCls = WARNING_BADGE_CLS[tone];
                  const levelText =
                    csTr(csText.warningLevels[sc.urgency_level], lang) || sc.urgency_level;
                  const titleText = isMm && sc.title_mm ? sc.title_mm : sc.title_en;
                  return (
                    <li key={key} className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${badgeCls}`}>
                            {tone === "red" && <AlertTriangle size={13} aria-hidden="true" />}
                            {levelText}
                          </span>
                          {sc.status === "resolved" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-900">
                              <Check size={12} aria-hidden="true" />
                              {csTr(csText.symptomCheckResolved, lang)}
                            </span>
                          )}
                        </div>
                        {sc.date && (
                          <span className="text-xs font-semibold text-muted">
                            {formatClinicDate(sc.date, lang)}
                          </span>
                        )}
                      </div>
                      <div className="mt-2">
                        {masked ? (
                          <RevealButton lang={lang} onClick={() => onReveal(key)} />
                        ) : (
                          <p className={`font-bold text-ink ${leading}`}>{titleText}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function MeasurementCard({ kind, title, entries, renderValue, lang }) {
  if (!entries || entries.length === 0) return null;
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.8]" : "leading-relaxed";

  return (
    <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
      <h3 className={`text-sm font-bold text-muted ${isMm ? "leading-[1.7]" : ""}`}>{title}</h3>
      {entries.length >= 2 && (
        <div className="mt-2.5">
          <MeasurementSparkline kind={kind} title={title} entries={entries} lang={lang} />
        </div>
      )}
      <ul className="mt-2.5 space-y-2">
        {entries.map((entry, idx) => (
          <li
            key={`${entry.date ?? idx}-${idx}`}
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t border-line pt-2 first:border-t-0 first:pt-0"
          >
            <div className={`min-w-0 font-bold text-ink ${leading}`}>{renderValue(entry)}</div>
            {entry.date && (
              <span className="text-xs font-semibold text-muted">{formatClinicDate(entry.date, lang)}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MeasurementsAndMoodSection({
  measurements,
  medicationAdherence,
  mood,
  lang,
  maskOn,
  revealedKeys,
  onReveal,
}) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";
  const hasMeasurements = hasAnyMeasurement(measurements);
  const hasAdherence =
    medicationAdherence &&
    typeof medicationAdherence === "object" &&
    Number(medicationAdherence.answered_days) > 0;
  const hasMood = mood.length > 0;

  return (
    <section aria-labelledby="clinic-meas-title" className={cardCls}>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <HeartPulse size={22} aria-hidden="true" />
        </span>
        <h2 id="clinic-meas-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
          {csTr(csText.measurementsTitle, lang)}
        </h2>
      </div>

      {!hasMeasurements && !hasAdherence && !hasMood ? (
        <p className={`mt-4 text-body ${leading}`}>{csTr(csText.emptyMeasurements, lang)}</p>
      ) : (
        <div className="mt-5 space-y-6">
          {hasMeasurements && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <MeasurementCard
                kind="bp"
                title={csTr(csText.bp, lang)}
                entries={measurements.bp}
                lang={lang}
                renderValue={(e) => formatBp(e, lang)}
              />
              <MeasurementCard
                kind="sugar"
                title={csTr(csText.sugar, lang)}
                entries={measurements.sugar}
                lang={lang}
                renderValue={(e) => {
                  const timing = isMm && e.timing_mm ? e.timing_mm : e.timing_en;
                  return (
                    <>
                      <span>{formatClinicDigits(e.mg_dl, lang)} mg/dL</span>
                      {timing && <span className="block text-xs font-medium text-body">{timing}</span>}
                    </>
                  );
                }}
              />
              <MeasurementCard
                kind="hba1c"
                title={csTr(csText.hba1c, lang)}
                entries={measurements.hba1c}
                lang={lang}
                renderValue={(e) => `${formatClinicDigits(e.percent, lang)}%`}
              />
              <MeasurementCard
                kind="weight"
                title={csTr(csText.weight, lang)}
                entries={measurements.weight}
                lang={lang}
                renderValue={(e) => `${formatClinicDigits(e.kg, lang)} kg`}
              />
              <MeasurementCard
                kind="waist"
                title={csTr(csText.waist, lang)}
                entries={measurements.waist}
                lang={lang}
                renderValue={(e) => `${formatClinicDigits(e.cm, lang)} cm`}
              />
            </div>
          )}

          {hasAdherence && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-[#FAFDFB] p-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <Pill size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className={`text-sm font-bold text-muted ${isMm ? "leading-[1.7]" : ""}`}>
                    {csTr(csText.adherenceTitle, lang)}
                  </h3>
                  <p className={`mt-0.5 text-base font-extrabold text-ink ${leading}`}>
                    {csTr(csText.adherenceCount, lang, {
                      taken: formatClinicDigits(medicationAdherence.taken_days ?? 0, lang),
                      answered: formatClinicDigits(medicationAdherence.answered_days, lang),
                    })}
                  </p>
                </div>
              </div>
              <span className="inline-flex rounded-full bg-brand-100 px-3 py-1 text-sm font-bold text-brand-800">
                {formatClinicDigits(medicationAdherence.taken_days ?? 0, lang)} /{" "}
                {formatClinicDigits(medicationAdherence.answered_days, lang)}
              </span>
            </div>
          )}

          {hasMood && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-muted">
                {csTr(csText.moodSub, lang)}
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mood.map((entry, idx) => {
                  const key = `mood:${entry.code}-${entry.date}-${idx}`;
                  const masked = shouldMaskItem(entry, maskOn, revealedKeys, key);
                  const elevated = Boolean(entry.elevated || entry.score >= 3);
                  const label = isMm && entry.label_mm ? entry.label_mm : entry.label_en;

                  if (masked) {
                    return (
                      <div key={key} className="rounded-2xl border border-line bg-[#FAFDFB] p-4">
                        <RevealButton lang={lang} onClick={() => onReveal(key)} />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={key}
                      className={`rounded-2xl border p-4 ${
                        elevated ? "border-amber-300 bg-amber-50/70" : "border-line bg-[#FAFDFB]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className={`font-bold text-ink ${leading}`}>{label}</p>
                        {entry.date && (
                          <span className="text-xs font-semibold text-muted">
                            {formatClinicDate(entry.date, lang)}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2.5">
                        <span className="text-xl font-extrabold text-ink">
                          {formatMoodScore(entry, lang)}
                        </span>
                        {elevated && (
                          <span className="inline-flex rounded-full bg-[#FFF4CC] px-3 py-0.5 text-xs font-bold text-[#7A5200]">
                            {csTr(csText.elevatedMoodBadge, lang)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function HabitBucket({ title, items, emptyText, tone, lang, maskOn, revealedKeys, onReveal }) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.8]" : "leading-relaxed";
  const isWatch = tone === "watch";
  const Icon = isWatch ? ArrowDown : ArrowUp;

  return (
    <div className="rounded-2xl border border-line bg-[#FAFDFB] p-4 sm:p-5">
      <div className="flex items-center gap-2.5">
        <span
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white ${
            isWatch ? "bg-[#C98A00]" : "bg-brand-600"
          }`}
        >
          <Icon size={17} aria-hidden="true" />
        </span>
        <h3 className={`text-base font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>{title}</h3>
      </div>

      {items.length === 0 ? (
        <p className={`mt-3 text-sm text-muted ${leading}`}>{emptyText}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item, idx) => {
            const key = `habit:${tone}:${item.code}-${idx}`;
            const masked = shouldMaskItem(item, maskOn, revealedKeys, key);
            const itemTitle = isMm && item.title_mm ? item.title_mm : item.title_en;
            const rawCount = isMm && item.count_text_mm ? item.count_text_mm : item.count_text_en;
            const countText = formatClinicDigits(rawCount, lang);

            return (
              <li key={key} className="rounded-2xl border border-line bg-white p-3.5">
                {masked ? (
                  <RevealButton lang={lang} onClick={() => onReveal(key)} />
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className={`break-words font-bold text-ink ${leading}`}>{itemTitle}</p>
                      {countText && (
                        <span className="text-sm font-semibold text-body">{countText}</span>
                      )}
                    </div>
                    {isWatch && isImprovingHabit(item) && (
                      <div className="mt-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-0.5 text-xs font-bold text-brand-800">
                          <TrendingUp size={14} className="shrink-0 text-brand-700" aria-hidden="true" />
                          <span>{improvingBadgeText(lang)}</span>
                        </span>
                      </div>
                    )}
                    {Array.isArray(item.organs) && item.organs.length > 0 && (
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {item.organs.map((org) => (
                          <li
                            key={org}
                            className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800"
                          >
                            {maskOn && isPrivateOrgan(org) ? csTr(csText.privateOrgan, lang) : translateOrganName(org, lang)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function HabitsSection({ habits, lang, maskOn, revealedKeys, onReveal }) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.8]" : "leading-relaxed";
  const watch = habits?.watch ?? [];
  const helping = habits?.helping ?? [];
  const hasAny = watch.length > 0 || helping.length > 0;

  return (
    <section aria-labelledby="clinic-habits-title" className={cardCls}>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
          <Activity size={22} aria-hidden="true" />
        </span>
        <h2 id="clinic-habits-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
          {csTr(csText.habitsTitle, lang)}
        </h2>
      </div>

      {!hasAny ? (
        <p className={`mt-4 text-body ${leading}`}>{csTr(csText.emptyHabits, lang)}</p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <HabitBucket
            title={csTr(csText.watchHabits, lang)}
            items={watch}
            emptyText={csTr(csText.emptyWatchHabits, lang)}
            tone="watch"
            lang={lang}
            maskOn={maskOn}
            revealedKeys={revealedKeys}
            onReveal={onReveal}
          />
          <HabitBucket
            title={csTr(csText.helpingHabits, lang)}
            items={helping}
            emptyText={csTr(csText.emptyHelpingHabits, lang)}
            tone="helping"
            lang={lang}
            maskOn={maskOn}
            revealedKeys={revealedKeys}
            onReveal={onReveal}
          />
        </div>
      )}
    </section>
  );
}

/** /clinic-summary: printable 7/14/30-day doctor summary sheet. */
export default function ClinicSummary() {
  const { user } = useUser();
  const navigate = useNavigate();
  const serverLang = user?.language_preference === "Bur" ? "mm" : "en";
  const [langOverride, setLangOverride] = useState(null); // { pref, lang } | null
  const lang = langOverride && langOverride.pref === user?.language_preference ? langOverride.lang : serverLang;
  const setLang = (nextLang) => setLangOverride({ pref: user?.language_preference, lang: nextLang });
  const isMm = lang === "mm";

  const [days, setDays] = useState(30);
  const [maskOn, setMaskOn] = usePrivacyMask();
  const [printUnmasked, setPrintUnmasked] = useState(false);
  const [showPrintPrompt, setShowPrintPrompt] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [snoozingId, setSnoozingId] = useState(null);
  const [snoozeError, setSnoozeError] = useState("");
  const [today, setToday] = useState(() => checkInDateString(new Date(), getDayResetHour(user?.id)));
  const activeMask = maskOn && !printUnmasked;
  const [revealedKeys, reveal] = useMaskRevealMap(activeMask);

  useEffect(() => {
    const syncToday = () => setToday(checkInDateString(new Date(), getDayResetHour(user?.id)));
    syncToday();
    window.addEventListener("dayResetHourChanged", syncToday);
    return () => window.removeEventListener("dayResetHourChanged", syncToday);
  }, [user?.id]);

  useEffect(() => {
    if (!printUnmasked) return undefined;
    const restore = () => setPrintUnmasked(false);
    window.addEventListener("afterprint", restore);
    const id = setTimeout(() => window.print(), 60);
    return () => {
      clearTimeout(id);
      window.removeEventListener("afterprint", restore);
    };
  }, [printUnmasked]);

  const requestKey = `${days}:${reloadKey}`;
  const [loaded, setLoaded] = useState({ key: null, data: null, error: false });

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/clinic-summary", { params: { today, days } })
      .then((res) => {
        if (!cancelled) setLoaded({ key: requestKey, data: res.data, error: false });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ key: requestKey, data: null, error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [today, days, requestKey]);

  const loading = loaded.key !== requestKey;
  const failed = !loading && loaded.error;
  const summary = !loading && !loaded.error ? loaded.data : null;

  const handleSnoozeSign = async (sign) => {
    if (!sign?.id || sign.snoozeable !== true || snoozingId !== null) return;
    setSnoozingId(sign.id);
    setSnoozeError("");
    try {
      await axios.post(`/open-signs/${sign.id}/snooze`, { today });
      setLoaded((prev) => {
        if (!prev.data) return prev;
        return {
          ...prev,
          data: {
            ...prev.data,
            open_signs: (prev.data.open_signs ?? []).filter((item) => item.id !== sign.id),
            snoozed_count: Number(prev.data.snoozed_count ?? 0) + 1,
          },
        };
      });
    } catch {
      setSnoozeError(csTr(csText.snoozeError, lang));
    } finally {
      setSnoozingId(null);
    }
  };
  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  const handlePrintClick = () => {
    if (maskOn) {
      setShowPrintPrompt(true);
      return;
    }
    window.print();
  };

  return (
    <div data-lang={lang} className="clinic-sheet mx-auto w-full max-w-[1040px] font-display">
      {/* Controls bar (hidden when printing) */}
      <div className="print-hidden mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-white px-4 font-semibold text-ink transition-colors hover:bg-brand-50"
          >
            <ArrowLeft size={20} aria-hidden="true" />
            {csTr(csText.back, lang)}
          </button>

          <LanguageToggle lang={lang} setLang={setLang} label={csTr(csText.language, lang)} />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label={csTr(csText.daysAria, lang)}
            className="inline-flex flex-wrap items-center rounded-full border border-line bg-white p-1"
          >
            {DAYS_OPTIONS.map((option) => {
              const active = days === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDays(option)}
                  className={`min-h-12 rounded-full px-4 text-sm font-semibold transition-colors ${
                    active ? "bg-brand-700 text-white" : "text-body hover:bg-brand-50 hover:text-ink"
                  }`}
                >
                  {csTr(csText.daysLabel, lang, { n: formatClinicDigits(option, lang) })}
                </button>
              );
            })}
          </div>

          <PrivacyMaskToggle maskOn={maskOn} onToggle={setMaskOn} lang={lang} compact />

          <button
            type="button"
            onClick={handlePrintClick}
            className={`${btnPrimary} text-sm sm:text-[1rem]`}
          >
            <Printer size={19} aria-hidden="true" />
            {csTr(csText.print, lang)}
          </button>
        </div>
      </div>

      {activeMask && (
        <p className="print-hidden mb-5 text-sm text-body">{csTr(csText.privateNote, lang)}</p>
      )}

      {showPrintPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-mask-title"
          className="print-hidden fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-xl">
            <h2 id="print-mask-title" className={`text-lg font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
              {csTr(csText.printMaskTitle, lang)}
            </h2>
            <p className={`mt-2 text-body ${isMm ? "leading-[1.8]" : "leading-relaxed"}`}>
              {csTr(csText.printMaskText, lang)}
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowPrintPrompt(false);
                  setPrintUnmasked(true);
                }}
                className={`${btnPrimary} w-full`}
              >
                {csTr(csText.printShowAll, lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPrintPrompt(false);
                  window.print();
                }}
                className={`${btnSecondary} w-full`}
              >
                {csTr(csText.printKeepHidden, lang)}
              </button>
              <button
                type="button"
                onClick={() => setShowPrintPrompt(false)}
                className="min-h-12 w-full rounded-full px-4 font-semibold text-body hover:bg-[#F4F8F6]"
              >
                {csTr(csText.printCancel, lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable summary header */}
      <header className={`${cardCls} mb-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.12em] text-brand-700">
              <FileText size={16} aria-hidden="true" />
              {csTr(csText.eyebrow, lang)}
            </p>
            <h1
              className={`mt-1 font-extrabold text-ink ${
                isMm
                  ? "text-[1.6rem] leading-[1.55]"
                  : "text-[1.85rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]"
              }`}
            >
              {csTr(csText.title, lang)}
            </h1>
            <p className={`mt-2 max-w-2xl text-body ${isMm ? "leading-[1.85]" : "leading-relaxed"}`}>
              {csTr(csText.subtitle, lang)}
            </p>
          </div>

          {summary && (
            <div className="flex flex-wrap items-center gap-2">
              {summary.start_date && summary.end_date && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#F4F8F6] px-3.5 py-1.5 text-sm font-semibold text-ink">
                  <CalendarDays size={16} className="text-brand-700" aria-hidden="true" />
                  {formatClinicDate(summary.start_date, lang)} – {formatClinicDate(summary.end_date, lang)}
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-brand-100 px-3.5 py-1.5 text-sm font-bold text-brand-800">
                {csTr(csText.checkInDays, lang, {
                  n: formatClinicDigits(summary.check_in_days ?? 0, lang),
                  days: formatClinicDigits(summary.days ?? days, lang),
                })}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-3">
          <DisclaimerBox lang={lang} />
          <MedicineBagsBanner lang={lang} />
        </div>
      </header>

      {loading && (
        <>
          <p className="sr-only" role="status">
            {csTr(csText.loading, lang)}
          </p>
          <SummarySkeleton />
        </>
      )}

      {failed && (
        <div role="alert" className={`${cardCls} p-8 text-center`}>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FDF0F0] text-[#B91C1C]">
            <WifiOff size={30} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-bold text-ink">{csTr(csText.errorTitle, lang)}</h2>
          <p className="mt-2 text-body">{csTr(csText.errorText, lang)}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className={`${btnPrimary} mt-6`}
          >
            <RotateCcw size={20} aria-hidden="true" />
            {csTr(csText.retry, lang)}
          </button>
        </div>
      )}

      {summary && (
        <div className="space-y-5">
          <PatientBackgroundSection
            profile={summary.profile}
            referenceDate={summary.end_date ?? today}
            lang={lang}
            maskOn={activeMask}
            revealedKeys={revealedKeys}
            onReveal={reveal}
          />

          <WarningsSection
            openSigns={summary.open_signs ?? []}
            recentWarnings={summary.recent_warnings ?? []}
            recentSymptomChecks={summary.recent_symptom_checks ?? []}
            snoozedCount={Number(summary.snoozed_count ?? 0)}
            lang={lang}
            maskOn={activeMask}
            revealedKeys={revealedKeys}
            onReveal={reveal}
            onSnooze={handleSnoozeSign}
            snoozingId={snoozingId}
            snoozeError={snoozeError}
          />

          <MeasurementsAndMoodSection
            measurements={summary.measurements ?? {}}
            medicationAdherence={summary.medication_adherence}
            mood={summary.mood ?? []}
            lang={lang}
            maskOn={activeMask}
            revealedKeys={revealedKeys}
            onReveal={reveal}
          />

          <HabitsSection
            habits={summary.habits ?? { watch: [], helping: [] }}
            lang={lang}
            maskOn={activeMask}
            revealedKeys={revealedKeys}
            onReveal={reveal}
          />

          <DisclaimerBox lang={lang} />
        </div>
      )}
    </div>
  );
}
