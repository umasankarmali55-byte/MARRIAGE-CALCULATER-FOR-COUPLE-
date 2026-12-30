export interface CalendarDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

export interface YMD {
  years: number;
  months: number;
  days: number;
}

export type CalculationMode = 'knownAge' | 'marriageDate' | 'currentAgeAndDate';
export type Spouse = 'husband' | 'wife';
export type AccuracyLevel = 'exact' | 'estimated-months' | 'estimated-years';

export interface ModeAInput {
  husbandYears: string;
  husbandMonths: string;
  wifeYears: string;
  wifeMonths: string;
  knownSpouse: Spouse;
  knownYears: string;
  knownMonths: string;
  referenceDate: string; // YYYY-MM-DD
}

export type ModeBSubMode = 'exactDates' | 'birthYearAndAge';

export interface ModeBInput {
  subMode?: ModeBSubMode;
  husbandDob: string; // YYYY-MM-DD
  wifeDob: string; // YYYY-MM-DD
  marriageDate: string; // YYYY-MM-DD
  husbandBirthYear?: string;
  wifeBirthYear?: string;
  knownSpouse?: Spouse;
  knownYears?: string;
  knownMonths?: string;
  referenceDate: string; // YYYY-MM-DD
}

export type ModeCSubMode = 'marriageDate' | 'eldestChild';
export type CoupleInputType = 'currentAge' | 'birthYear';
export type ChildInputType = 'birthYear' | 'age';

export interface ModeCInput {
  subMode?: ModeCSubMode;
  coupleInputType?: CoupleInputType;
  husbandYears: string;
  husbandMonths: string;
  wifeYears: string;
  wifeMonths: string;
  husbandBirthYear?: string;
  wifeBirthYear?: string;
  marriageDate: string; // YYYY-MM-DD
  childInputType?: ChildInputType;
  childBirthYear?: string;
  childYears?: string;
  childMonths?: string;
  yearsBeforeChild?: string; // Default '1' year gap between marriage & eldest child
  referenceDate: string; // YYYY-MM-DD
}

export type ValidationIssueCode =
  | 'MISSING_FIELD'
  | 'INVALID_AGE'
  | 'INVALID_MONTHS'
  | 'INVALID_DATE'
  | 'INVALID_BIRTH_YEAR'
  | 'INVALID_CHILD_BIRTH_YEAR'
  | 'INVALID_CHILD_AGE'
  | 'INVALID_MARRIAGE_GAP'
  | 'FUTURE_MARRIAGE_DATE'
  | 'FUTURE_MARRIAGE_YEAR'
  | 'DOB_AFTER_REFERENCE'
  | 'MARRIAGE_BEFORE_HUSBAND_DOB'
  | 'MARRIAGE_BEFORE_WIFE_DOB'
  | 'KNOWN_AGE_EXCEEDS_CURRENT'
  | 'NEGATIVE_HUSBAND_MARRIAGE_AGE'
  | 'NEGATIVE_WIFE_MARRIAGE_AGE'
  | 'FUTURE_REFERENCE_NOTE'
  | 'HUSBAND_UNDER_18'
  | 'WIFE_UNDER_18'
  | 'COMPLETED_YEARS_ESTIMATE'
  | 'MONTHS_ESTIMATE'
  | 'BIRTH_YEAR_ESTIMATE'
  | 'ELDEST_CHILD_ESTIMATE';

export interface ValidationIssue {
  code: ValidationIssueCode;
  severity: 'error' | 'warning' | 'info';
  spouse?: Spouse;
  detail?: string;
}

export interface SpouseResult {
  currentAge: YMD;
  marriageAge: YMD;
  dob: CalendarDate | null; // Exact when Mode B, null otherwise
  estimatedBirthYear: number;
  isMarriageAgeNegative: boolean;
  totalDaysAtMarriage: number | null;
  totalDaysCurrent: number | null;
}

export interface AnniversaryInfo {
  day: number;
  month: number;
  nextDate: CalendarDate;
  daysUntilNext: number;
  upcomingYears: number;
  milestoneKey: string | null;
}

