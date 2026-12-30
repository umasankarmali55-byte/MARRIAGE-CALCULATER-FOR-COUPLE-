import React from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookmarkPlus,
  Calculator,
  CalendarCheck2,
  CalendarHeart,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileDown,
  HeartHandshake,
  Info,
  Pencil,
  Printer,
  Share2,
  Users,
} from 'lucide-react';
import { CalculationResult } from '../lib/dateMath';
import {
  formatCalendarDate,
  formatDayMonth,
  formatYMD,
  Language,
  translations,
} from '../lib/i18n';
import { HusbandAvatar, WifeAvatar } from './Icons';

interface ResultsDashboardProps {
  result: CalculationResult | null;
  lang: Language;
  onEdit: () => void;
  onSwap: () => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
  onShare: () => void;
  onSaveHistory: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  result,
  lang,
  onEdit,
  onSwap,
  onPrint,
  onDownloadPdf,
  onShare,
  onSaveHistory,
}) => {
  const t = translations[lang];

  if (!result) {
    return (
      <section
        id="results"
        className="rounded-2xl border border-[#E5E8F0] bg-[#F6F8FB] p-8 sm:p-10 text-center"
      >
        <div className="mx-auto mb-4 flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FCE7EE] text-[#9D2853]">
          <CalendarHeart className="w-7 h-7" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-[#1B2A4A]">{t.noResultsTitle}</h2>
        <p className="mt-2 text-sm text-[#51607A] max-w-md mx-auto leading-relaxed">
          {t.noResultsBody}
        </p>
      </section>
    );
  }

  const showDays = result.marriageDate !== null;
  const showCurDays = result.accuracy === 'exact';
  const isExact = result.accuracy === 'exact';

  const criticalWarnings = result.issues.filter((i) => i.severity === 'error');
  const cautions = result.issues.filter((i) => i.severity === 'warning');
  const infoNotes = result.issues.filter((i) => i.severity === 'info');

  // Timeline proportions for visual life-to-marriage-to-present bars
  const hTotalSpan = Math.max(
    result.husband.currentAge.years + result.husband.currentAge.months / 12,
    1
  );
  const wTotalSpan = Math.max(
    result.wife.currentAge.years + result.wife.currentAge.months / 12,
    1
  );
  const maxSpan = Math.max(hTotalSpan, wTotalSpan);
  const hMarriedPct = result.husband.isMarriageAgeNegative
    ? 0
    : Math.min(
        100,
        Math.max(
          0,
          ((result.husband.marriageAge.years + result.husband.marriageAge.months / 12) /
            hTotalSpan) *
            100
        )
      );
  const wMarriedPct = result.wife.isMarriageAgeNegative
    ? 0
    : Math.min(
        100,
        Math.max(
          0,
          ((result.wife.marriageAge.years + result.wife.marriageAge.months / 12) / wTotalSpan) *
            100
        )
      );

  const anniversaryMilestone =
    result.anniversary?.milestoneKey ? t.milestones[result.anniversary.milestoneKey] : null;

  return (
    <section id="results" className="space-y-5">
      {/* Accuracy Header Line (Clean unboxed metadata style) */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1B2A4A]">{t.resultsHeading}</h2>
          <div className="mt-1 flex items-center gap-2 text-sm">
            {isExact ? (
              <CheckCircle2 className="w-4 h-4 text-[#1B2A4A] shrink-0" aria-hidden="true" />
            ) : (
              <Info className="w-4 h-4 text-[#9D2853] shrink-0" aria-hidden="true" />
            )}
            <span className={isExact ? 'font-semibold text-[#1B2A4A]' : 'font-semibold text-[#9D2853]'}>
              {isExact
                ? t.exactAccuracyLabel
                : result.accuracy === 'estimated-months'
                ? t.estimatedMonthsLabel
                : t.estimatedYearsLabel}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#51607A] max-w-xl leading-relaxed">
            {isExact
              ? t.exactAccuracySub
              : result.accuracy === 'estimated-months'
              ? t.estimatedMonthsSub
              : t.estimatedYearsSub}
          </p>
        </div>
      </div>

      {/* Critical Negative-Age / Inconsistent Warnings */}
      {criticalWarnings.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 space-y-1.5"
        >
          {criticalWarnings.map((issue, idx) => (
            <div key={idx} className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-medium leading-relaxed">{t.issues[issue.code]}</span>
            </div>
          ))}
        </div>
      )}

      {/* Non-blocking Informational Cautions (e.g., < 18 years) */}
      {cautions.length > 0 && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-1.5"
        >
          {cautions.map((issue, idx) => (
            <div key={idx} className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{t.issues[issue.code]}</span>
            </div>
          ))}
        </div>
      )}

      {/* Two Attractive Side-by-Side Cards: HUSBAND & WIFE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
        {/* HUSBAND CARD (Navy Blue) */}
        <article className="flex flex-col rounded-2xl sm:rounded-3xl border border-[#DCE2EE] bg-white overflow-hidden shadow-[0_8px_28px_-12px_rgba(27,42,74,0.14)]">
          <div className="flex items-center justify-between gap-3 bg-gradient-to-br from-[#1B2A4A] to-[#263E6D] px-5 py-4 text-white">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold tracking-wider">{t.husbandUpper}</h3>
              <p className="text-xs text-[#D3DCEE] mt-0.5 truncate">
                {result.husband.dob
                  ? `${t.dateOfBirth}: ${formatCalendarDate(result.husband.dob, lang)}`
                  : `${t.estimatedBirthYear}: ~${result.husband.estimatedBirthYear}`}
              </p>
            </div>
            <HusbandAvatar className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
          </div>

          <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between bg-[#F6F8FB]">
            <div>
              <p className="text-xs font-semibold text-[#51607A]">{t.ageAtMarriage}</p>
              <div
                className={`mt-1.5 text-3xl sm:text-[34px] font-bold tracking-tight tabular-nums leading-tight ${
                  result.husband.isMarriageAgeNegative ? 'text-red-700' : 'text-[#1B2A4A]'
                }`}
              >
                {result.husband.isMarriageAgeNegative ? '−' : ''}
                {result.husband.marriageAge.years}{' '}
                <span className="text-base font-semibold text-[#51607A]">{t.yearsUnit}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#51607A] tabular-nums">
                <span>
                  {result.husband.marriageAge.years} {t.yearsUnit}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {result.husband.marriageAge.months} {t.monthsUnit}
                </span>
                {showDays && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {result.husband.marriageAge.days} {t.daysUnit}
                    </span>
                  </>
                )}
              </div>
              {result.husband.isMarriageAgeNegative && (
                <p className="mt-2 text-xs font-semibold text-red-700">{t.negativeAgeTag}</p>
              )}
            </div>

            <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-[#E1E6F0] space-y-1">
              <p className="text-xs text-[#51607A]">{t.currentRefAge}</p>
              <p className="text-sm sm:text-base font-bold text-[#1B2A4A] tabular-nums">
                {formatYMD(result.husband.currentAge, lang, showCurDays)}
              </p>
              {result.husband.totalDaysAtMarriage !== null && (
                <p className="text-xs text-[#6E7B94] tabular-nums">
                  {t.totalDaysLabel}: {result.husband.totalDaysAtMarriage.toLocaleString()} {t.daysUnit}
                </p>
              )}
            </div>
          </div>
        </article>

        {/* WIFE CARD (Soft Pink) */}
        <article className="flex flex-col rounded-2xl sm:rounded-3xl border border-[#F2AEC4] bg-white overflow-hidden shadow-[0_8px_28px_-12px_rgba(157,40,83,0.14)]">
          <div className="flex items-center justify-between gap-3 bg-gradient-to-br from-[#FCE7EE] to-[#F9D6E2] px-5 py-4 text-[#9D2853]">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold tracking-wider">{t.wifeUpper}</h3>
              <p className="text-xs text-[#7D3A54] mt-0.5 truncate">
                {result.wife.dob
                  ? `${t.dateOfBirth}: ${formatCalendarDate(result.wife.dob, lang)}`
                  : `${t.estimatedBirthYear}: ~${result.wife.estimatedBirthYear}`}
              </p>
            </div>
            <WifeAvatar className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
          </div>

          <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between bg-[#FDF4F7]">
            <div>
              <p className="text-xs font-semibold text-[#7D3A54]">{t.ageAtMarriage}</p>
              <div
                className={`mt-1.5 text-3xl sm:text-[32px] font-bold tracking-tight tabular-nums leading-tight ${
                  result.wife.isMarriageAgeNegative ? 'text-red-700' : 'text-[#9D2853]'
                }`}
              >
                {result.wife.isMarriageAgeNegative ? '−' : ''}
                {result.wife.marriageAge.years}{' '}
                <span className="text-base font-semibold text-[#7D3A54]">{t.yearsUnit}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#7D3A54] tabular-nums">
                <span>
                  {result.wife.marriageAge.years} {t.yearsUnit}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {result.wife.marriageAge.months} {t.monthsUnit}
                </span>
                {showDays && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {result.wife.marriageAge.days} {t.daysUnit}
                    </span>
                  </>
                )}
              </div>
              {result.wife.isMarriageAgeNegative && (
                <p className="mt-2 text-xs font-semibold text-red-700">{t.negativeAgeTag}</p>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-[#F4D0DC] space-y-1">
              <p className="text-xs text-[#7D3A54]">{t.currentRefAge}</p>
              <p className="text-base font-bold text-[#9D2853] tabular-nums">
                {formatYMD(result.wife.currentAge, lang, showCurDays)}
              </p>
              {result.wife.totalDaysAtMarriage !== null && (
                <p className="text-xs text-[#8E566C] tabular-nums">
                  {t.totalDaysLabel}: {result.wife.totalDaysAtMarriage.toLocaleString()} {t.daysUnit}
                </p>
              )}
            </div>
          </div>
        </article>
      </div>

      {/* Marriage Summary Panel — Colored Square Tabs with Icons */}
      <div className="rounded-2xl sm:rounded-3xl border border-[#E5E8F0] bg-white p-4 sm:p-6 shadow-[0_8px_28px_-14px_rgba(27,42,74,0.10)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1B2A4A] text-white flex items-center justify-center shrink-0">
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-[#1B2A4A]">{t.marriageSummary}</h3>
        </div>

        <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Age Difference Tile (Navy tint) */}
          <div className="rounded-xl border border-[#CDD8EE] bg-[#EEF3FB] p-3.5 sm:p-4 flex flex-col justify-between min-h-[124px] sm:min-h-[132px]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#1B2A4A] text-white flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-[11px] sm:text-xs font-semibold text-[#425578] leading-snug">
                {t.ageDifference}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-[#1B2A4A] tabular-nums leading-tight">
                {result.olderSpouse === 'same'
                  ? t.sameAge
                  : formatYMD(result.ageDifference, lang, showCurDays)}
              </p>
              {result.olderSpouse !== 'same' && (
                <p className="mt-0.5 text-[11px] text-[#51607A] leading-tight">
                  {result.olderSpouse === 'husband' ? t.husbandOlderBy : t.wifeOlderBy}
                </p>
              )}
            </div>
          </div>

          {/* Time Married Tile (Soft Pink tint) */}
          <div className="rounded-xl border border-[#F2C3D4] bg-[#FDF0F5] p-3.5 sm:p-4 flex flex-col justify-between min-h-[124px] sm:min-h-[132px]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#B83766] text-white flex items-center justify-center shrink-0">
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-[11px] sm:text-xs font-semibold text-[#8E3557] leading-snug">
                {t.yearsMarried}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-[#9D2853] tabular-nums leading-tight">
                {formatYMD(result.yearsMarried, lang, showDays)}
              </p>
              {result.totalDaysMarried !== null && (
                <p className="mt-0.5 text-[11px] text-[#8E4B64] tabular-nums leading-tight">
                  {result.totalDaysMarried.toLocaleString()} {t.daysUnit}
                </p>
              )}
            </div>
          </div>

          {/* Marriage Date / Est. Year Tile (Soft Indigo tint) */}
          <div className="rounded-xl border border-[#D4DAF2] bg-[#F2F4FC] p-3.5 sm:p-4 flex flex-col justify-between min-h-[124px] sm:min-h-[132px]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#3C4F8A] text-white flex items-center justify-center shrink-0">
                <CalendarHeart className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-[11px] sm:text-xs font-semibold text-[#475585] leading-snug">
                {result.marriageDate ? t.marriageDate : t.estMarriageYear}
              </p>
              <p className="mt-0.5 text-base sm:text-lg font-bold text-[#273666] tabular-nums leading-tight">
                {result.marriageDate
                  ? formatCalendarDate(result.marriageDate, lang)
                  : `~${result.estimatedMarriageYear}`}
              </p>
            </div>
          </div>

          {/* Anniversary Tile (Blush Rose tint, shown when exact marriage date available) */}
          {result.anniversary && (
            <div className="rounded-xl border border-[#EDB8CA] bg-[#FCE7EE] p-3.5 sm:p-4 flex flex-col justify-between min-h-[124px] sm:min-h-[132px]">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-lg bg-[#9D2853] text-white flex items-center justify-center shrink-0">
                  <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-[11px] sm:text-xs font-semibold text-[#84294A] leading-snug">
                  {t.anniversaryDate}
                </p>
                <p className="mt-0.5 text-base sm:text-lg font-bold text-[#8A1F46] tabular-nums leading-tight">
                  {formatDayMonth(result.anniversary.day, result.anniversary.month, lang)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#7D3A54] leading-tight">
                  {anniversaryMilestone ? `${anniversaryMilestone} · ` : ''}
                  {result.anniversary.daysUntilNext === 0
                    ? t.todayAnniversary
                    : `${result.anniversary.daysUntilNext} ${t.daysAway}`}
                </p>
              </div>
            </div>
          )}

          {/* Reference Date Tile (Soft Teal-Slate tint) */}
          <div className="rounded-xl border border-[#C7DCE4] bg-[#EFF7FA] p-3.5 sm:p-4 flex flex-col justify-between min-h-[124px] sm:min-h-[132px]">
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#2B6478] text-white flex items-center justify-center shrink-0">
                <Clock3 className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-[11px] sm:text-xs font-semibold text-[#335F6F] leading-snug">
                {t.referenceDate}
              </p>
              <p className="mt-0.5 text-sm sm:text-base font-bold text-[#1D4857] tabular-nums leading-tight">
                {formatCalendarDate(result.referenceDate, lang)}
              </p>
            </div>
          </div>

          {/* Calculation Basis Tile (Soft Plum-Slate tint) */}
          <div
            className={`rounded-xl border border-[#DED8EC] bg-[#F6F4FA] p-3.5 sm:p-4 flex flex-col justify-between min-h-[124px] sm:min-h-[132px] ${
              result.anniversary ? '' : 'col-span-2 lg:col-span-1'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#5A4C7C] text-white flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-[11px] sm:text-xs font-semibold text-[#554778] leading-snug">
                {t.formulaUsed}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#3D3259] tabular-nums leading-snug break-words">
                {result.formulaSummary}
              </p>
            </div>
          </div>
        </div>

        {/* Visual Timeline Comparison */}
        {!result.husband.isMarriageAgeNegative && !result.wife.isMarriageAgeNegative && (
          <div className="mt-5 pt-5 border-t border-[#EEF1F7]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#51607A] mb-3">
              <span>{t.timelineHeading}</span>
              <span className="tabular-nums font-normal text-[#6E7B94]">
                {t.birth} · {t.marriage} · {t.present}
              </span>
            </div>

            <div className="space-y-3">
              {/* Husband Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#1B2A4A]">{t.husband}</span>
                  <span className="tabular-nums text-[#51607A]">
                    {result.husband.marriageAge.years}y → {result.husband.currentAge.years}y
                  </span>
                </div>
                <div className="flex justify-end">
                  <div
                    className="h-3 rounded-full bg-[#E5E8F0] overflow-hidden flex"
                    style={{ width: `${Math.max((hTotalSpan / maxSpan) * 100, 12)}%` }}
                  >
                    <div
                      className="h-full bg-[#9AA9C6]"
                      style={{ width: `${hMarriedPct}%` }}
                      title={t.ageAtMarriage}
                    />
                    <div
                      className="h-full bg-[#1B2A4A]"
                      style={{ width: `${100 - hMarriedPct}%` }}
                      title={t.yearsMarried}
                    />
                  </div>
                </div>
              </div>

              {/* Wife Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#9D2853]">{t.wife}</span>
                  <span className="tabular-nums text-[#7D3A54]">
                    {result.wife.marriageAge.years}y → {result.wife.currentAge.years}y
                  </span>
                </div>
                <div className="flex justify-end">
                  <div
                    className="h-3 rounded-full bg-[#FCE7EE] overflow-hidden flex"
                    style={{ width: `${Math.max((wTotalSpan / maxSpan) * 100, 12)}%` }}
                  >
                    <div
                      className="h-full bg-[#F2AEC4]"
                      style={{ width: `${wMarriedPct}%` }}
                      title={t.ageAtMarriage}
                    />
                    <div
                      className="h-full bg-[#C2416C]"
                      style={{ width: `${100 - wMarriedPct}%` }}
                      title={t.yearsMarried}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Future / Estimate Info Footer */}
        {infoNotes.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#EEF1F7] space-y-1 text-xs text-[#6E7B94]">
            {infoNotes.map((note, idx) => (
              <p key={idx}>{t.issues[note.code]}</p>
            ))}
          </div>
        )}

        {/* Action Buttons Row — Neat 2-column grid on mobile, inline flex on desktop */}
        <div className="mt-6 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 no-print">
          <button
            type="button"
            onClick={onDownloadPdf}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 min-h-[46px] sm:min-h-[44px] px-4 py-2 rounded-xl bg-[#1B2A4A] text-white text-sm font-semibold hover:bg-[#253860] active:scale-[0.98] transition-all cursor-pointer shadow-xs"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#F6F8FB] border border-[#E5E8F0] text-[#1B2A4A] text-sm font-semibold hover:bg-[#EEF1F7] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.printReport}</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#FDF4F7] border border-[#F2AEC4] text-[#9D2853] text-sm font-semibold hover:bg-[#FCE7EE] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.shareResults}</span>
          </button>

          <button
            type="button"
            onClick={onSaveHistory}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-white border border-[#E5E8F0] text-[#1B2A4A] text-sm font-medium hover:bg-[#F6F8FB] active:scale-[0.98] transition-all cursor-pointer"
          >
            <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.saveToHistory}</span>
          </button>

          <button
            type="button"
            onClick={onSwap}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E8F0] text-[#51607A] text-sm font-medium hover:bg-[#F6F8FB] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.swap}</span>
          </button>

          <button
            type="button"
            onClick={onEdit}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5E8F0] text-[#51607A] text-sm font-medium hover:bg-[#F6F8FB] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.editInput}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
