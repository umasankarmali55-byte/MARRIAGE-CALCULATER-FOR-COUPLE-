import { CalendarDate, ValidationIssueCode, YMD } from './dateMath';

export type Language = 'en' | 'or';

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_NAMES_OR = [
  'ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଏପ୍ରିଲ୍', 'ମେ', 'ଜୁନ୍',
  'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର',
];

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_OR = ['ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର'];

export function getMonthNames(lang: Language): string[] {
  return lang === 'or' ? MONTH_NAMES_OR : MONTH_NAMES_EN;
}

export function getWeekdayName(dayIndex: number, lang: Language): string {
  return lang === 'or' ? WEEKDAYS_OR[dayIndex] : WEEKDAYS_EN[dayIndex];
}

export function formatCalendarDate(d: CalendarDate, lang: Language): string {
  const months = lang === 'or' ? MONTH_NAMES_OR : MONTH_NAMES_EN;
  return `${d.day} ${months[d.month - 1]} ${d.year}`;
}

export function formatDayMonth(day: number, month: number, lang: Language): string {
  const months = lang === 'or' ? MONTH_NAMES_OR : MONTH_NAMES_EN;
  return `${day} ${months[month - 1]}`;
}

export function formatYMD(ymd: YMD, lang: Language, showDays = false): string {
  if (lang === 'or') {
    const parts: string[] = [`${ymd.years} ବର୍ଷ`];
    if (ymd.months > 0 || showDays) parts.push(`${ymd.months} ମାସ`);
    if (showDays) parts.push(`${ymd.days} ଦିନ`);
    return parts.join(', ');
  }
  const yLabel = ymd.years === 1 ? 'year' : 'years';
  const mLabel = ymd.months === 1 ? 'month' : 'months';
  const dLabel = ymd.days === 1 ? 'day' : 'days';
  const parts: string[] = [`${ymd.years} ${yLabel}`];
  if (ymd.months > 0 || showDays) parts.push(`${ymd.months} ${mLabel}`);
  if (showDays) parts.push(`${ymd.days} ${dLabel}`);
  return parts.join(', ');
}

export interface TranslationDict {
  appTitle: string;
  appSubtitle: string;
  offlineMeta: string;
  navCalculator: string;
  navResults: string;
  navInstall: string;
  installApp: string;
  installedLabel: string;
  offlineBanner: string;

  modeA: string;
  modeAShort: string;
  modeAMobile: string;
  modeADesc: string;
  modeB: string;
  modeBShort: string;
  modeBMobile: string;
  modeBDesc: string;
  modeC: string;
  modeCShort: string;
  modeCMobile: string;
  modeCDesc: string;

  husband: string;
  wife: string;
  husbandUpper: string;
  wifeUpper: string;
  currentAgeLabel: string;
  husbandCurrentAge: string;
  wifeCurrentAge: string;
  husbandDob: string;
  wifeDob: string;
  husbandBirthYear: string;
  wifeBirthYear: string;
  birthYearPlaceholder: string;
  modeBExactSub: string;
  modeBBirthYearSub: string;
  exampleBirthYear: string;
  marriageDate: string;
  modeCDateSub: string;
  modeCEldestChildSub: string;
  coupleByAge: string;
  coupleByBirthYear: string;
  coupleDetailsLabel: string;
  eldestChildHeading: string;
  childByBirthYear: string;
  childByAge: string;
  eldestChildBirthYear: string;
  eldestChildAge: string;
  childBirthYearPlaceholder: string;
  yearsBeforeChildLabel: string;
  yearsBeforeChildHint: string;
  referenceDate: string;
  referenceDateNote: string;
  resetToday: string;
  changeRefDate: string;
  hideRefDate: string;

  years: string;
  months: string;
  days: string;
  yearsUnit: string;
  monthsUnit: string;
  daysUnit: string;
  optionalPlaceholder: string;

  whoseMarriageAgeKnown: string;
  knownMarriageAge: string;
  quickExamples: string;
  example1: string;
  example2: string;
  exampleDates: string;

  calculate: string;
  reset: string;
  editInput: string;
  swap: string;
  printReport: string;
  downloadPdf: string;
  shareResults: string;
  copiedToast: string;
  sharedToast: string;
  pdfSavedToast: string;
  zipDownloadingToast: string;

  resultsHeading: string;
  noResultsTitle: string;
  noResultsBody: string;
  ageAtMarriage: string;
  currentRefAge: string;
  dateOfBirth: string;
  estimatedBirthYear: string;
  negativeAgeTag: string;

  exactAccuracyLabel: string;
  exactAccuracySub: string;
  estimatedYearsLabel: string;
  estimatedYearsSub: string;
  estimatedMonthsLabel: string;
  estimatedMonthsSub: string;

  marriageSummary: string;
  ageDifference: string;
  husbandOlderBy: string;
  wifeOlderBy: string;
  sameAge: string;
  yearsMarried: string;
  anniversaryDate: string;
  nextAnniversaryIn: string;
  daysAway: string;
  todayAnniversary: string;
  totalDaysLabel: string;
  estMarriageYear: string;
  formulaUsed: string;
  timelineHeading: string;
  birth: string;
  marriage: string;
  present: string;

  savedHistory: string;
  saveToHistory: string;
  savedToast: string;
  clearHistory: string;
  loadEntry: string;
  emptyHistory: string;

  installHeading: string;
  installSubheading: string;
  androidTitle: string;
  androidSteps: string[];
  windowsTitle: string;
  windowsSteps: string[];
  iosTitle: string;
  iosSteps: string[];
  downloadZipTitle: string;
  downloadZipDesc: string;
  downloadZipBtn: string;
  installUnavailableToast: string;
  installBannerTitle: string;
  installBannerSub: string;
  close: string;

  ageTabShort: string;
  ageTabMobile: string;
  ageTabDesc: string;
  birthYearLabel: string;
  birthMonthLabel: string;
  birthDayLabel: string;
  selectMonthPlaceholder: string;
  dayPlaceholder: string;
  lockRefDate: string;
  unlockRefDate: string;
  refDateLockedNote: string;
  calculatedAgeHeading: string;
  ageEmptyTitle: string;
  ageEmptyBody: string;
  ageExactBadge: string;
  ageYearMonthBadge: string;
  ageYearOnlyBadge: string;
  agePrecisionLabel: string;
  nextBirthdayLabel: string;
  turningAgeLabel: string;
  happyBirthdayToday: string;
  bornOnLabel: string;
  totalMonthsLabel: string;
  birthDateSummaryLabel: string;
  ageCalcErrors: Record<
    | 'MISSING_BIRTH_YEAR'
    | 'INVALID_BIRTH_YEAR'
    | 'INVALID_MONTH'
    | 'DAY_REQUIRES_MONTH'
    | 'INVALID_DAY'
    | 'INVALID_REF_DATE'
    | 'DOB_AFTER_REF',
    string
  >;