export interface CalculationResult {
  mode: CalculationMode;
  accuracy: AccuracyLevel;
  referenceDate: CalendarDate;
  marriageDate: CalendarDate | null;
  estimatedMarriageYear: number;
  husband: SpouseResult;
  wife: SpouseResult;
  ageDifference: YMD;
  olderSpouse: 'husband' | 'wife' | 'same';
  yearsMarried: YMD;
  totalDaysMarried: number | null;
  anniversary: AnniversaryInfo | null;
  formulaSummary: string;
  issues: ValidationIssue[];
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getTodayCalendarDate(): CalendarDate {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function toISODateString(d: CalendarDate): string {
  const y = String(d.year).padStart(4, '0');
  const m = String(d.month).padStart(2, '0');
  const day = String(d.day).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISODate(value: string): CalendarDate | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return null;
  const [yStr, mStr, dStr] = value.trim().split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  if (year < 1850 || year > 2200) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/** Compare two calendar dates: negative if a < b, 0 if equal, positive if a > b */
export function compareCalendarDates(a: CalendarDate, b: CalendarDate): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

/** Exact integer day count using UTC noon to eliminate DST offsets */
export function diffInTotalDays(start: CalendarDate, end: CalendarDate): number {
  const t1 = Date.UTC(start.year, start.month - 1, start.day, 12, 0, 0);
  const t2 = Date.UTC(end.year, end.month - 1, end.day, 12, 0, 0);
  return Math.round((t2 - t1) / 86400000);
}

/**
 * Exact calendar difference (years, months, days) from start to end.
 * Assumes end >= start. If end < start, returns negative years/months/days
 * representing the absolute magnitude with a negative sign flag via caller.
 */
export function diffCalendarDate(start: CalendarDate, end: CalendarDate): YMD {
  if (compareCalendarDates(end, start) < 0) {
    const rev = diffCalendarDate(end, start);
    return {
      years: rev.years === 0 ? 0 : -rev.years,
      months: rev.months === 0 ? 0 : -rev.months,
      days: rev.days === 0 ? 0 : -rev.days,
    };
  }

  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;

  if (days < 0) {
    months -= 1;
    let prevMonth = end.month - 1;
    let prevYear = end.year;
    if (prevMonth === 0) {
      prevMonth = 12;
      prevYear -= 1;
    }
    days += daysInMonth(prevYear, prevMonth);

    // Handle edge cases like Jan 31 -> Mar 1 in a non-leap year
    while (days < 0) {
      months -= 1;
      prevMonth -= 1;
      if (prevMonth === 0) {
        prevMonth = 12;
        prevYear -= 1;
      }
      days += daysInMonth(prevYear, prevMonth);
    }
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

/** Subtract whole years and months from a calendar date, clamping day to month end */
export function subtractYearsMonths(date: CalendarDate, years: number, months: number): CalendarDate {
  const totalMonths = date.year * 12 + (date.month - 1) - (years * 12 + months);
  const newYear = Math.floor(totalMonths / 12);
  const newMonth = ((totalMonths % 12) + 12) % 12 + 1;
  const maxDay = daysInMonth(newYear, newMonth);
  const newDay = Math.min(date.day, maxDay);
  return { year: newYear, month: newMonth, day: newDay };
}

export function monthsToYMD(totalMonths: number): { ymd: YMD; isNegative: boolean } {
  const isNegative = totalMonths < 0;
  const absM = Math.abs(Math.round(totalMonths));
  return {
    isNegative,
    ymd: {
      years: Math.floor(absM / 12),
      months: absM % 12,
      days: 0,
    },
  };
}

function getAnniversaryMilestoneKey(years: number): string | null {
  const map: Record<number, string> = {
    1: 'paper',
    5: 'wood',
    10: 'tin',
    15: 'crystal',
    20: 'china',
    25: 'silver',
    30: 'pearl',
    35: 'coral',
    40: 'ruby',
    45: 'sapphire',
    50: 'golden',
    55: 'emerald',
    60: 'diamond',
    75: 'platinum',
  };
  return map[years] ?? null;
}

export function computeAnniversaryInfo(
  marriageDate: CalendarDate,
  referenceDate: CalendarDate
): AnniversaryInfo {
  const buildForYear = (year: number): CalendarDate => {
    // Feb 29 anniversary observed on Feb 28 in non-leap years
    const day =
      marriageDate.month === 2 && marriageDate.day === 29 && !isLeapYear(year)
        ? 28
        : marriageDate.day;
    return { year, month: marriageDate.month, day };
  };

  let nextYear = referenceDate.year;
  let candidate = buildForYear(nextYear);
  if (compareCalendarDates(candidate, referenceDate) < 0) {
    nextYear += 1;
    candidate = buildForYear(nextYear);
  }
  const daysUntilNext = diffInTotalDays(referenceDate, candidate);
  const upcomingYears = nextYear - marriageDate.year;

  return {
    day: marriageDate.day,
    month: marriageDate.month,
    nextDate: candidate,
    daysUntilNext,
    upcomingYears,
    milestoneKey: getAnniversaryMilestoneKey(upcomingYears),
  };
}

function parseNonNegInt(raw: string, allowEmptyAsZero = false): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return allowEmptyAsZero ? 0 : null;
  if (!/^\d+$/.test(trimmed)) return null;
  return Number(trimmed);
}

export function calculateModeA(input: ModeAInput): {
  result: CalculationResult | null;
  errors: ValidationIssue[];
} {
  const errors: ValidationIssue[] = [];
  const today = getTodayCalendarDate();
  const refDate = parseISODate(input.referenceDate) ?? today;

  const hY = parseNonNegInt(input.husbandYears);
  const hM = parseNonNegInt(input.husbandMonths, true);
  const wY = parseNonNegInt(input.wifeYears);
  const wM = parseNonNegInt(input.wifeMonths, true);
  const kY = parseNonNegInt(input.knownYears);
  const kM = parseNonNegInt(input.knownMonths, true);

  if (hY === null || wY === null || kY === null) {
    errors.push({ code: 'MISSING_FIELD', severity: 'error' });
    return { result: null, errors };
  }
  if (hM === null || wM === null || kM === null) {
    errors.push({ code: 'INVALID_AGE', severity: 'error' });
    return { result: null, errors };
  }
  if (hM > 11 || wM > 11 || kM > 11) {
    errors.push({ code: 'INVALID_MONTHS', severity: 'error' });
    return { result: null, errors };
  }
  if (hY > 130 || wY > 130 || kY > 130) {
    errors.push({ code: 'INVALID_AGE', severity: 'error' });
    return { result: null, errors };
  }

  const hCurM = hY * 12 + hM;
  const wCurM = wY * 12 + wM;
  const kMarM = kY * 12 + kM;

  const knownCurM = input.knownSpouse === 'husband' ? hCurM : wCurM;
  if (kMarM > knownCurM) {
    errors.push({
      code: 'KNOWN_AGE_EXCEEDS_CURRENT',
      severity: 'error',
      spouse: input.knownSpouse,
    });
    return { result: null, errors };
  }

  const elapsedM = knownCurM - kMarM;
  const hMarM = input.knownSpouse === 'husband' ? kMarM : hCurM - elapsedM;
  const wMarM = input.knownSpouse === 'wife' ? kMarM : wCurM - elapsedM;

  const hMarConv = monthsToYMD(hMarM);
  const wMarConv = monthsToYMD(wMarM);
  const marriedConv = monthsToYMD(elapsedM);
  const diffM = hCurM - wCurM;
  const diffConv = monthsToYMD(diffM);

  const anyMonthsProvided =
    input.husbandMonths.trim() !== '' && input.husbandMonths.trim() !== '0' ||
    input.wifeMonths.trim() !== '' && input.wifeMonths.trim() !== '0' ||
    input.knownMonths.trim() !== '' && input.knownMonths.trim() !== '0';

  const accuracy: AccuracyLevel = anyMonthsProvided ? 'estimated-months' : 'estimated-years';
  const issues: ValidationIssue[] = [];

  if (hMarM < 0) {
    issues.push({ code: 'NEGATIVE_HUSBAND_MARRIAGE_AGE', severity: 'error', spouse: 'husband' });
  } else if (hMarM < 18 * 12) {
    issues.push({ code: 'HUSBAND_UNDER_18', severity: 'warning', spouse: 'husband' });
  }

  if (wMarM < 0) {
    issues.push({ code: 'NEGATIVE_WIFE_MARRIAGE_AGE', severity: 'error', spouse: 'wife' });
  } else if (wMarM < 18 * 12) {
    issues.push({ code: 'WIFE_UNDER_18', severity: 'warning', spouse: 'wife' });
  }

  issues.push({
    code: accuracy === 'estimated-years' ? 'COMPLETED_YEARS_ESTIMATE' : 'MONTHS_ESTIMATE',
    severity: 'info',
  });

  if (compareCalendarDates(refDate, today) > 0) {
    issues.push({ code: 'FUTURE_REFERENCE_NOTE', severity: 'info' });
  }

  const estMarriageDate = subtractYearsMonths(refDate, marriedConv.ymd.years, marriedConv.ymd.months);
  const estHBirth = subtractYearsMonths(refDate, hY, hM);
  const estWBirth = subtractYearsMonths(refDate, wY, wM);

  const formulaSummary =
    input.knownSpouse === 'husband'
      ? `${wY}${wM ? `y ${wM}m` : ''} − ${hY}${hM ? `y ${hM}m` : ''} + ${kY}${kM ? `y ${kM}m` : ''} = ${wMarConv.isNegative ? '−' : ''}${wMarConv.ymd.years}${wMarConv.ymd.months ? `y ${wMarConv.ymd.months}m` : ''}`
      : `${hY}${hM ? `y ${hM}m` : ''} − ${wY}${wM ? `y ${wM}m` : ''} + ${kY}${kM ? `y ${kM}m` : ''} = ${hMarConv.isNegative ? '−' : ''}${hMarConv.ymd.years}${hMarConv.ymd.months ? `y ${hMarConv.ymd.months}m` : ''}`;

  return {
    errors: [],
    result: {
      mode: 'knownAge',
      accuracy,
      referenceDate: refDate,
      marriageDate: null,
      estimatedMarriageYear: estMarriageDate.year,
      husband: {
        currentAge: { years: hY, months: hM, days: 0 },
        marriageAge: hMarConv.ymd,
        dob: null,
        estimatedBirthYear: estHBirth.year,
        isMarriageAgeNegative: hMarConv.isNegative,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      wife: {
        currentAge: { years: wY, months: wM, days: 0 },
        marriageAge: wMarConv.ymd,
        dob: null,
        estimatedBirthYear: estWBirth.year,
        isMarriageAgeNegative: wMarConv.isNegative,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      ageDifference: diffConv.ymd,
      olderSpouse: diffM > 0 ? 'husband' : diffM < 0 ? 'wife' : 'same',
      yearsMarried: marriedConv.ymd,
      totalDaysMarried: null,
      anniversary: null,
      formulaSummary,
      issues,
    },
  };
}

export function calculateModeB(input: ModeBInput): {
  result: CalculationResult | null;
  errors: ValidationIssue[];
} {
  if (input.subMode === 'birthYearAndAge') {
    return calculateModeBBirthYear(input);
  }

  const errors: ValidationIssue[] = [];
  const today = getTodayCalendarDate();

  if (!input.husbandDob || !input.wifeDob || !input.marriageDate) {
    errors.push({ code: 'MISSING_FIELD', severity: 'error' });
    return { result: null, errors };
  }

  const hDob = parseISODate(input.husbandDob);
  const wDob = parseISODate(input.wifeDob);
  const mDate = parseISODate(input.marriageDate);
  const refDate = parseISODate(input.referenceDate) ?? today;

  if (!hDob || !wDob || !mDate) {
    errors.push({ code: 'INVALID_DATE', severity: 'error' });
    return { result: null, errors };
  }

  if (compareCalendarDates(mDate, today) > 0) {
    errors.push({ code: 'FUTURE_MARRIAGE_DATE', severity: 'error' });
  }
  if (compareCalendarDates(hDob, refDate) > 0) {
    errors.push({ code: 'DOB_AFTER_REFERENCE', severity: 'error', spouse: 'husband' });
  }
  if (compareCalendarDates(wDob, refDate) > 0) {
    errors.push({ code: 'DOB_AFTER_REFERENCE', severity: 'error', spouse: 'wife' });
  }
  if (compareCalendarDates(mDate, hDob) < 0) {
    errors.push({ code: 'MARRIAGE_BEFORE_HUSBAND_DOB', severity: 'error', spouse: 'husband' });
  }
  if (compareCalendarDates(mDate, wDob) < 0) {
    errors.push({ code: 'MARRIAGE_BEFORE_WIFE_DOB', severity: 'error', spouse: 'wife' });
  }

  if (errors.length > 0) {
    return { result: null, errors };
  }

  const hCur = diffCalendarDate(hDob, refDate);
  const wCur = diffCalendarDate(wDob, refDate);
  const hMar = diffCalendarDate(hDob, mDate);
  const wMar = diffCalendarDate(wDob, mDate);
  const marriedDiff =
    compareCalendarDates(refDate, mDate) >= 0
      ? diffCalendarDate(mDate, refDate)
      : { years: 0, months: 0, days: 0 };

  const cmpDob = compareCalendarDates(hDob, wDob);
  // Older spouse has EARLIER DOB
  const olderSpouse: 'husband' | 'wife' | 'same' =
    cmpDob < 0 ? 'husband' : cmpDob > 0 ? 'wife' : 'same';
  const ageDifference =
    cmpDob < 0
      ? diffCalendarDate(hDob, wDob)
      : cmpDob > 0
      ? diffCalendarDate(wDob, hDob)
      : { years: 0, months: 0, days: 0 };

  const issues: ValidationIssue[] = [];
  if (hMar.years < 18) {
    issues.push({ code: 'HUSBAND_UNDER_18', severity: 'warning', spouse: 'husband' });
  }
  if (wMar.years < 18) {
    issues.push({ code: 'WIFE_UNDER_18', severity: 'warning', spouse: 'wife' });
  }
  if (compareCalendarDates(refDate, today) > 0) {
    issues.push({ code: 'FUTURE_REFERENCE_NOTE', severity: 'info' });
  }

  const totalDaysMarried =
    compareCalendarDates(refDate, mDate) >= 0 ? diffInTotalDays(mDate, refDate) : 0;

  return {
    errors: [],
    result: {
      mode: 'marriageDate',
      accuracy: 'exact',
      referenceDate: refDate,
      marriageDate: mDate,
      estimatedMarriageYear: mDate.year,
      husband: {
        currentAge: hCur,
        marriageAge: hMar,
        dob: hDob,
        estimatedBirthYear: hDob.year,
        isMarriageAgeNegative: false,
        totalDaysAtMarriage: diffInTotalDays(hDob, mDate),
        totalDaysCurrent: diffInTotalDays(hDob, refDate),
      },
      wife: {
        currentAge: wCur,
        marriageAge: wMar,
        dob: wDob,
        estimatedBirthYear: wDob.year,
        isMarriageAgeNegative: false,
        totalDaysAtMarriage: diffInTotalDays(wDob, mDate),
        totalDaysCurrent: diffInTotalDays(wDob, refDate),
      },
      ageDifference,
      olderSpouse,
      yearsMarried: marriedDiff,
      totalDaysMarried,
      anniversary: computeAnniversaryInfo(mDate, refDate),
      formulaSummary: `Calendar diff: Marriage (${toISODateString(mDate)}) − DOB`,
      issues,
    },
  };
}

function calculateModeBBirthYear(input: ModeBInput): {
  result: CalculationResult | null;
  errors: ValidationIssue[];
} {
  const errors: ValidationIssue[] = [];
  const today = getTodayCalendarDate();
  const refDate = parseISODate(input.referenceDate) ?? today;

  const hBY = parseNonNegInt(input.husbandBirthYear ?? '');
  const wBY = parseNonNegInt(input.wifeBirthYear ?? '');
  const kY = parseNonNegInt(input.knownYears ?? '');
  const kM = parseNonNegInt(input.knownMonths ?? '', true);
  const knownSpouse: Spouse = input.knownSpouse === 'wife' ? 'wife' : 'husband';

  if (hBY === null || wBY === null || kY === null) {
    errors.push({ code: 'MISSING_FIELD', severity: 'error' });
    return { result: null, errors };
  }
  if (kM === null) {
    errors.push({ code: 'INVALID_AGE', severity: 'error' });
    return { result: null, errors };
  }
  if (kM > 11) {
    errors.push({ code: 'INVALID_MONTHS', severity: 'error' });
    return { result: null, errors };
  }
  if (hBY < 1850 || hBY > refDate.year || wBY < 1850 || wBY > refDate.year) {
    errors.push({ code: 'INVALID_BIRTH_YEAR', severity: 'error' });
    return { result: null, errors };
  }
  if (kY > 130) {
    errors.push({ code: 'INVALID_AGE', severity: 'error' });
    return { result: null, errors };
  }

  const knownBY = knownSpouse === 'husband' ? hBY : wBY;
  const knownMarTotalM = kY * 12 + kM;
  const marriageTotalM = knownBY * 12 + knownMarTotalM;
  const estMarriageYear = Math.floor(marriageTotalM / 12);
  const maxYearM = Math.max(today.year, refDate.year) * 12 + 11;

  if (estMarriageYear > today.year || marriageTotalM > maxYearM) {
    errors.push({ code: 'FUTURE_MARRIAGE_YEAR', severity: 'error' });
    return { result: null, errors };
  }

  const hMarTotalM = marriageTotalM - hBY * 12;
  const wMarTotalM = marriageTotalM - wBY * 12;
  const hMarConv = monthsToYMD(hMarTotalM);
  const wMarConv = monthsToYMD(wMarTotalM);

  const hCurY = Math.max(0, refDate.year - hBY);
  const wCurY = Math.max(0, refDate.year - wBY);
  const marriedY = Math.max(0, refDate.year - estMarriageYear);
  const marriedM = kM > 0 ? (refDate.year * 12 - marriageTotalM) : marriedY * 12;
  const marriedConv = kM > 0 && refDate.year * 12 >= marriageTotalM
    ? monthsToYMD(marriedM)
    : { ymd: { years: marriedY, months: 0, days: 0 }, isNegative: false };

  const diffYears = hBY - wBY;
  // Older spouse has EARLIER birth year
  const olderSpouse: 'husband' | 'wife' | 'same' =
    diffYears < 0 ? 'husband' : diffYears > 0 ? 'wife' : 'same';
  const ageDifference: YMD = { years: Math.abs(diffYears), months: 0, days: 0 };

  const hasMonths = (input.knownMonths ?? '').trim() !== '' && (input.knownMonths ?? '').trim() !== '0';
  const accuracy: AccuracyLevel = hasMonths ? 'estimated-months' : 'estimated-years';

  const issues: ValidationIssue[] = [];
  if (hMarTotalM < 0) {
    issues.push({ code: 'NEGATIVE_HUSBAND_MARRIAGE_AGE', severity: 'error', spouse: 'husband' });
  } else if (hMarTotalM < 18 * 12) {
    issues.push({ code: 'HUSBAND_UNDER_18', severity: 'warning', spouse: 'husband' });
  }

  if (wMarTotalM < 0) {
    issues.push({ code: 'NEGATIVE_WIFE_MARRIAGE_AGE', severity: 'error', spouse: 'wife' });
  } else if (wMarTotalM < 18 * 12) {
    issues.push({ code: 'WIFE_UNDER_18', severity: 'warning', spouse: 'wife' });
  }

  issues.push({ code: 'BIRTH_YEAR_ESTIMATE', severity: 'info' });
  if (compareCalendarDates(refDate, today) > 0) {
    issues.push({ code: 'FUTURE_REFERENCE_NOTE', severity: 'info' });
  }

  const otherBY = knownSpouse === 'husband' ? wBY : hBY;
  const otherConv = knownSpouse === 'husband' ? wMarConv : hMarConv;
  const kLabel = `${kY}${kM ? `y ${kM}m` : ''}`;
  const oLabel = `${otherConv.isNegative ? '−' : ''}${otherConv.ymd.years}${otherConv.ymd.months ? `y ${otherConv.ymd.months}m` : ''}`;
  const formulaSummary = `${knownBY} + ${kLabel} = ~${estMarriageYear} → ${estMarriageYear} − ${otherBY} = ${oLabel}`;

  return {
    errors: [],
    result: {
      mode: 'marriageDate',
      accuracy,
      referenceDate: refDate,
      marriageDate: null,
      estimatedMarriageYear: estMarriageYear,
      husband: {
        currentAge: { years: hCurY, months: 0, days: 0 },
        marriageAge: hMarConv.ymd,
        dob: null,
        estimatedBirthYear: hBY,
        isMarriageAgeNegative: hMarConv.isNegative,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      wife: {
        currentAge: { years: wCurY, months: 0, days: 0 },
        marriageAge: wMarConv.ymd,
        dob: null,
        estimatedBirthYear: wBY,
        isMarriageAgeNegative: wMarConv.isNegative,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      ageDifference,
      olderSpouse,
      yearsMarried: marriedConv.ymd,
      totalDaysMarried: null,
      anniversary: null,
      formulaSummary,
      issues,
    },
  };
}

export function calculateModeC(input: ModeCInput): {
  result: CalculationResult | null;
  errors: ValidationIssue[];
} {
  if (input.subMode === 'eldestChild') {
    return calculateModeCEldestChild(input);
  }

  const errors: ValidationIssue[] = [];
  const today = getTodayCalendarDate();
  const refDate = parseISODate(input.referenceDate) ?? today;
  const coupleInputType: CoupleInputType =
    input.coupleInputType === 'birthYear' ? 'birthYear' : 'currentAge';

  if (coupleInputType === 'birthYear') {
    const hBY = parseNonNegInt(input.husbandBirthYear ?? '');
    const wBY = parseNonNegInt(input.wifeBirthYear ?? '');
    if (hBY === null || wBY === null || !input.marriageDate) {
      errors.push({ code: 'MISSING_FIELD', severity: 'error' });
      return { result: null, errors };
    }
    if (hBY < 1850 || hBY > refDate.year || wBY < 1850 || wBY > refDate.year) {
      errors.push({ code: 'INVALID_BIRTH_YEAR', severity: 'error' });
      return { result: null, errors };
    }

    const mDate = parseISODate(input.marriageDate);
    if (!mDate) {
      errors.push({ code: 'INVALID_DATE', severity: 'error' });
      return { result: null, errors };
    }
    if (compareCalendarDates(mDate, today) > 0 || compareCalendarDates(mDate, refDate) > 0) {
      errors.push({ code: 'FUTURE_MARRIAGE_DATE', severity: 'error' });
      return { result: null, errors };
    }

    const hMarY = mDate.year - hBY;
    const wMarY = mDate.year - wBY;
    const hIsNeg = hMarY < 0;
    const wIsNeg = wMarY < 0;
    const marriedDiff = diffCalendarDate(mDate, refDate);
    const diffYears = hBY - wBY;
    const olderSpouse: 'husband' | 'wife' | 'same' =
      diffYears < 0 ? 'husband' : diffYears > 0 ? 'wife' : 'same';

    const issues: ValidationIssue[] = [];
    if (hIsNeg) {
      issues.push({ code: 'NEGATIVE_HUSBAND_MARRIAGE_AGE', severity: 'error', spouse: 'husband' });
    } else if (hMarY < 18) {
      issues.push({ code: 'HUSBAND_UNDER_18', severity: 'warning', spouse: 'husband' });
    }

    if (wIsNeg) {
      issues.push({ code: 'NEGATIVE_WIFE_MARRIAGE_AGE', severity: 'error', spouse: 'wife' });
    } else if (wMarY < 18) {
      issues.push({ code: 'WIFE_UNDER_18', severity: 'warning', spouse: 'wife' });
    }

    issues.push({ code: 'BIRTH_YEAR_ESTIMATE', severity: 'info' });
    if (compareCalendarDates(refDate, today) > 0) {
      issues.push({ code: 'FUTURE_REFERENCE_NOTE', severity: 'info' });
    }

    return {
      errors: [],
      result: {
        mode: 'currentAgeAndDate',
        accuracy: 'estimated-years',
        referenceDate: refDate,
        marriageDate: mDate,
        estimatedMarriageYear: mDate.year,
        husband: {
          currentAge: { years: refDate.year - hBY, months: 0, days: 0 },
          marriageAge: { years: Math.abs(hMarY), months: 0, days: 0 },
          dob: null,
          estimatedBirthYear: hBY,
          isMarriageAgeNegative: hIsNeg,
          totalDaysAtMarriage: null,
          totalDaysCurrent: null,
        },
        wife: {
          currentAge: { years: refDate.year - wBY, months: 0, days: 0 },
          marriageAge: { years: Math.abs(wMarY), months: 0, days: 0 },
          dob: null,
          estimatedBirthYear: wBY,
          isMarriageAgeNegative: wIsNeg,
          totalDaysAtMarriage: null,
          totalDaysCurrent: null,
        },
        ageDifference: { years: Math.abs(diffYears), months: 0, days: 0 },
        olderSpouse,
        yearsMarried: marriedDiff,
        totalDaysMarried: diffInTotalDays(mDate, refDate),
        anniversary: computeAnniversaryInfo(mDate, refDate),
        formulaSummary: `Marriage year (${mDate.year}) − Birth Year (H: ${hBY}, W: ${wBY})`,
        issues,
      },
    };
  }

  const hY = parseNonNegInt(input.husbandYears);
  const hM = parseNonNegInt(input.husbandMonths, true);
  const wY = parseNonNegInt(input.wifeYears);
  const wM = parseNonNegInt(input.wifeMonths, true);

  if (hY === null || wY === null || !input.marriageDate) {
    errors.push({ code: 'MISSING_FIELD', severity: 'error' });
    return { result: null, errors };
  }
  if (hM === null || wM === null) {
    errors.push({ code: 'INVALID_AGE', severity: 'error' });
    return { result: null, errors };
  }
  if (hM > 11 || wM > 11) {
    errors.push({ code: 'INVALID_MONTHS', severity: 'error' });
    return { result: null, errors };
  }
  if (hY > 130 || wY > 130) {
    errors.push({ code: 'INVALID_AGE', severity: 'error' });
    return { result: null, errors };
  }

  const mDate = parseISODate(input.marriageDate);

  if (!mDate) {
    errors.push({ code: 'INVALID_DATE', severity: 'error' });
    return { result: null, errors };
  }
  if (compareCalendarDates(mDate, today) > 0) {
    errors.push({ code: 'FUTURE_MARRIAGE_DATE', severity: 'error' });
    return { result: null, errors };
  }
  if (compareCalendarDates(mDate, refDate) > 0) {
    errors.push({ code: 'FUTURE_MARRIAGE_DATE', severity: 'error' });
    return { result: null, errors };
  }

  const estHBirth = subtractYearsMonths(refDate, hY, hM);
  const estWBirth = subtractYearsMonths(refDate, wY, wM);

  const hRawMar = diffCalendarDate(estHBirth, mDate);
  const wRawMar = diffCalendarDate(estWBirth, mDate);

  const hIsNeg = compareCalendarDates(mDate, estHBirth) < 0;
  const wIsNeg = compareCalendarDates(mDate, estWBirth) < 0;

  const hMar: YMD = hIsNeg
    ? { years: Math.abs(hRawMar.years), months: Math.abs(hRawMar.months), days: Math.abs(hRawMar.days) }
    : hRawMar;
  const wMar: YMD = wIsNeg
    ? { years: Math.abs(wRawMar.years), months: Math.abs(wRawMar.months), days: Math.abs(wRawMar.days) }
    : wRawMar;

  const marriedDiff = diffCalendarDate(mDate, refDate);
  const diffM = hY * 12 + hM - (wY * 12 + wM);
  const diffConv = monthsToYMD(diffM);

  const anyMonthsProvided =
    (input.husbandMonths.trim() !== '' && input.husbandMonths.trim() !== '0') ||
    (input.wifeMonths.trim() !== '' && input.wifeMonths.trim() !== '0');
  const accuracy: AccuracyLevel = anyMonthsProvided ? 'estimated-months' : 'estimated-years';

  const issues: ValidationIssue[] = [];
  if (hIsNeg) {
    issues.push({ code: 'NEGATIVE_HUSBAND_MARRIAGE_AGE', severity: 'error', spouse: 'husband' });
  } else if (hMar.years < 18) {
    issues.push({ code: 'HUSBAND_UNDER_18', severity: 'warning', spouse: 'husband' });
  }

  if (wIsNeg) {
    issues.push({ code: 'NEGATIVE_WIFE_MARRIAGE_AGE', severity: 'error', spouse: 'wife' });
  } else if (wMar.years < 18) {
    issues.push({ code: 'WIFE_UNDER_18', severity: 'warning', spouse: 'wife' });
  }

  issues.push({
    code: accuracy === 'estimated-years' ? 'COMPLETED_YEARS_ESTIMATE' : 'MONTHS_ESTIMATE',
    severity: 'info',
  });
  if (compareCalendarDates(refDate, today) > 0) {
    issues.push({ code: 'FUTURE_REFERENCE_NOTE', severity: 'info' });
  }

  return {
    errors: [],
    result: {
      mode: 'currentAgeAndDate',
      accuracy,
      referenceDate: refDate,
      marriageDate: mDate,
      estimatedMarriageYear: mDate.year,
      husband: {
        currentAge: { years: hY, months: hM, days: 0 },
        marriageAge: hMar,
        dob: null,
        estimatedBirthYear: estHBirth.year,
        isMarriageAgeNegative: hIsNeg,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      wife: {
        currentAge: { years: wY, months: wM, days: 0 },
        marriageAge: wMar,
        dob: null,
        estimatedBirthYear: estWBirth.year,
        isMarriageAgeNegative: wIsNeg,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      ageDifference: diffConv.ymd,
      olderSpouse: diffM > 0 ? 'husband' : diffM < 0 ? 'wife' : 'same',
      yearsMarried: marriedDiff,
      totalDaysMarried: diffInTotalDays(mDate, refDate),
      anniversary: computeAnniversaryInfo(mDate, refDate),
      formulaSummary: `Current Age − Elapsed (${marriedDiff.years}y ${marriedDiff.months}m ${marriedDiff.days}d)`,
      issues,
    },
  };
}

function calculateModeCEldestChild(input: ModeCInput): {
  result: CalculationResult | null;
  errors: ValidationIssue[];
} {
  const errors: ValidationIssue[] = [];
  const today = getTodayCalendarDate();
  const refDate = parseISODate(input.referenceDate) ?? today;

  const coupleInputType: CoupleInputType =
    input.coupleInputType === 'birthYear' ? 'birthYear' : 'currentAge';
  const childInputType: ChildInputType = input.childInputType === 'age' ? 'age' : 'birthYear';
  const rawGap = (input.yearsBeforeChild ?? '').trim();
  const gapY = rawGap === '' ? 1 : parseNonNegInt(rawGap);

  let hY = 0;
  let hM = 0;
  let wY = 0;
  let wM = 0;
  let estHBirthYear = refDate.year;
  let estWBirthYear = refDate.year;
  let hasCoupleMonths = false;

  if (coupleInputType === 'birthYear') {
    const hBY = parseNonNegInt(input.husbandBirthYear ?? '');
    const wBY = parseNonNegInt(input.wifeBirthYear ?? '');
    if (hBY === null || wBY === null) {
      errors.push({ code: 'MISSING_FIELD', severity: 'error' });
      return { result: null, errors };
    }
    if (hBY < 1850 || hBY > refDate.year || wBY < 1850 || wBY > refDate.year) {
      errors.push({ code: 'INVALID_BIRTH_YEAR', severity: 'error' });
      return { result: null, errors };
    }
    hY = refDate.year - hBY;
    wY = refDate.year - wBY;
    estHBirthYear = hBY;
    estWBirthYear = wBY;
  } else {
    const parsedHY = parseNonNegInt(input.husbandYears);
    const parsedHM = parseNonNegInt(input.husbandMonths, true);
    const parsedWY = parseNonNegInt(input.wifeYears);
    const parsedWM = parseNonNegInt(input.wifeMonths, true);

    if (parsedHY === null || parsedWY === null) {
      errors.push({ code: 'MISSING_FIELD', severity: 'error' });
      return { result: null, errors };
    }
    if (parsedHM === null || parsedWM === null) {
      errors.push({ code: 'INVALID_AGE', severity: 'error' });
      return { result: null, errors };
    }
    if (parsedHM > 11 || parsedWM > 11) {
      errors.push({ code: 'INVALID_MONTHS', severity: 'error' });
      return { result: null, errors };
    }
    if (parsedHY > 130 || parsedWY > 130) {
      errors.push({ code: 'INVALID_AGE', severity: 'error' });
      return { result: null, errors };
    }
    hY = parsedHY;
    hM = parsedHM;
    wY = parsedWY;
    wM = parsedWM;
    estHBirthYear = subtractYearsMonths(refDate, hY, hM).year;
    estWBirthYear = subtractYearsMonths(refDate, wY, wM).year;
    hasCoupleMonths =
      (input.husbandMonths.trim() !== '' && input.husbandMonths.trim() !== '0') ||
      (input.wifeMonths.trim() !== '' && input.wifeMonths.trim() !== '0');
  }

  if (gapY === null || gapY > 30) {
    errors.push({ code: 'INVALID_MARRIAGE_GAP', severity: 'error' });
    return { result: null, errors };
  }

  let childAgeTotalM = 0;
  let childBirthYear = refDate.year;
  let hasChildMonths = false;
  let formulaChildPart = '';

  if (childInputType === 'birthYear') {
    const rawBY = (input.childBirthYear ?? '').trim();
    if (!rawBY) {
      errors.push({ code: 'MISSING_FIELD', severity: 'error' });
      return { result: null, errors };
    }
    const parsedBY = parseNonNegInt(rawBY);
    if (parsedBY === null || parsedBY < 1850 || parsedBY > refDate.year) {
      errors.push({ code: 'INVALID_CHILD_BIRTH_YEAR', severity: 'error' });
      return { result: null, errors };
    }
    childBirthYear = parsedBY;
    childAgeTotalM = (refDate.year - childBirthYear) * 12;
    formulaChildPart = `Child born ${childBirthYear}`;
  } else {
    const cY = parseNonNegInt(input.childYears ?? '');
    const cM = parseNonNegInt(input.childMonths ?? '', true);
    if (cY === null) {
      errors.push({ code: 'MISSING_FIELD', severity: 'error' });
      return { result: null, errors };
    }
    if (cM === null || cY > 120) {
      errors.push({ code: 'INVALID_CHILD_AGE', severity: 'error' });
      return { result: null, errors };
    }
    if (cM > 11) {
      errors.push({ code: 'INVALID_MONTHS', severity: 'error' });
      return { result: null, errors };
    }
    childAgeTotalM = cY * 12 + cM;
    hasChildMonths = (input.childMonths ?? '').trim() !== '' && (input.childMonths ?? '').trim() !== '0';
    childBirthYear = subtractYearsMonths(refDate, cY, cM).year;
    formulaChildPart = `Child age ${cY}${cM ? `y ${cM}m` : 'y'}`;
  }

  const elapsedMarriedM = childAgeTotalM + gapY * 12;
  const hCurM = hY * 12 + hM;
  const wCurM = wY * 12 + wM;

  const hMarM = hCurM - elapsedMarriedM;
  const wMarM = wCurM - elapsedMarriedM;

  const hMarConv = monthsToYMD(hMarM);
  const wMarConv = monthsToYMD(wMarM);
  const marriedConv = monthsToYMD(elapsedMarriedM);
  const diffM = hCurM - wCurM;
  const diffConv = monthsToYMD(diffM);

  const estMarriageYear = childBirthYear - gapY;
  const accuracy: AccuracyLevel =
    hasChildMonths || hasCoupleMonths ? 'estimated-months' : 'estimated-years';

  const issues: ValidationIssue[] = [];
  if (hMarM < 0) {
    issues.push({ code: 'NEGATIVE_HUSBAND_MARRIAGE_AGE', severity: 'error', spouse: 'husband' });
  } else if (hMarM < 18 * 12) {
    issues.push({ code: 'HUSBAND_UNDER_18', severity: 'warning', spouse: 'husband' });
  }

  if (wMarM < 0) {
    issues.push({ code: 'NEGATIVE_WIFE_MARRIAGE_AGE', severity: 'error', spouse: 'wife' });
  } else if (wMarM < 18 * 12) {
    issues.push({ code: 'WIFE_UNDER_18', severity: 'warning', spouse: 'wife' });
  }

  issues.push({ code: 'ELDEST_CHILD_ESTIMATE', severity: 'info' });
  if (compareCalendarDates(refDate, today) > 0) {
    issues.push({ code: 'FUTURE_REFERENCE_NOTE', severity: 'info' });
  }

  const hMarLabel = `${hMarConv.isNegative ? '−' : ''}${hMarConv.ymd.years}${hMarConv.ymd.months ? `y ${hMarConv.ymd.months}m` : 'y'}`;
  const wMarLabel = `${wMarConv.isNegative ? '−' : ''}${wMarConv.ymd.years}${wMarConv.ymd.months ? `y ${wMarConv.ymd.months}m` : 'y'}`;
  const coupleBasis =
    coupleInputType === 'birthYear' ? ` (H: ${estHBirthYear}, W: ${estWBirthYear})` : '';
  const formulaSummary = `${formulaChildPart} + ${gapY}y gap = ~${marriedConv.ymd.years}${marriedConv.ymd.months ? `y ${marriedConv.ymd.months}m` : 'y'} married (~${estMarriageYear})${coupleBasis} → H: ${hMarLabel}, W: ${wMarLabel}`;

  return {
    errors: [],
    result: {
      mode: 'currentAgeAndDate',
      accuracy,
      referenceDate: refDate,
      marriageDate: null,
      estimatedMarriageYear: estMarriageYear,
      husband: {
        currentAge: { years: hY, months: hM, days: 0 },
        marriageAge: hMarConv.ymd,
        dob: null,
        estimatedBirthYear: estHBirthYear,
        isMarriageAgeNegative: hMarConv.isNegative,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      wife: {
        currentAge: { years: wY, months: wM, days: 0 },
        marriageAge: wMarConv.ymd,
        dob: null,
        estimatedBirthYear: estWBirthYear,
        isMarriageAgeNegative: wMarConv.isNegative,
        totalDaysAtMarriage: null,
        totalDaysCurrent: null,
      },
      ageDifference: diffConv.ymd,
      olderSpouse: diffM > 0 ? 'husband' : diffM < 0 ? 'wife' : 'same',
      yearsMarried: marriedConv.ymd,
      totalDaysMarried: null,
      anniversary: null,
      formulaSummary,
      issues,
    },
  };
}

export type AgeCalcPrecision = 'exact' | 'year-month' | 'year-only';

export interface AgeCalcInput {
  birthYear: string;
  birthMonth: string; // '' or '1'–'12'
  birthDay: string; // '' or '1'–'31'
  referenceDate: string; // YYYY-MM-DD
}

export type AgeCalcErrorCode =
  | 'MISSING_BIRTH_YEAR'
  | 'INVALID_BIRTH_YEAR'
  | 'INVALID_MONTH'
  | 'DAY_REQUIRES_MONTH'
  | 'INVALID_DAY'
  | 'INVALID_REF_DATE'
  | 'DOB_AFTER_REF';

export interface AgeCalcResult {
  precision: AgeCalcPrecision;
  birthYear: number;
  birthMonth: number | null;
  birthDay: number | null;
  referenceDate: CalendarDate;
  age: YMD;
  totalMonths: number | null;
  totalDays: number | null;
  bornWeekday: number | null; // 0=Sunday .. 6=Saturday
  nextBirthday: {
    date: CalendarDate | null;
    daysUntil: number | null;
    turningAge: number;
    isToday: boolean;
  };
}

export function calculateSimpleAge(input: AgeCalcInput): {
  result: AgeCalcResult | null;
  error: AgeCalcErrorCode | null;
} {
  const refDate = parseISODate(input.referenceDate);
  if (!refDate) {
    return { result: null, error: 'INVALID_REF_DATE' };
  }

  const rawY = input.birthYear.trim();
  if (!rawY) {
    return { result: null, error: 'MISSING_BIRTH_YEAR' };
  }
  const birthYear = parseNonNegInt(rawY);
  if (birthYear === null || birthYear < 1850 || birthYear > refDate.year) {
    return { result: null, error: 'INVALID_BIRTH_YEAR' };
  }

  const rawM = input.birthMonth.trim();
  const rawD = input.birthDay.trim();

  let birthMonth: number | null = null;
  if (rawM !== '') {
    const m = parseNonNegInt(rawM);
    if (m === null || m < 1 || m > 12) {
      return { result: null, error: 'INVALID_MONTH' };
    }
    birthMonth = m;
  }

  let birthDay: number | null = null;
  if (rawD !== '') {
    if (birthMonth === null) {
      return { result: null, error: 'DAY_REQUIRES_MONTH' };
    }
    const d = parseNonNegInt(rawD);
    if (d === null || d < 1 || d > daysInMonth(birthYear, birthMonth)) {
      return { result: null, error: 'INVALID_DAY' };
    }
    birthDay = d;
  }

  // Case 1: Birth Year ONLY
  if (birthMonth === null) {
    const years = refDate.year - birthYear;
    return {
      error: null,
      result: {
        precision: 'year-only',
        birthYear,
        birthMonth: null,
        birthDay: null,
        referenceDate: refDate,
        age: { years, months: 0, days: 0 },
        totalMonths: null,
        totalDays: null,
        bornWeekday: null,
        nextBirthday: {
          date: null,
          daysUntil: null,
          turningAge: years + 1,
          isToday: false,
        },
      },
    };
  }

  // Case 2: Birth Year + Birth Month
  if (birthDay === null) {
    const totalMonths = refDate.year * 12 + (refDate.month - 1) - (birthYear * 12 + (birthMonth - 1));
    if (totalMonths < 0) {
      return { result: null, error: 'DOB_AFTER_REF' };
    }
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const isBirthdayMonth = refDate.month === birthMonth;
    return {
      error: null,
      result: {
        precision: 'year-month',
        birthYear,
        birthMonth,
        birthDay: null,
        referenceDate: refDate,
        age: { years, months, days: 0 },
        totalMonths,
        totalDays: null,
        bornWeekday: null,
        nextBirthday: {
          date: null,
          daysUntil: null,
          turningAge: years + 1,
          isToday: isBirthdayMonth,
        },
      },
    };
  }

  // Case 3: Exact Birth Year + Month + Day
  const dob: CalendarDate = { year: birthYear, month: birthMonth, day: birthDay };
  if (compareCalendarDates(dob, refDate) > 0) {
    return { result: null, error: 'DOB_AFTER_REF' };
  }

  const age = diffCalendarDate(dob, refDate);
  const totalDays = diffInTotalDays(dob, refDate);
  const totalMonths = age.years * 12 + age.months;
  const bornWeekday = new Date(Date.UTC(dob.year, dob.month - 1, dob.day, 12, 0, 0)).getUTCDay();

  const buildBirthday = (year: number): CalendarDate => {
    const day =
      dob.month === 2 && dob.day === 29 && !isLeapYear(year) ? 28 : dob.day;
    return { year, month: dob.month, day };
  };
  let nextYear = refDate.year;
  let candidate = buildBirthday(nextYear);
  const isToday = compareCalendarDates(candidate, refDate) === 0;
  if (compareCalendarDates(candidate, refDate) < 0) {
    nextYear += 1;
    candidate = buildBirthday(nextYear);
  }
  const daysUntil = isToday ? 0 : diffInTotalDays(refDate, candidate);

  return {
    error: null,
    result: {
      precision: 'exact',
      birthYear,
      birthMonth,
      birthDay,
      referenceDate: refDate,
      age,
      totalMonths,
      totalDays,
      bornWeekday,
      nextBirthday: {
        date: candidate,
        daysUntil,
        turningAge: isToday ? age.years : nextYear - dob.year,
        isToday,
      },
    },
  };
}

