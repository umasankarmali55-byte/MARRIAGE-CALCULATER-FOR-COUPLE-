import React from 'react';
import { CalculationResult } from '../lib/dateMath';
import {
  formatCalendarDate,
  formatDayMonth,
  formatYMD,
  Language,
  translations,
} from '../lib/i18n';

interface PrintReportProps {
  result: CalculationResult | null;
  lang: Language;
}

export const PrintReport: React.FC<PrintReportProps> = ({ result, lang }) => {
  if (!result) return null;
  const t = translations[lang];
  const showDays = result.marriageDate !== null;
  const showCurDays = result.accuracy === 'exact';
  const modeLabel =
    result.mode === 'knownAge'
      ? t.modeA
      : result.mode === 'marriageDate'
      ? t.modeB
      : t.modeC;

  const accuracyLabel =
    result.accuracy === 'exact'
      ? t.exactAccuracyLabel
      : result.accuracy === 'estimated-months'
      ? t.estimatedMonthsLabel
      : t.estimatedYearsLabel;

  const olderLabel =
    result.olderSpouse === 'same'
      ? t.sameAge
      : `${result.olderSpouse === 'husband' ? t.husbandOlderBy : t.wifeOlderBy} ${formatYMD(
          result.ageDifference,
          lang,
          showCurDays
        )}`;

  return (
    <div className="print-only text-[#1B2A4A]">
      <div className="bg-[#1B2A4A] text-white p-6 rounded-t-xl border-b-4 border-[#F2AEC4]">
        <h1 className="text-2xl font-bold">{t.reportTitle}</h1>
        <p className="text-sm text-[#FCE7EE] mt-1">{t.reportSubtitle}</p>
        <p className="text-xs text-[#DCE2EE] mt-2">
          {t.reportModeLabel}: {modeLabel} · {t.reportGeneratedOn}:{' '}
          {formatCalendarDate(result.referenceDate, lang)}
        </p>
      </div>

      <div className="p-6 border border-t-0 border-[#E5E8F0] rounded-b-xl space-y-6">
        <p className="text-sm font-semibold">{t.reportAccuracyLabel}: {accuracyLabel}</p>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#DCE2EE] bg-[#F6F8FB] p-4">
            <h2 className="text-xs font-bold tracking-wider text-[#1B2A4A]">{t.husbandUpper}</h2>
            <p className="text-xs text-[#51607A] mt-3">{t.ageAtMarriage}</p>
            <p className="text-2xl font-bold text-[#1B2A4A] tabular-nums">
              {result.husband.isMarriageAgeNegative ? '−' : ''}
              {formatYMD(result.husband.marriageAge, lang, showDays)}
            </p>
            <p className="text-xs text-[#51607A] mt-3">
              {t.currentRefAge}: {formatYMD(result.husband.currentAge, lang, showCurDays)}
            </p>
            <p className="text-xs text-[#51607A] mt-1">
              {result.husband.dob
                ? `${t.dateOfBirth}: ${formatCalendarDate(result.husband.dob, lang)}`
                : `${t.estimatedBirthYear}: ~${result.husband.estimatedBirthYear}`}
            </p>
          </div>

          <div className="rounded-xl border border-[#F2AEC4] bg-[#FDF4F7] p-4">
            <h2 className="text-xs font-bold tracking-wider text-[#9D2853]">{t.wifeUpper}</h2>
            <p className="text-xs text-[#7D3A54] mt-3">{t.ageAtMarriage}</p>
            <p className="text-2xl font-bold text-[#9D2853] tabular-nums">
              {result.wife.isMarriageAgeNegative ? '−' : ''}
              {formatYMD(result.wife.marriageAge, lang, showDays)}
            </p>
            <p className="text-xs text-[#7D3A54] mt-3">
              {t.currentRefAge}: {formatYMD(result.wife.currentAge, lang, showCurDays)}
            </p>
            <p className="text-xs text-[#7D3A54] mt-1">
              {result.wife.dob
                ? `${t.dateOfBirth}: ${formatCalendarDate(result.wife.dob, lang)}`
                : `${t.estimatedBirthYear}: ~${result.wife.estimatedBirthYear}`}
            </p>
          </div>
        </div>

        <table className="w-full text-sm border-collapse">
          <tbody>
            <tr className="border-b border-[#E5E8F0]">
              <td className="py-2.5 text-[#51607A]">{t.ageDifference}</td>
              <td className="py-2.5 font-bold text-right tabular-nums">{olderLabel}</td>
            </tr>
            <tr className="border-b border-[#E5E8F0]">
              <td className="py-2.5 text-[#51607A]">{t.yearsMarried}</td>
              <td className="py-2.5 font-bold text-right tabular-nums">
                {formatYMD(result.yearsMarried, lang, showDays)}
              </td>
            </tr>
            {result.marriageDate && (
              <tr className="border-b border-[#E5E8F0]">
                <td className="py-2.5 text-[#51607A]">{t.marriageDate}</td>
                <td className="py-2.5 font-bold text-right tabular-nums">
                  {formatCalendarDate(result.marriageDate, lang)}
                </td>
              </tr>
            )}
            {result.anniversary && (
              <tr className="border-b border-[#E5E8F0]">
                <td className="py-2.5 text-[#51607A]">{t.anniversaryDate}</td>
                <td className="py-2.5 font-bold text-right tabular-nums">
                  {formatDayMonth(result.anniversary.day, result.anniversary.month, lang)}
                </td>
              </tr>
            )}
            <tr className="border-b border-[#E5E8F0]">
              <td className="py-2.5 text-[#51607A]">{t.formulaUsed}</td>
              <td className="py-2.5 text-right text-xs">{result.formulaSummary}</td>
            </tr>
          </tbody>
        </table>

        {result.issues.filter((i) => i.severity !== 'info').length > 0 && (
          <div className="space-y-1 text-xs text-amber-900 bg-amber-50 p-3 rounded-lg border border-amber-200">
            {result.issues
              .filter((i) => i.severity !== 'info')
              .map((issue, idx) => (
                <p key={idx}>• {t.issues[issue.code]}</p>
              ))}
          </div>
        )}

        <p className="text-xs text-[#6E7B94] pt-4 border-t border-[#E5E8F0]">{t.privacyNote}</p>
      </div>
    </div>
  );
};