  privacyNote: string;
  reportTitle: string;
  reportSubtitle: string;
  reportGeneratedOn: string;
  reportModeLabel: string;
  reportAccuracyLabel: string;

  milestones: Record<string, string>;
  issues: Record<ValidationIssueCode, string>;
}

const en: TranslationDict = {
  appTitle: 'Marriage Age Calculator',
  appSubtitle: 'Husband & Wife Age Analysis',
  offlineMeta: '100% Offline Ready · Private On-Device Math · English & ଓଡ଼ିଆ',
  navCalculator: 'Calculator',
  navResults: 'Results',
  navInstall: 'Install Guide',
  installApp: 'Install App',
  installedLabel: 'App Installed',
  offlineBanner: 'Offline mode active — calculator works completely without internet.',

  modeA: 'Known Marriage Age',
  modeAShort: 'Mode A · Known Age',
  modeAMobile: 'Mode A',
  modeADesc: 'Enter both current ages and one spouse’s marriage age to find the other.',
  modeB: 'Exact Dates (DOB)',
  modeBShort: 'Mode B · By Dates',
  modeBMobile: 'Mode B',
  modeBDesc: 'Use birth years with marriage age, or exact dates of birth and marriage.',
  modeC: 'Date / Eldest Child',
  modeCShort: 'Mode C · Date / Child',
  modeCMobile: 'Date / Child',
  modeCDesc: 'Enter current ages or birth years, then calculate from marriage date or eldest child’s age / birth year.',

  husband: 'Husband',
  wife: 'Wife',
  husbandUpper: 'HUSBAND',
  wifeUpper: 'WIFE',
  currentAgeLabel: 'Current Age',
  husbandCurrentAge: "Husband's Current Age",
  wifeCurrentAge: "Wife's Current Age",
  husbandDob: "Husband's Date of Birth",
  wifeDob: "Wife's Date of Birth",
  husbandBirthYear: "Husband's Birth Year",
  wifeBirthYear: "Wife's Birth Year",
  birthYearPlaceholder: 'e.g. 1970',
  modeBExactSub: 'Exact Dates (DOB)',
  modeBBirthYearSub: 'Birth Year & Marriage Age',
  exampleBirthYear: 'Birth Years 1970 & 1979, Husband 23',
  marriageDate: 'Date of Marriage',
  modeCDateSub: 'Marriage Date',
  modeCEldestChildSub: 'Eldest Child (Age / Year)',
  coupleByAge: 'Current Age',
  coupleByBirthYear: 'Birth Year',
  coupleDetailsLabel: 'Couple Input',
  eldestChildHeading: 'Eldest Child Details',
  childByBirthYear: 'Birth Year',
  childByAge: 'Current Age',
  eldestChildBirthYear: 'Eldest Child’s Birth Year',
  eldestChildAge: 'Eldest Child’s Current Age',
  childBirthYearPlaceholder: 'e.g. 2004',
  yearsBeforeChildLabel: 'Years married before eldest child',
  yearsBeforeChildHint: 'Default 1 yr. Set 0 if born in the same year as marriage.',
  referenceDate: 'Reference / Current Date',
  referenceDateNote: 'Defaults to today. Change to calculate ages for another date.',
  resetToday: 'Use Today',
  changeRefDate: 'Change reference date',
  hideRefDate: 'Hide reference date',

  years: 'Years',
  months: 'Months',
  days: 'Days',
  yearsUnit: 'yrs',
  monthsUnit: 'mos',
  daysUnit: 'days',
  optionalPlaceholder: '0 (opt.)',

  whoseMarriageAgeKnown: 'Whose marriage age is known?',
  knownMarriageAge: 'Known Marriage Age',
  quickExamples: 'Load Example',
  example1: 'Husband 56, Wife 47, Husband married at 23',
  example2: 'Husband 56, Wife 47, Wife married at 20',
  exampleDates: 'Exact DOB Sample',

  calculate: 'Calculate',
  reset: 'Reset',
  editInput: 'Edit Input',
  swap: 'Swap',
  printReport: 'Print Report',
  downloadPdf: 'Download PDF',
  shareResults: 'Share Results',
  copiedToast: 'Results copied to clipboard.',
  sharedToast: 'Results shared.',
  pdfSavedToast: 'PDF report downloaded.',
  zipDownloadingToast: 'Standalone offline PWA package downloaded.',

  resultsHeading: 'Marriage Age Results',
  noResultsTitle: 'Enter details and press Calculate',
  noResultsBody:
    'Choose a mode and enter the ages or dates, then tap Calculate to see both spouses’ marriage ages, age difference, and anniversary details.',
  ageAtMarriage: 'Age at Marriage',
  currentRefAge: 'Age on Reference Date',
  dateOfBirth: 'Date of Birth',
  estimatedBirthYear: 'Est. Birth Year',
  negativeAgeTag: 'Negative / Invalid Age',

  exactAccuracyLabel: 'Exact Calendar Calculation',
  exactAccuracySub:
    'Calculated from exact dates of birth and marriage date, including leap years and birthday timing.',
  estimatedYearsLabel: 'Estimated Calculation (Completed Years)',
  estimatedYearsSub:
    'No birth months were entered. Because exact birthdays are unknown, ages may vary by up to ±1 year.',
  estimatedMonthsLabel: 'Estimated Calculation (Years & Months)',
  estimatedMonthsSub:
    'Months are included for higher accuracy, though exact birth days are unavailable (±1 month range).',

  marriageSummary: 'Marriage Summary',
  ageDifference: 'Age Difference',
  husbandOlderBy: 'Husband is older by',
  wifeOlderBy: 'Wife is older by',
  sameAge: 'Same age',
  yearsMarried: 'Time Married',
  anniversaryDate: 'Marriage Anniversary',
  nextAnniversaryIn: 'Next anniversary in',
  daysAway: 'days',
  todayAnniversary: 'Anniversary is on the reference date!',
  totalDaysLabel: 'Total Days',
  estMarriageYear: 'Approx. Marriage Year',
  formulaUsed: 'Calculation Basis',
  timelineHeading: 'Life & Marriage Timeline',
  birth: 'Birth',
  marriage: 'Marriage',
  present: 'Reference',

  savedHistory: 'Recent Calculations (Local)',
  saveToHistory: 'Save Result',
  savedToast: 'Saved on this device.',
  clearHistory: 'Clear All',
  loadEntry: 'Open',
  emptyHistory: 'Saved calculations stay privately in your browser for offline reference.',

  installHeading: 'Install & Use Offline',
  installSubheading:
    'Install Marriage Age Calculator on your phone or computer so it opens instantly with no internet required.',
  androidTitle: 'Android (Chrome)',
  androidSteps: [
    'Open this app in Google Chrome on your Android phone or tablet.',
    'Tap the Install App button in the header (or tap the three-dot menu ⋮ in Chrome).',
    'Select "Install app" or "Add to Home screen" and confirm.',
    'Launch it from your home screen — it works 100% offline.',
  ],
  windowsTitle: 'Windows (Chrome / Edge)',
  windowsSteps: [
    'Open this app in Chrome or Microsoft Edge on your PC.',
    'Click the Install App button in the header (or the install icon in the address bar).',
    'Confirm "Install" to add it to your Desktop and Start Menu.',
    'Use it anytime in its own window without an internet connection.',
  ],
  iosTitle: 'iPhone / iPad (Safari)',
  iosSteps: [
    'Open this app in Safari.',
    'Tap the Share button at the bottom of the screen.',
    'Scroll down and tap "Add to Home Screen".',
    'Tap "Add" to install the offline icon on your home screen.',
  ],
  downloadZipTitle: 'Download Offline Project ZIP',
  downloadZipDesc:
    'Save a complete standalone HTML/CSS/JS/Manifest/Service-Worker ZIP copy with icons for backup or offline hosting.',
  downloadZipBtn: 'Download ZIP',
  installUnavailableToast: 'Open in Chrome or Edge to install directly, or use Download ZIP.',
  installBannerTitle: 'Use Offline Anywhere',
  installBannerSub: 'Install directly to your phone or computer — zero internet required.',
  close: 'Close',

  ageTabShort: 'Age Calculator',
  ageTabMobile: 'Age Calc',
  ageTabDesc: 'Enter Birth Year only, Year & Month, or full Year, Month & Day. Lock the Reference Date for quick repeated checks.',
  birthYearLabel: 'Birth Year',
  birthMonthLabel: 'Birth Month (Optional)',
  birthDayLabel: 'Birth Day (Optional)',
  selectMonthPlaceholder: 'Optional',
  dayPlaceholder: '1–31',
  lockRefDate: 'Lock',
  unlockRefDate: 'Unlock',
  refDateLockedNote: 'Reference date is locked so it stays fixed while you calculate multiple ages.',
  calculatedAgeHeading: 'Calculated Age',
  ageEmptyTitle: 'Enter Birth Year to calculate age',
  ageEmptyBody: 'Month and Day are optional. Lock the Reference Date above to keep comparing against the same date.',
  ageExactBadge: 'Exact Calendar Age',
  ageYearMonthBadge: 'Year & Month Estimate (±1 month)',
  ageYearOnlyBadge: 'Birth Year Estimate (±1 year)',
  agePrecisionLabel: 'Accuracy',
  nextBirthdayLabel: 'Next Birthday',
  turningAgeLabel: 'Turning',
  happyBirthdayToday: 'Birthday is on the reference date!',
  bornOnLabel: 'Born On',
  totalMonthsLabel: 'Total Months',
  birthDateSummaryLabel: 'Birth Info',
  ageCalcErrors: {
    MISSING_BIRTH_YEAR: 'Please enter a valid Birth Year (e.g. 1995).',
    INVALID_BIRTH_YEAR: 'Birth Year must be between 1850 and the reference date year.',
    INVALID_MONTH: 'Please select a valid month (1 to 12).',
    DAY_REQUIRES_MONTH: 'Please select the Birth Month when entering a Birth Day.',
    INVALID_DAY: 'Please enter a valid day for the selected month and year.',
    INVALID_REF_DATE: 'Please enter a valid Reference Date.',
    DOB_AFTER_REF: 'Birth date cannot be after the Reference Date.',
  },

  privacyNote: 'All calculations run locally in your browser. No personal dates or ages are ever sent to any server.',
  reportTitle: 'Marriage Age Analysis Report',
  reportSubtitle: 'Husband & Wife Marriage Age Calculator',
  reportGeneratedOn: 'Reference Date',
  reportModeLabel: 'Calculation Mode',
  reportAccuracyLabel: 'Accuracy',

  milestones: {
    paper: '1st (Paper)',
    wood: '5th (Wood)',
    tin: '10th (Tin)',
    crystal: '15th (Crystal)',
    china: '20th (China)',
    silver: '25th (Silver Jubilee)',
    pearl: '30th (Pearl)',
    coral: '35th (Coral)',
    ruby: '40th (Ruby)',
    sapphire: '45th (Sapphire)',
    golden: '50th (Golden Jubilee)',
    emerald: '55th (Emerald)',
    diamond: '60th (Diamond Jubilee)',
    platinum: '75th (Platinum Jubilee)',
  },

  issues: {
    MISSING_FIELD: 'Please fill in all required ages or dates before calculating.',
    INVALID_AGE: 'Please enter valid whole numbers for age (0 to 130 years).',
    INVALID_MONTHS: 'Months must be between 0 and 11.',
    INVALID_DATE: 'Please enter valid calendar dates.',
    INVALID_BIRTH_YEAR: 'Please enter valid birth years (1850 up to the reference year).',
    INVALID_CHILD_BIRTH_YEAR: 'Eldest child’s birth year must be between 1850 and the reference date year.',
    INVALID_CHILD_AGE: 'Please enter a valid age for the eldest child (0 to 120 years).',
    INVALID_MARRIAGE_GAP: 'Years married before eldest child must be between 0 and 30.',
    FUTURE_MARRIAGE_DATE: 'Marriage date cannot be in the future (after today or the reference date).',
    FUTURE_MARRIAGE_YEAR: 'Calculated marriage year is in the future. Please check the birth year and marriage age.',
    DOB_AFTER_REFERENCE: 'Date of birth cannot be after the reference date.',
    MARRIAGE_BEFORE_HUSBAND_DOB: 'Marriage date cannot be earlier than the husband’s date of birth.',
    MARRIAGE_BEFORE_WIFE_DOB: 'Marriage date cannot be earlier than the wife’s date of birth.',
    KNOWN_AGE_EXCEEDS_CURRENT: 'Known marriage age cannot be greater than the current age.',
    NEGATIVE_HUSBAND_MARRIAGE_AGE:
      'Warning: Calculated husband’s marriage age is below zero. Check the entered ages or marriage date — this implies marriage before birth.',
    NEGATIVE_WIFE_MARRIAGE_AGE:
      'Warning: Calculated wife’s marriage age is below zero. Check the entered ages or marriage date — this implies marriage before birth.',
    FUTURE_REFERENCE_NOTE: 'Note: You selected a future reference date for age projection.',
    HUSBAND_UNDER_18: 'Note: Husband’s calculated age at marriage is below 18 years.',
    WIFE_UNDER_18: 'Note: Wife’s calculated age at marriage is below 18 years.',
    COMPLETED_YEARS_ESTIMATE:
      'Calculations based only on completed years (without months or exact DOB) are estimates (±1 year).',
    MONTHS_ESTIMATE:
      'Calculations using current age (years and months) without exact birth days are estimates (±1 month).',
    BIRTH_YEAR_ESTIMATE:
      'Calculations based only on birth years (without exact birth month/day) are estimates (±1 year).',
    ELDEST_CHILD_ESTIMATE:
      'Estimated from the eldest child’s age or birth year plus the selected years married before the child. Actual marriage age may vary.',
  },
};

