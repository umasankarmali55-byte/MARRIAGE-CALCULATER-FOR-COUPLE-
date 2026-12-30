import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Cake,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Hourglass,
  Info,
  Lock,
  Printer,
  RotateCcw,
  Share2,
  Sun,
  Unlock,
} from 'lucide-react';
import {
  AgeCalcErrorCode,
  AgeCalcResult,
  calculateSimpleAge,
  getTodayCalendarDate,
  toISODateString,
} from '../lib/dateMath';
import {
  formatCalendarDate,
  formatDayMonth,
  formatYMD,
  getMonthNames,
  getWeekdayName,
  Language,
  translations,
} from '../lib/i18n';

interface AgeCalculatorPanelProps {
  lang: Language;
  onNotify: (msg: string) => void;
  tabBar: React.ReactNode;
}

const REF_DATE_KEY = 'age_calc_ref_date_v1';
const REF_LOCK_KEY = 'age_calc_ref_locked_v1';

export const AgeCalculatorPanel: React.FC<AgeCalculatorPanelProps> = ({
  lang,
  onNotify,
  tabBar,
}) => {
  const t = translations[lang];
  const todayStr = toISODateString(getTodayCalendarDate());
  const monthsList = getMonthNames(lang);

  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [refLocked, setRefLocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(REF_LOCK_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [referenceDate, setReferenceDate] = useState<string>(() => {
    try {
      const savedLocked = localStorage.getItem(REF_LOCK_KEY) === 'true';
      const savedDate = localStorage.getItem(REF_DATE_KEY);
      if (savedLocked && savedDate && /^\d{4}-\d{2}-\d{2}$/.test(savedDate)) {
        return savedDate;
      }
    } catch {
      // Ignore storage errors
    }
    return todayStr;
  });

  const [result, setResult] = useState<AgeCalcResult | null>(null);
  const [error, setError] = useState<AgeCalcErrorCode | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(REF_LOCK_KEY, String(refLocked));
      localStorage.setItem(REF_DATE_KEY, referenceDate);
    } catch {
      // Ignore storage errors
    }
  }, [refLocked, referenceDate]);

  // Live recalculation whenever a result/error is active and ref date changes
  useEffect(() => {
    if (!birthYear.trim() || (!result && !error)) return;
    const out = calculateSimpleAge({ birthYear, birthMonth, birthDay, referenceDate });
    setError(out.error);
    setResult(out.result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referenceDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const out = calculateSimpleAge({ birthYear, birthMonth, birthDay, referenceDate });
    setError(out.error);
    setResult(out.result);
  };

  const handleReset = () => {
    setBirthYear('');
    setBirthMonth('');
    setBirthDay('');
    if (!refLocked) {
      setReferenceDate(toISODateString(getTodayCalendarDate()));
    }
    setError(null);
    setResult(null);
  };

  const handleToggleLock = () => {
    setRefLocked((prev) => !prev);
  };

  const handleShare = async () => {
    if (!result) return;
    const ageStr =
      result.precision === 'exact'
        ? formatYMD(result.age, lang, true)
        : result.precision === 'year-month'
        ? `${result.age.years} ${t.yearsUnit}, ${result.age.months} ${t.monthsUnit}`
        : `${result.age.years} ${t.yearsUnit}`;
    const text = `${t.ageTabShort}\n${t.calculatedAgeHeading}: ${ageStr}\n${t.referenceDate}: ${formatCalendarDate(
      result.referenceDate,
      lang
    )}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: t.ageTabShort, text });
        onNotify(t.sharedToast);
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      onNotify(t.copiedToast);
    } catch {
      onNotify(ageStr);
    }
  };

  const birthInfoDisplay = result
    ? result.precision === 'exact' && result.birthMonth && result.birthDay
      ? formatCalendarDate(
          { year: result.birthYear, month: result.birthMonth, day: result.birthDay },
          lang
        )
      : result.precision === 'year-month' && result.birthMonth
      ? `${monthsList[result.birthMonth - 1]} ${result.birthYear}`
      : String(result.birthYear)
    : '';

  return (
    <>
      {/* Left Input Card */}
      <section className="lg:col-span-5 rounded-2xl sm:rounded-3xl border border-[#E5E8F0] bg-white p-4 sm:p-6 shadow-[0_8px_28px_-14px_rgba(27,42,74,0.12)]">
        {tabBar}
        <p className="mt-3 text-xs sm:text-sm text-[#51607A] leading-relaxed">{t.ageTabDesc}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          {/* Birth Year (Required) / Month / Day (Optional) */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-4">
              <label
                htmlFor="age-birth-year"
                className="block text-xs sm:text-sm font-semibold text-[#1B2A4A] mb-1.5"
              >
                {t.birthYearLabel}
              </label>
              <input
                id="age-birth-year"
                type="number"
                inputMode="numeric"
                min="1850"
                max="2200"
                placeholder="YYYY"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
              />
            </div>

            <div className="col-span-5">
              <label
                htmlFor="age-birth-month"
                className="block text-xs sm:text-sm font-semibold text-[#1B2A4A] mb-1.5 truncate"
              >
                {t.birthMonthLabel}
              </label>
              <select
                id="age-birth-month"
                value={birthMonth}
                onChange={(e) => setBirthMonth(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-2.5 text-sm sm:text-base font-medium text-[#1B2A4A] focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
              >
                <option value="">{t.selectMonthPlaceholder}</option>
                {monthsList.map((name, idx) => (
                  <option key={idx} value={String(idx + 1)}>
                    {idx + 1} · {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-3">
              <label
                htmlFor="age-birth-day"
                className="block text-xs sm:text-sm font-semibold text-[#1B2A4A] mb-1.5 truncate"
              >
                {t.birthDayLabel}
              </label>
              <input
                id="age-birth-day"
                type="number"
                inputMode="numeric"
                min="1"
                max="31"
                placeholder={t.dayPlaceholder}
                value={birthDay}
                onChange={(e) => setBirthDay(e.target.value)}
                className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-2.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
              />
            </div>
          </div>

          {/* Editable & Lockable Reference Date */}
          <div className="rounded-2xl border border-[#E5E8F0] bg-[#F6F8FB] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label
                htmlFor="age-ref-date"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1B2A4A]"
              >
                <Clock3 className="w-4 h-4 text-[#9D2853] shrink-0" aria-hidden="true" />
                <span>{t.referenceDate}</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReferenceDate(toISODateString(getTodayCalendarDate()))}
                  disabled={refLocked}
                  className="text-xs font-semibold text-[#9D2853] hover:underline disabled:opacity-40 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {t.resetToday}
                </button>
                <button
                  type="button"
                  onClick={handleToggleLock}
                  aria-pressed={refLocked}
                  className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    refLocked
                      ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                      : 'bg-white text-[#1B2A4A] border-[#CFD6E4] hover:bg-[#EEF1F7]'
                  }`}
                >
                  {refLocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.unlockRefDate}</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.lockRefDate}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <input
              id="age-ref-date"
              type="date"
              value={referenceDate}
              disabled={refLocked}
              onChange={(e) => setReferenceDate(e.target.value)}
              className={`w-full min-h-[48px] rounded-xl border px-3.5 text-base font-medium tabular-nums transition-colors ${
                refLocked
                  ? 'border-[#CBD5E5] bg-[#E9EEF6] text-[#4B5A75] cursor-not-allowed'
                  : 'border-[#CFD6E4] bg-white text-[#1B2A4A] focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20'
              }`}
            />

            <p className="mt-1.5 text-xs text-[#6E7B94]">
              {refLocked ? t.refDateLockedNote : t.referenceDateNote}
            </p>
          </div>

          {/* Inline Error */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.ageCalcErrors[error]}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="submit"
              className="flex-1 min-w-[140px] min-h-[48px] px-5 rounded-xl bg-[#1B2A4A] text-white text-base font-semibold hover:bg-[#253860] active:scale-[0.98] transition-all cursor-pointer"
            >
              {t.calculate}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[48px] px-4 rounded-xl border border-[#CFD6E4] bg-white text-[#51607A] text-sm font-semibold hover:bg-[#F6F8FB] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.reset}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right Results Column */}
      <div className="lg:col-span-7 space-y-5">
        {!result ? (
          <section className="rounded-2xl sm:rounded-3xl border border-[#E5E8F0] bg-[#F6F8FB] p-8 sm:p-10 text-center">
            <div className="mx-auto mb-4 flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FCE7EE] text-[#9D2853]">
              <Cake className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-[#1B2A4A]">{t.ageEmptyTitle}</h2>
            <p className="mt-2 text-sm text-[#51607A] max-w-md mx-auto leading-relaxed">
              {t.ageEmptyBody}
            </p>
          </section>
        ) : (
          <>
            {/* Hero Age Card */}
            <article className="rounded-2xl sm:rounded-3xl border border-[#DCE2EE] bg-white overflow-hidden shadow-[0_8px_28px_-12px_rgba(27,42,74,0.14)]">
              <div className="bg-gradient-to-br from-[#1B2A4A] to-[#263E6D] px-5 sm:px-6 py-5 text-white flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#D3DCEE] tracking-wide">
                    {t.calculatedAgeHeading}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                    <span className="text-4xl sm:text-5xl font-bold leading-none">
                      {result.age.years}
                    </span>
                    <span className="text-lg font-medium text-[#FCE7EE]">{t.yearsUnit}</span>

                    {result.precision !== 'year-only' && (
                      <>
                        <span className="text-3xl sm:text-4xl font-bold leading-none ml-1">
                          {result.age.months}
                        </span>
                        <span className="text-base font-medium text-[#D3DCEE]">{t.monthsUnit}</span>
                      </>
                    )}

                    {result.precision === 'exact' && (
                      <>
                        <span className="text-3xl sm:text-4xl font-bold leading-none ml-1">
                          {result.age.days}
                        </span>
                        <span className="text-base font-medium text-[#D3DCEE]">{t.daysUnit}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <Cake className="w-6 h-6 text-[#F4A3BC]" aria-hidden="true" />
                </div>
              </div>

              <div className="px-5 sm:px-6 py-3.5 bg-[#F6F8FB] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B2A4A]">
                  {result.precision === 'exact' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1B2A4A]" aria-hidden="true" />
                  ) : (
                    <Info className="w-4 h-4 text-[#9D2853]" aria-hidden="true" />
                  )}
                  {result.precision === 'exact'
                    ? t.ageExactBadge
                    : result.precision === 'year-month'
                    ? t.ageYearMonthBadge
                    : t.ageYearOnlyBadge}
                </span>
                {refLocked && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9D2853]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    {formatCalendarDate(result.referenceDate, lang)}
                  </span>
                )}
              </div>
            </article>

            {/* Colored Square Summary Tiles with Icons */}
            <div className="rounded-2xl sm:rounded-3xl border border-[#E5E8F0] bg-white p-4 sm:p-6 shadow-[0_8px_28px_-14px_rgba(27,42,74,0.10)]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1B2A4A] text-white flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#1B2A4A]">{t.calculatedAgeHeading}</h3>
              </div>

              <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Birth Info */}
                <div className="rounded-xl border border-[#CDD8EE] bg-[#EEF3FB] p-3.5 sm:p-4 flex flex-col justify-between min-h-[120px]">
                  <div className="w-9 h-9 rounded-lg bg-[#1B2A4A] text-white flex items-center justify-center">
                    <CalendarDays className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="mt-3">
                    <p className="text-[11px] sm:text-xs font-semibold text-[#425578]">
                      {t.birthDateSummaryLabel}
                    </p>
                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#1B2A4A] tabular-nums">
                      {birthInfoDisplay}
                    </p>
                  </div>
                </div>

                {/* Reference Date */}
                <div className="rounded-xl border border-[#C7DCE4] bg-[#EFF7FA] p-3.5 sm:p-4 flex flex-col justify-between min-h-[120px]">
                  <div className="w-9 h-9 rounded-lg bg-[#2B6478] text-white flex items-center justify-center">
                    {refLocked ? (
                      <Lock className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Clock3 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>
                  <div className="mt-3">
                    <p className="text-[11px] sm:text-xs font-semibold text-[#335F6F]">
                      {t.referenceDate}
                    </p>
                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#1D4857] tabular-nums">
                      {formatCalendarDate(result.referenceDate, lang)}
                    </p>
                  </div>
                </div>

                {/* Next Birthday */}
                <div className="rounded-xl border border-[#EDB8CA] bg-[#FCE7EE] p-3.5 sm:p-4 flex flex-col justify-between min-h-[120px]">
                  <div className="w-9 h-9 rounded-lg bg-[#9D2853] text-white flex items-center justify-center">
                    <Cake className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="mt-3">
                    <p className="text-[11px] sm:text-xs font-semibold text-[#84294A]">
                      {t.nextBirthdayLabel}
                    </p>
                    <p className="mt-0.5 text-sm sm:text-base font-bold text-[#8A1F46] tabular-nums">
                      {result.nextBirthday.isToday
                        ? t.happyBirthdayToday
                        : result.nextBirthday.date
                        ? `${formatDayMonth(
                            result.nextBirthday.date.day,
                            result.nextBirthday.date.month,
                            lang
                          )}`
                        : `${t.turningAgeLabel} ${result.nextBirthday.turningAge}`}
                    </p>
                    {result.nextBirthday.daysUntil !== null && !result.nextBirthday.isToday && (
                      <p className="mt-0.5 text-[11px] text-[#7D3A54] tabular-nums">
                        {result.nextBirthday.daysUntil} {t.daysAway} · {t.turningAgeLabel}{' '}
                        {result.nextBirthday.turningAge}
                      </p>
                    )}
                  </div>
                </div>

                {/* Total Months (if month given) */}
                {result.totalMonths !== null && (
                  <div className="rounded-xl border border-[#D4DAF2] bg-[#F2F4FC] p-3.5 sm:p-4 flex flex-col justify-between min-h-[120px]">
                    <div className="w-9 h-9 rounded-lg bg-[#3C4F8A] text-white flex items-center justify-center">
                      <Hourglass className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="mt-3">
                      <p className="text-[11px] sm:text-xs font-semibold text-[#475585]">
                        {t.totalMonthsLabel}
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-bold text-[#273666] tabular-nums">
                        {result.totalMonths.toLocaleString()} {t.monthsUnit}
                      </p>
                    </div>
                  </div>
                )}

                {/* Total Days (if exact DOB) */}
                {result.totalDays !== null && (
                  <div className="rounded-xl border border-[#F2C3D4] bg-[#FDF0F5] p-3.5 sm:p-4 flex flex-col justify-between min-h-[120px]">
                    <div className="w-9 h-9 rounded-lg bg-[#B83766] text-white flex items-center justify-center">
                      <Hourglass className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="mt-3">
                      <p className="text-[11px] sm:text-xs font-semibold text-[#8E3557]">
                        {t.totalDaysLabel}
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-bold text-[#9D2853] tabular-nums">
                        {result.totalDays.toLocaleString()} {t.daysUnit}
                      </p>
                    </div>
                  </div>
                )}

                {/* Weekday Born (if exact DOB) */}
                {result.bornWeekday !== null && (
                  <div className="rounded-xl border border-[#DED8EC] bg-[#F6F4FA] p-3.5 sm:p-4 flex flex-col justify-between min-h-[120px]">
                    <div className="w-9 h-9 rounded-lg bg-[#5A4C7C] text-white flex items-center justify-center">
                      <Sun className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="mt-3">
                      <p className="text-[11px] sm:text-xs font-semibold text-[#554778]">
                        {t.bornOnLabel}
                      </p>
                      <p className="mt-0.5 text-base sm:text-lg font-bold text-[#3D3259]">
                        {getWeekdayName(result.bornWeekday, lang)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5 no-print">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#FDF4F7] border border-[#F2AEC4] text-[#9D2853] text-sm font-semibold hover:bg-[#FCE7EE] transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.shareResults}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#F6F8FB] border border-[#E5E8F0] text-[#1B2A4A] text-sm font-semibold hover:bg-[#EEF1F7] transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.printReport}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {result &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="print-only bg-white text-[#1B2A4A] p-6">
            <div className="border-b-2 border-[#1B2A4A] pb-3 mb-5">
              <h1 className="text-2xl font-bold text-[#1B2A4A]">{t.ageTabShort}</h1>
              <p className="text-sm text-[#9D2853] font-medium mt-0.5">{t.appTitle}</p>
            </div>

            <div className="rounded-xl border-2 border-[#1B2A4A] p-5 mb-5">
              <p className="text-xs font-semibold text-[#51607A]">{t.calculatedAgeHeading}</p>
              <p className="text-3xl font-bold text-[#1B2A4A] mt-1 tabular-nums">
                {result.precision === 'exact'
                  ? formatYMD(result.age, lang, true)
                  : result.precision === 'year-month'
                  ? `${result.age.years} ${t.yearsUnit}, ${result.age.months} ${t.monthsUnit}`
                  : `${result.age.years} ${t.yearsUnit}`}
              </p>
              <p className="text-xs text-[#9D2853] font-medium mt-1.5">
                {result.precision === 'exact'
                  ? t.ageExactBadge
                  : result.precision === 'year-month'
                  ? t.ageYearMonthBadge
                  : t.ageYearOnlyBadge}
              </p>
            </div>

            <table className="w-full border-collapse text-sm">
              <tbody>
                <tr className="border-b border-[#E5E8F0]">
                  <td className="py-2.5 font-semibold text-[#51607A]">{t.birthDateSummaryLabel}</td>
                  <td className="py-2.5 text-right font-bold tabular-nums">{birthInfoDisplay}</td>
                </tr>
                <tr className="border-b border-[#E5E8F0]">
                  <td className="py-2.5 font-semibold text-[#51607A]">{t.referenceDate}</td>
                  <td className="py-2.5 text-right font-bold tabular-nums">
                    {formatCalendarDate(result.referenceDate, lang)}
                  </td>
                </tr>
                <tr className="border-b border-[#E5E8F0]">
                  <td className="py-2.5 font-semibold text-[#51607A]">{t.nextBirthdayLabel}</td>
                  <td className="py-2.5 text-right font-bold tabular-nums">
                    {result.nextBirthday.isToday
                      ? t.happyBirthdayToday
                      : result.nextBirthday.date
                      ? `${formatDayMonth(
                          result.nextBirthday.date.day,
                          result.nextBirthday.date.month,
                          lang
                        )} (${result.nextBirthday.daysUntil} ${t.daysAway})`
                      : `${t.turningAgeLabel} ${result.nextBirthday.turningAge}`}
                  </td>
                </tr>
                {result.totalMonths !== null && (
                  <tr className="border-b border-[#E5E8F0]">
                    <td className="py-2.5 font-semibold text-[#51607A]">{t.totalMonthsLabel}</td>
                    <td className="py-2.5 text-right font-bold tabular-nums">
                      {result.totalMonths.toLocaleString()} {t.monthsUnit}
                    </td>
                  </tr>
                )}
                {result.totalDays !== null && (
                  <tr className="border-b border-[#E5E8F0]">
                    <td className="py-2.5 font-semibold text-[#51607A]">{t.totalDaysLabel}</td>
                    <td className="py-2.5 text-right font-bold tabular-nums">
                      {result.totalDays.toLocaleString()} {t.daysUnit}
                    </td>
                  </tr>
                )}
                {result.bornWeekday !== null && (
                  <tr className="border-b border-[#E5E8F0]">
                    <td className="py-2.5 font-semibold text-[#51607A]">{t.bornOnLabel}</td>
                    <td className="py-2.5 text-right font-bold">
                      {getWeekdayName(result.bornWeekday, lang)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <p className="mt-6 text-xs text-[#6E7B94]">{t.privacyNote}</p>
          </div>,
          document.body
        )}
    </>
  );
};