const or: TranslationDict = {
  appTitle: 'ବିବାହ ବୟସ କାଲକୁଲେଟର୍',
  appSubtitle: 'ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀଙ୍କ ବୟସ ବିଶ୍ଳେଷଣ',
  offlineMeta: '୧୦୦% ଅଫଲାଇନ୍ · ସମ୍ପୂର୍ଣ୍ଣ ଗୋପନୀୟ · ଓଡ଼ିଆ ଓ English',
  navCalculator: 'କାଲକୁଲେଟର୍',
  navResults: 'ଫଳାଫଳ',
  navInstall: 'ଇନଷ୍ଟଲ୍ ଗାଇଡ୍',
  installApp: 'ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ',
  installedLabel: 'ଇନଷ୍ଟଲ୍ ହୋଇଛି',
  offlineBanner: 'ଅଫଲାଇନ୍ ମୋଡ୍ ଚାଲୁ ଅଛି — ଇଣ୍ଟରନେଟ୍ ବିନା ମଧ୍ୟ ସମ୍ପୂର୍ଣ୍ଣ କାମ କରିବ।',

  modeA: 'ଜଣା ବିବାହ ବୟସ',
  modeAShort: 'ମୋଡ୍ A · ଜଣା ବୟସ',
  modeAMobile: 'ମୋଡ୍ A',
  modeBShort: 'ମୋଡ୍ B · ଜନ୍ମ ତାରିଖ',
  modeBMobile: 'ମୋଡ୍ B',
  modeB: 'ସଠିକ୍ ତାରିଖ (ଜନ୍ମ ତାରିଖ)',
  modeADesc: 'ଉଭୟଙ୍କ ବର୍ତ୍ତମାନ ବୟସ ଓ ଜଣଙ୍କର ବିବାହ ବୟସ ଦେଇ ଅନ୍ୟଜଣଙ୍କର ବିବାହ ବୟସ ଜାଣନ୍ତୁ।',
  modeBDesc: 'ଜନ୍ମ ବର୍ଷ ଓ ବିବାହ ବୟସ କିମ୍ବା ସଠିକ୍ ଜନ୍ମ ତାରିଖ ଦେଇ ହିସାବ କରନ୍ତୁ।',
  modeC: 'ତାରିଖ / ବଡ଼ ପିଲା',
  modeCShort: 'ମୋଡ୍ C · ତାରିଖ / ପିଲା',
  modeCMobile: 'ପିଲା/ତାରିଖ',
  modeCDesc: 'ବର୍ତ୍ତମାନ ବୟସ କିମ୍ବା ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ ଓ ବିବାହ ତାରିଖ କିମ୍ବା ବଡ଼ ପିଲାର ବୟସ / ଜନ୍ମ ବର୍ଷରୁ ବିବାହ ବୟସ ହିସାବ କରନ୍ତୁ।',

  husband: 'ସ୍ୱାମୀ',
  wife: 'ସ୍ତ୍ରୀ',
  husbandUpper: 'ସ୍ୱାମୀ',
  wifeUpper: 'ସ୍ତ୍ରୀ',
  currentAgeLabel: 'ବର୍ତ୍ତମାନ ବୟସ',
  husbandCurrentAge: 'ସ୍ୱାମୀଙ୍କ ବର୍ତ୍ତମାନ ବୟସ',
  wifeCurrentAge: 'ସ୍ତ୍ରୀଙ୍କ ବର୍ତ୍ତମାନ ବୟସ',
  husbandDob: 'ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ତାରିଖ',
  wifeDob: 'ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ତାରିଖ',
  husbandBirthYear: 'ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ବର୍ଷ',
  wifeBirthYear: 'ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ବର୍ଷ',
  birthYearPlaceholder: 'ଯଥା: 1970',
  modeBExactSub: 'ସଠିକ୍ ଜନ୍ମ ତାରିଖ',
  modeBBirthYearSub: 'ଜନ୍ମ ବର୍ଷ ଓ ବିବାହ ବୟସ',
  exampleBirthYear: 'ଜନ୍ମ ବର୍ଷ 1970 ଓ 1979, ସ୍ୱାମୀ 23',
  marriageDate: 'ବିବାହ ତାରିଖ',
  modeCDateSub: 'ବିବାହ ତାରିଖ',
  modeCEldestChildSub: 'ବଡ଼ ପିଲା (ବୟସ / ବର୍ଷ)',
  coupleByAge: 'ବର୍ତ୍ତମାନ ବୟସ',
  coupleByBirthYear: 'ଜନ୍ମ ବର୍ଷ',
  coupleDetailsLabel: 'ଦମ୍ପତି ତଥ୍ୟ',
  eldestChildHeading: 'ବଡ଼ ପିଲାର ତଥ୍ୟ',
  childByBirthYear: 'ଜନ୍ମ ବର୍ଷ',
  childByAge: 'ବର୍ତ୍ତମାନ ବୟସ',
  eldestChildBirthYear: 'ବଡ଼ ପିଲାର ଜନ୍ମ ବର୍ଷ',
  eldestChildAge: 'ବଡ଼ ପିଲାର ବର୍ତ୍ତମାନ ବୟସ',
  childBirthYearPlaceholder: 'ଯଥା: 2004',
  yearsBeforeChildLabel: 'ବଡ଼ ପିଲା ପୂର୍ବରୁ ବିବାହ ବର୍ଷ',
  yearsBeforeChildHint: 'ଡିଫଲ୍ଟ ୧ ବର୍ଷ। ସମାନ ବର୍ଷରେ ଜନ୍ମ ହୋଇଥିଲେ 0 ଦିଅନ୍ତୁ।',
  referenceDate: 'ବର୍ତ୍ତମାନ / ରେଫରେନ୍ସ ତାରିଖ',
  referenceDateNote: 'ଡିଫଲ୍ଟ ଭାବରେ ଆଜିର ତାରିଖ ନିଆଯାଇଛି। ଅନ୍ୟ ତାରିଖ ପାଇଁ ବଦଳାନ୍ତୁ।',
  resetToday: 'ଆଜିର ତାରିଖ',
  changeRefDate: 'ରେଫରେନ୍ସ ତାରିଖ ବଦଳାନ୍ତୁ',
  hideRefDate: 'ଲୁଚାନ୍ତୁ',

  years: 'ବର୍ଷ',
  months: 'ମାସ',
  days: 'ଦିନ',
  yearsUnit: 'ବର୍ଷ',
  monthsUnit: 'ମାସ',
  daysUnit: 'ଦିନ',
  optionalPlaceholder: '୦ (ଇଚ୍ଛାଧୀନ)',

  whoseMarriageAgeKnown: 'କାହାର ବିବାହ ବୟସ ଜଣା ଅଛି?',
  knownMarriageAge: 'ଜଣାଥିବା ବିବାହ ବୟସ',
  quickExamples: 'ଉଦାହରଣ ଦେଖନ୍ତୁ',
  example1: 'ସ୍ୱାମୀ ୫୬, ସ୍ତ୍ରୀ ୪୭, ସ୍ୱାମୀ ବିବାହ ୨୩',
  example2: 'ସ୍ୱାମୀ ୫୬, ସ୍ତ୍ରୀ ୪୭, ସ୍ତ୍ରୀ ବିବାହ ୨୦',
  exampleDates: 'ତାରିଖ ଉଦାହରଣ',

  calculate: 'ହିସାବ କରନ୍ତୁ',
  reset: 'ରିସେଟ୍',
  editInput: 'ସଂଶୋଧନ କରନ୍ତୁ',
  swap: 'ଅଦଳବଦଳ',
  printReport: 'ପ୍ରିଣ୍ଟ କରନ୍ତୁ',
  downloadPdf: 'PDF ଡାଉନଲୋଡ୍',
  shareResults: 'ସେୟାର୍ କରନ୍ତୁ',
  copiedToast: 'ଫଳାଫଳ କ୍ଲିପବୋର୍ଡକୁ କପି ହୋଇଗଲା।',
  sharedToast: 'ଫଳାଫଳ ସେୟାର୍ କରାଗଲା।',
  pdfSavedToast: 'PDF ରିପୋର୍ଟ ଡାଉନଲୋଡ୍ ହୋଇଗଲା।',
  zipDownloadingToast: 'ଅଫଲାଇନ୍ PWA ZIP ପ୍ୟାକେଜ୍ ଡାଉନଲୋଡ୍ ହୋଇଗଲା।',

  resultsHeading: 'ବିବାହ ବୟସ ଫଳାଫଳ',
  noResultsTitle: 'ତଥ୍ୟ ଦେଇ "ହିସାବ କରନ୍ତୁ" ଦବାନ୍ତୁ',
  noResultsBody:
    'ଏକ ମୋଡ୍ ବାଛି ବୟସ କିମ୍ବା ତାରିଖ ଦିଅନ୍ତୁ ଓ "ହିସାବ କରନ୍ତୁ" ଦବାଇ ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀଙ୍କ ବିବାହ ବୟସ, ବୟସ ପାର୍ଥକ୍ୟ ଓ ବାର୍ଷିକୀ ତଥ୍ୟ ଦେଖନ୍ତୁ।',
  ageAtMarriage: 'ବିବାହ ସମୟରେ ବୟସ',
  currentRefAge: 'ବର୍ତ୍ତମାନ / ରେଫରେନ୍ସ ବୟସ',
  dateOfBirth: 'ଜନ୍ମ ତାରିଖ',
  estimatedBirthYear: 'ଆନୁମାନିକ ଜନ୍ମ ବର୍ଷ',
  negativeAgeTag: 'ଋଣାତ୍ମକ / ଅସମ୍ଭବ ବୟସ',

  exactAccuracyLabel: 'ସଠିକ୍ କ୍ୟାଲେଣ୍ଡର୍ ହିସାବ',
  exactAccuracySub:
    'ଜନ୍ମ ତାରିଖ ଓ ବିବାହ ତାରିଖରୁ ଲିପ୍ ଇୟର୍ ସହ ସଠିକ୍ ବର୍ଷ, ମାସ ଓ ଦିନ ହିସାବ କରାଯାଇଛି।',
  estimatedYearsLabel: 'ଆନୁମାନିକ ହିସାବ (କେବଳ ବର୍ଷ)',
  estimatedYearsSub:
    'ଜନ୍ମ ମାସ କିମ୍ବା ସଠିକ୍ ଜନ୍ମ ତାରିଖ ଦିଆଯାଇନାହିଁ, ତେଣୁ ବୟସ ±୧ ବର୍ଷ ଭିନ୍ନ ହୋଇପାରେ।',
  estimatedMonthsLabel: 'ଆନୁମାନିକ ହିସାବ (ବର୍ଷ ଓ ମାସ)',
  estimatedMonthsSub:
    'ମାସ ସହିତ ହିସାବ କରାଯାଇଛି, କିନ୍ତୁ ସଠିକ୍ ଜନ୍ମ ଦିନ ନଥିବାରୁ ±୧ ମାସ ପାର୍ଥକ୍ୟ ରହିପାରେ।',

  marriageSummary: 'ବିବାହ ସାରାଂଶ',
  ageDifference: 'ବୟସ ପାର୍ଥକ୍ୟ',
  husbandOlderBy: 'ସ୍ୱାମୀ ବଡ଼ ଅଟନ୍ତି',
  wifeOlderBy: 'ସ୍ତ୍ରୀ ବଡ଼ ଅଟନ୍ତି',
  sameAge: 'ସମାନ ବୟସ',
  yearsMarried: 'ବିବାହ ସମୟକାଳ',
  anniversaryDate: 'ବିବାହ ବାର୍ଷିକୀ ତାରିଖ',
  nextAnniversaryIn: 'ପରବର୍ତ୍ତୀ ବାର୍ଷିକୀ',
  daysAway: 'ଦିନ ପରେ',
  todayAnniversary: 'ରେଫରେନ୍ସ ତାରିଖରେ ବିବାହ ବାର୍ଷିକୀ!',
  totalDaysLabel: 'ମୋଟ ଦିନ',
  estMarriageYear: 'ଆନୁମାନିକ ବିବାହ ବର୍ଷ',
  formulaUsed: 'ହିସାବ ସୂତ୍ର',
  timelineHeading: 'ଜୀବନ ଓ ବିବାହ ଟାଇମଲାଇନ୍',
  birth: 'ଜନ୍ମ',
  marriage: 'ବିବାହ',
  present: 'ରେଫରେନ୍ସ',

  savedHistory: 'ପୂର୍ବ ହିସାବ (ଏହି ଡିଭାଇସରେ)',
  saveToHistory: 'ସେଭ୍ କରନ୍ତୁ',
  savedToast: 'ଏହି ଡିଭାଇସରେ ସେଭ୍ ହୋଇଗଲା।',
  clearHistory: 'ସବୁ ହଟାନ୍ତୁ',
  loadEntry: 'ଖୋଲନ୍ତୁ',
  emptyHistory: 'ସେଭ୍ ହୋଇଥିବା ହିସାବ କେବଳ ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ସୁରକ୍ଷିତ ରହେ।',

  installHeading: 'ଇନଷ୍ଟଲ୍ ଓ ଅଫଲାଇନ୍ ବ୍ୟବହାର',
  installSubheading:
    'ଆପଣଙ୍କ ଫୋନ୍ କିମ୍ବା କମ୍ପ୍ୟୁଟରରେ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ ଓ ବିନା ଇଣ୍ଟରନେଟରେ ସବୁବେଳେ ବ୍ୟବହାର କରନ୍ତୁ।',
  androidTitle: 'Android (Chrome)',
  androidSteps: [
    'ଆପଣଙ୍କ Android ଫୋନ୍ କିମ୍ବା ଟାବଲେଟରେ Chrome ବ୍ରାଉଜରରେ ଆପ୍ ଖୋଲନ୍ତୁ।',
    'ଉପରେ ଥିବା "ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ" ବଟନ୍ ଦବାନ୍ତୁ (କିମ୍ବା Chrome ମେନୁ ⋮ ଖୋଲନ୍ତୁ)।',
    '"Install app" କିମ୍ବା "Add to Home screen" ବାଛି ନିଶ୍ଚିତ କରନ୍ତୁ।',
    'ହୋମ୍ ସ୍କ୍ରିନରୁ ଖୋଲନ୍ତୁ — ଏହା ୧୦୦% ଅଫଲାଇନ୍ କାମ କରିବ।',
  ],
  windowsTitle: 'Windows (Chrome / Edge)',
  windowsSteps: [
    'ଆପଣଙ୍କ କମ୍ପ୍ୟୁଟରରେ Chrome କିମ୍ବା Edge ବ୍ରାଉଜରରେ ଖୋଲନ୍ତୁ।',
    'ଉପରେ ଥିବା "ଆପ୍ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ" ବଟନ୍ (କିମ୍ବା address bar ଆଇକନ୍) କ୍ଲିକ୍ କରନ୍ତୁ।',
    '"Install" ଦବାଇ Desktop ଓ Start Menu ରେ ଯୋଡ଼ନ୍ତୁ।',
    'ଇଣ୍ଟରନେଟ୍ ନଥିଲେ ମଧ୍ୟ ଯେକୌଣସି ସମୟରେ ଖୋଲିପାରିବେ।',
  ],
  iosTitle: 'iPhone / iPad (Safari)',
  iosSteps: [
    'Safari ବ୍ରାଉଜରରେ ଆପ୍ ଖୋଲନ୍ତୁ।',
    'ତଳେ ଥିବା Share ବଟନ୍ ଟ୍ୟାପ୍ କରନ୍ତୁ।',
    'ତଳକୁ ସ୍କ୍ରୋଲ୍ କରି "Add to Home Screen" ଟ୍ୟାପ୍ କରନ୍ତୁ।',
    '"Add" ଦବାଇ ହୋମ୍ ସ୍କ୍ରିନରେ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ।',
  ],
  downloadZipTitle: 'ଅଫଲାଇନ୍ ପ୍ରୋଜେକ୍ଟ ZIP ଡାଉନଲୋଡ୍',
  downloadZipDesc:
    'HTML, CSS, JS, manifest, service-worker ଓ ଆଇକନ୍ ସହିତ ସମ୍ପୂର୍ଣ୍ଣ ଅଫଲାଇନ୍ ZIP ଫାଇଲ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ।',
  downloadZipBtn: 'ZIP ଡାଉନଲୋଡ୍',
  installUnavailableToast: 'ସିଧାସଳଖ ଇନଷ୍ଟଲ୍ ପାଇଁ Chrome କିମ୍ବା Edge ରେ ଖୋଲନ୍ତୁ, କିମ୍ବା ZIP ଡାଉନଲୋଡ୍ କରନ୍ତୁ।',
  installBannerTitle: 'ସବୁବେଳେ ଅଫଲାଇନ୍ ବ୍ୟବହାର କରନ୍ତୁ',
  installBannerSub: 'ଆପଣଙ୍କ ଫୋନ୍ କିମ୍ବା କମ୍ପ୍ୟୁଟରରେ ସିଧାସଳଖ ଇନଷ୍ଟଲ୍ କରନ୍ତୁ — ଇଣ୍ଟରନେଟ୍ ଦରକାର ନାହିଁ।',
  close: 'ବନ୍ଦ କରନ୍ତୁ',

  ageTabShort: 'ବୟସ କାଲକୁଲେଟର୍',
  ageTabMobile: 'ବୟସ',
  ageTabDesc: 'କେବଳ ଜନ୍ମ ବର୍ଷ, କିମ୍ବା ବର୍ଷ ଓ ମାସ, କିମ୍ବା ସମ୍ପୂର୍ଣ୍ଣ ତାରିଖ ଦିଅନ୍ତୁ। ଏକାଧିକ ହିସାବ ପାଇଁ ରେଫରେନ୍ସ ତାରିଖ ଲକ୍ କରିପାରିବେ।',
  birthYearLabel: 'ଜନ୍ମ ବର୍ଷ',
  birthMonthLabel: 'ଜନ୍ମ ମାସ (ଇଚ୍ଛାଧୀନ)',
  birthDayLabel: 'ଜନ୍ମ ଦିନ (ଇଚ୍ଛାଧୀନ)',
  selectMonthPlaceholder: 'ଇଚ୍ଛାଧୀନ',
  dayPlaceholder: '୧–୩୧',
  lockRefDate: 'ଲକ୍',
  unlockRefDate: 'ଅନଲକ୍',
  refDateLockedNote: 'ରେଫରେନ୍ସ ତାରିଖ ଲକ୍ ଅଛି — ଆପଣ ବାରମ୍ବାର ଅନ୍ୟ ଜନ୍ମ ବର୍ଷ ଦେଇ ହିସାବ କରିପାରିବେ।',
  calculatedAgeHeading: 'ହିସାବ ହୋଇଥିବା ବୟସ',
  ageEmptyTitle: 'ବୟସ ଜାଣିବାକୁ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ',
  ageEmptyBody: 'ମାସ ଓ ଦିନ ଇଚ୍ଛାଧୀନ ଅଟେ। ସମାନ ତାରିଖରେ ଏକାଧିକ ହିସାବ କରିବାକୁ ରେଫରେନ୍ସ ତାରିଖ ଲକ୍ କରନ୍ତୁ।',
  ageExactBadge: 'ସଠିକ୍ କ୍ୟାଲେଣ୍ଡର୍ ବୟସ',
  ageYearMonthBadge: 'ବର୍ଷ ଓ ମାସ ଅନୁମାନ (±୧ ମାସ)',
  ageYearOnlyBadge: 'ଜନ୍ମ ବର୍ଷ ଅନୁମାନ (±୧ ବର୍ଷ)',
  agePrecisionLabel: 'ସଠିକତା',
  nextBirthdayLabel: 'ପରବର୍ତ୍ତୀ ଜନ୍ମଦିନ',
  turningAgeLabel: 'ପୂରଣ ହେବ',
  happyBirthdayToday: 'ରେଫରେନ୍ସ ତାରିଖରେ ଜନ୍ମଦିନ!',
  bornOnLabel: 'ଜନ୍ମ ବାର',
  totalMonthsLabel: 'ମୋଟ ମାସ',
  birthDateSummaryLabel: 'ଜନ୍ମ ତଥ୍ୟ',
  ageCalcErrors: {
    MISSING_BIRTH_YEAR: 'ଦୟାକରି ଏକ ସଠିକ୍ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ (ଯଥା: 1995)।',
    INVALID_BIRTH_YEAR: 'ଜନ୍ମ ବର୍ଷ 1850 ରୁ ରେଫରେନ୍ସ ବର୍ଷ ମଧ୍ୟରେ ହେବା ଉଚିତ୍।',
    INVALID_MONTH: 'ଦୟାକରି ସଠିକ୍ ମାସ (1 ରୁ 12) ବାଛନ୍ତୁ।',
    DAY_REQUIRES_MONTH: 'ଜନ୍ମ ଦିନ ଦେଲେ ଜନ୍ମ ମାସ ବାଛିବା ଆବଶ୍ୟକ।',
    INVALID_DAY: 'ବାଛିଥିବା ମାସ ଓ ବର୍ଷ ପାଇଁ ଦିନ ସଂଖ୍ୟା ସଠିକ୍ ନୁହେଁ।',
    INVALID_REF_DATE: 'ଦୟାକରି ସଠିକ୍ ରେଫରେନ୍ସ ତାରିଖ ଦିଅନ୍ତୁ।',
    DOB_AFTER_REF: 'ଜନ୍ମ ତାରିଖ ରେଫରେନ୍ସ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ।',
  },

  privacyNote: 'ସମସ୍ତ ହିସାବ ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ହୁଏ। କୌଣସି ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ କୌଣସି ସର୍ଭରକୁ ଯାଏ ନାହିଁ।',
  reportTitle: 'ବିବାହ ବୟସ ବିଶ୍ଳେଷଣ ରିପୋର୍ଟ',
  reportSubtitle: 'ସ୍ୱାମୀ ଓ ସ୍ତ୍ରୀ ବିବାହ ବୟସ କାଲକୁଲେଟର୍',
  reportGeneratedOn: 'ରେଫରେନ୍ସ ତାରିଖ',
  reportModeLabel: 'ହିସାବ ମୋଡ୍',
  reportAccuracyLabel: 'ସଠିକତା',

  milestones: {
    paper: '୧ମ ବାର୍ଷିକୀ',
    wood: '୫ମ ବାର୍ଷିକୀ',
    tin: '୧୦ମ ବାର୍ଷିକୀ',
    crystal: '୧୫ତମ ବାର୍ଷିକୀ',
    china: '୨୦ତମ ବାର୍ଷିକୀ',
    silver: '୨୫ତମ (ରଜତ ଜୟନ୍ତୀ)',
    pearl: '୩୦ତମ ବାର୍ଷିକୀ',
    coral: '୩୫ତମ ବାର୍ଷିକୀ',
    ruby: '୪୦ତମ ବାର୍ଷିକୀ',
    sapphire: '୪୫ତମ ବାର୍ଷିକୀ',
    golden: '୫୦ତମ (ସୁବର୍ଣ୍ଣ ଜୟନ୍ତୀ)',
    emerald: '୫୫ତମ ବାର୍ଷିକୀ',
    diamond: '୬୦ତମ (ହୀରକ ଜୟନ୍ତୀ)',
    platinum: '୭୫ତମ (ପ୍ଲାଟିନମ୍ ଜୟନ୍ତୀ)',
  },

  issues: {
    MISSING_FIELD: 'ଦୟାକରି ସମସ୍ତ ଆବଶ୍ୟକ ବୟସ କିମ୍ବା ତାରିଖ ପୂରଣ କରନ୍ତୁ।',
    INVALID_AGE: 'ଦୟାକରି ସଠିକ୍ ବୟସ ସଂଖ୍ୟା ଦିଅନ୍ତୁ (୦ ରୁ ୧୩୦ ବର୍ଷ)।',
    INVALID_MONTHS: 'ମାସ ସଂଖ୍ୟା ୦ ରୁ ୧୧ ମଧ୍ୟରେ ହେବା ଉଚିତ୍।',
    INVALID_DATE: 'ଦୟାକରି ସଠିକ୍ କ୍ୟାଲେଣ୍ଡର୍ ତାରିଖ ଦିଅନ୍ତୁ।',
    INVALID_BIRTH_YEAR: 'ଦୟାକରି ସଠିକ୍ ଜନ୍ମ ବର୍ଷ ଦିଅନ୍ତୁ (1850 ରୁ ବର୍ତ୍ତମାନ ବର୍ଷ ମଧ୍ୟରେ)।',
    INVALID_CHILD_BIRTH_YEAR: 'ବଡ଼ ପିଲାର ଜନ୍ମ ବର୍ଷ 1850 ରୁ ରେଫରେନ୍ସ ବର୍ଷ ମଧ୍ୟରେ ହେବା ଉଚିତ୍।',
    INVALID_CHILD_AGE: 'ବଡ଼ ପିଲାର ସଠିକ୍ ବୟସ ଦିଅନ୍ତୁ (୦ ରୁ ୧୨୦ ବର୍ଷ)।',
    INVALID_MARRIAGE_GAP: 'ବଡ଼ ପିଲା ପୂର୍ବରୁ ବିବାହ ବର୍ଷ ୦ ରୁ ୩୦ ମଧ୍ୟରେ ହେବା ଉଚିତ୍।',
    FUTURE_MARRIAGE_DATE: 'ବିବାହ ତାରିଖ ଭବିଷ୍ୟତର ହୋଇପାରିବ ନାହିଁ।',
    FUTURE_MARRIAGE_YEAR: 'ହିସାବ କରାଯାଇଥିବା ବିବାହ ବର୍ଷ ଭବିଷ୍ୟତରେ ଆସୁଛି। ଦୟାକରି ଜନ୍ମ ବର୍ଷ ଓ ବିବାହ ବୟସ ଯାଞ୍ଚ କରନ୍ତୁ।',
    DOB_AFTER_REFERENCE: 'ଜନ୍ମ ତାରିଖ ରେଫରେନ୍ସ ତାରିଖଠାରୁ ପରେ ହୋଇପାରିବ ନାହିଁ।',
    MARRIAGE_BEFORE_HUSBAND_DOB: 'ବିବାହ ତାରିଖ ସ୍ୱାମୀଙ୍କ ଜନ୍ମ ତାରିଖଠାରୁ ପୂର୍ବରୁ ହୋଇପାରିବ ନାହିଁ।',
    MARRIAGE_BEFORE_WIFE_DOB: 'ବିବାହ ତାରିଖ ସ୍ତ୍ରୀଙ୍କ ଜନ୍ମ ତାରିଖଠାରୁ ପୂର୍ବରୁ ହୋଇପାରିବ ନାହିଁ।',
    KNOWN_AGE_EXCEEDS_CURRENT: 'ଜଣାଥିବା ବିବାହ ବୟସ ବର୍ତ୍ତମାନ ବୟସଠାରୁ ଅଧିକ ହୋଇପାରିବ ନାହିଁ।',
    NEGATIVE_HUSBAND_MARRIAGE_AGE:
      'ସତର୍କତା: ସ୍ୱାମୀଙ୍କ ବିବାହ ବୟସ ଶୂନ୍ୟଠାରୁ କମ୍ (ଋଣାତ୍ମକ) ଆସୁଛି। ଦୟାକରି ତଥ୍ୟ ପୁଣି ଯାଞ୍ଚ କରନ୍ତୁ।',
    NEGATIVE_WIFE_MARRIAGE_AGE:
      'ସତର୍କତା: ସ୍ତ୍ରୀଙ୍କ ବିବାହ ବୟସ ଶୂନ୍ୟଠାରୁ କମ୍ (ଋଣାତ୍ମକ) ଆସୁଛି। ଦୟାକରି ତଥ୍ୟ ପୁଣି ଯାଞ୍ଚ କରନ୍ତୁ।',
    FUTURE_REFERENCE_NOTE: 'ସୂଚନା: ଆପଣ ଏକ ଭବିଷ୍ୟତ ରେଫରେନ୍ସ ତାରିଖ ବାଛିଛନ୍ତି।',
    HUSBAND_UNDER_18: 'ସୂଚନା: ସ୍ୱାମୀଙ୍କ ବିବାହ ସମୟର ବୟସ ୧୮ ବର୍ଷରୁ କମ୍ ଅଟେ।',
    WIFE_UNDER_18: 'ସୂଚନା: ସ୍ତ୍ରୀଙ୍କ ବିବାହ ସମୟର ବୟସ ୧୮ ବର୍ଷରୁ କମ୍ ଅଟେ।',
    COMPLETED_YEARS_ESTIMATE:
      'କେବଳ ପୂର୍ଣ୍ଣ ବର୍ଷ ଉପରେ ଆଧାରିତ ହିସାବ ଏକ ଅନୁମାନ (±୧ ବର୍ଷ ପାର୍ଥକ୍ୟ ହୋଇପାରେ)।',
    MONTHS_ESTIMATE:
      'ଜନ୍ମ ତାରିଖ ବିନା ବର୍ଷ ଓ ମାସ ଉପରେ ଆଧାରିତ ହିସାବ ଏକ ଅନୁମାନ (±୧ ମାସ ପାର୍ଥକ୍ୟ ହୋଇପାରେ)।',
    BIRTH_YEAR_ESTIMATE:
      'କେବଳ ଜନ୍ମ ବର୍ଷ ଉପରେ ଆଧାରିତ ହିସାବ ଏକ ଅନୁମାନ (±୧ ବର୍ଷ ପାର୍ଥକ୍ୟ ହୋଇପାରେ)।',
    ELDEST_CHILD_ESTIMATE:
      'ବଡ଼ ପିଲାର ବୟସ କିମ୍ବା ଜନ୍ମ ବର୍ଷ ଓ ବିବାହ ପରେ ପିଲା ଜନ୍ମର ବ୍ୟବଧାନ ଆଧାରରେ ଅନୁମାନ କରାଯାଇଛି। ପ୍ରକୃତ ବିବାହ ବୟସ ଭିନ୍ନ ହୋଇପାରେ।',
  },
};

export const translations: Record<Language, TranslationDict> = { en, or };
