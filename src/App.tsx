import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Archive,
  ArrowLeftRight,
  Baby,
  Cake,
  Calculator,
  Calendar,
  Clock,
  RotateCcw,
  Trash2,
  WifiOff,
} from 'lucide-react';
import {
  calculateModeA,
  calculateModeB,
  calculateModeC,
  CalculationMode,
  CalculationResult,
  getTodayCalendarDate,
  ModeAInput,
  ModeBInput,
  ModeCInput,
  toISODateString,
  ValidationIssue,
} from './lib/dateMath';
import { formatCalendarDate, formatYMD, Language, translations } from './lib/i18n';
import { buildShareText, exportCalculationPDF } from './lib/pdfExport';
import { downloadStandaloneZip } from './lib/zipExport';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { AgeCalculatorPanel } from './components/AgeCalculatorPanel';
import { BrandRingsIcon, HusbandAvatar, WifeAvatar } from './components/Icons';
import { PrintReport } from './components/PrintReport';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ResultsDashboard } from './components/ResultsDashboard';

interface SavedEntry {
  id: string;
  savedAt: string;
  mode: CalculationMode;
  modeA?: ModeAInput;
  modeB?: ModeBInput;
  modeC?: ModeCInput;
  summary: string;
}

const HISTORY_KEY = 'marriage_age_calc_history_v1';
const LANG_KEY = 'marriage_age_calc_lang_v1';

function getDefaultToday(): string {
  return toISODateString(getTodayCalendarDate());
}

function getInitialModeA(today: string): ModeAInput {
  return {
    husbandYears: '',
    husbandMonths: '',
    wifeYears: '',
    wifeMonths: '',
    knownSpouse: 'husband',
    knownYears: '',
    knownMonths: '',
    referenceDate: today,
  };
}

function getInitialModeB(today: string): ModeBInput {
  return {
    subMode: 'birthYearAndAge',
    husbandDob: '',
    wifeDob: '',
    marriageDate: '',
    husbandBirthYear: '',
    wifeBirthYear: '',
    knownSpouse: 'husband',
    knownYears: '',
    knownMonths: '',
    referenceDate: today,
  };
}

function getInitialModeC(today: string): ModeCInput {
  return {
    subMode: 'marriageDate',
    coupleInputType: 'currentAge',
    husbandYears: '',
    husbandMonths: '',
    wifeYears: '',
    wifeMonths: '',
    husbandBirthYear: '',
    wifeBirthYear: '',
    marriageDate: '',
    childInputType: 'birthYear',
    childBirthYear: '',
    childYears: '',
    childMonths: '',
    yearsBeforeChild: '1',
    referenceDate: today,
  };
}

function loadHistory(): SavedEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'or' ? 'or' : 'en';
    } catch {
      return 'en';
    }
  });

  const today = getDefaultToday();
  const [activeTab, setActiveTab] = useState<'marriage' | 'age'>('marriage');
  const [mode, setMode] = useState<CalculationMode>('marriageDate');
  const [modeA, setModeA] = useState<ModeAInput>(() => getInitialModeA(today));
  const [modeB, setModeB] = useState<ModeBInput>(() => getInitialModeB(today));
  const [modeC, setModeC] = useState<ModeCInput>(() => getInitialModeC(today));
  const [showRefDate, setShowRefDate] = useState(false);

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [formErrors, setFormErrors] = useState<ValidationIssue[]>([]);
  const [history, setHistory] = useState<SavedEntry[]>(loadHistory);
  const [toast, setToast] = useState<string | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const resultsSectionRef = useRef<HTMLDivElement | null>(null);
  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage quota issues
    }
  }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const runCalculation = (
    targetMode: CalculationMode,
    a: ModeAInput,
    b: ModeBInput,
    c: ModeCInput,
    scrollMobile = false
  ) => {
    const output =
      targetMode === 'knownAge'
        ? calculateModeA(a)
        : targetMode === 'marriageDate'
        ? calculateModeB(b)
        : calculateModeC(c);

    setFormErrors(output.errors);
    setResult(output.result);

    if (scrollMobile && output.result && window.innerWidth < 1024) {
      resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const hasRequiredInputs = (
    targetMode: CalculationMode,
    a: ModeAInput,
    b: ModeBInput,
    c: ModeCInput
  ): boolean => {
    if (targetMode === 'knownAge') {
      return Boolean(a.husbandYears.trim() && a.wifeYears.trim() && a.knownYears.trim());
    }
    if (targetMode === 'marriageDate') {
      if (b.subMode === 'birthYearAndAge') {
        return Boolean(
          (b.husbandBirthYear ?? '').trim() &&
            (b.wifeBirthYear ?? '').trim() &&
            (b.knownYears ?? '').trim()
        );
      }
      return Boolean(b.husbandDob && b.wifeDob && b.marriageDate);
    }
    const hasCouple =
      c.coupleInputType === 'birthYear'
        ? Boolean((c.husbandBirthYear ?? '').trim() && (c.wifeBirthYear ?? '').trim())
        : Boolean(c.husbandYears.trim() && c.wifeYears.trim());
    if (c.subMode === 'eldestChild') {
      const hasChild =
        c.childInputType === 'age'
          ? Boolean((c.childYears ?? '').trim())
          : Boolean((c.childBirthYear ?? '').trim());
      return Boolean(hasCouple && hasChild);
    }
    return Boolean(hasCouple && c.marriageDate);
  };

  const handleModeChange = (nextMode: CalculationMode) => {
    setActiveTab('marriage');
    setMode(nextMode);
    if (hasRequiredInputs(nextMode, modeA, modeB, modeC)) {
      runCalculation(nextMode, modeA, modeB, modeC, false);
    } else {
      setFormErrors([]);
      setResult(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(mode, modeA, modeB, modeC, true);
  };

  const handleReset = () => {
    const freshToday = getDefaultToday();
    if (mode === 'knownAge') {
      const next: ModeAInput = {
        husbandYears: '',
        husbandMonths: '',
        wifeYears: '',
        wifeMonths: '',
        knownSpouse: 'husband',
        knownYears: '',
        knownMonths: '',
        referenceDate: freshToday,
      };
      setModeA(next);
    } else if (mode === 'marriageDate') {
      const next: ModeBInput = {
        subMode: modeB.subMode ?? 'exactDates',
        husbandDob: '',
        wifeDob: '',
        marriageDate: '',
        husbandBirthYear: '',
        wifeBirthYear: '',
        knownSpouse: 'husband',
        knownYears: '',
        knownMonths: '',
        referenceDate: freshToday,
      };
      setModeB(next);
    } else {
      const next: ModeCInput = {
        subMode: modeC.subMode ?? 'marriageDate',
        coupleInputType: modeC.coupleInputType ?? 'currentAge',
        husbandYears: '',
        husbandMonths: '',
        wifeYears: '',
        wifeMonths: '',
        husbandBirthYear: '',
        wifeBirthYear: '',
        marriageDate: '',
        childInputType: modeC.childInputType ?? 'birthYear',
        childBirthYear: '',
        childYears: '',
        childMonths: '',
        yearsBeforeChild: '1',
        referenceDate: freshToday,
      };
      setModeC(next);
    }
    setFormErrors([]);
    setResult(null);
    firstInputRef.current?.focus();
  };

  const handleSwap = () => {
    if (mode === 'knownAge') {
      const next: ModeAInput = {
        ...modeA,
        husbandYears: modeA.wifeYears,
        husbandMonths: modeA.wifeMonths,
        wifeYears: modeA.husbandYears,
        wifeMonths: modeA.husbandMonths,
        knownSpouse: modeA.knownSpouse === 'husband' ? 'wife' : 'husband',
      };
      setModeA(next);
      runCalculation('knownAge', next, modeB, modeC, false);
    } else if (mode === 'marriageDate') {
      const next: ModeBInput =
        modeB.subMode === 'birthYearAndAge'
          ? {
              ...modeB,
              husbandBirthYear: modeB.wifeBirthYear,
              wifeBirthYear: modeB.husbandBirthYear,
              knownSpouse: modeB.knownSpouse === 'husband' ? 'wife' : 'husband',
            }
          : {
              ...modeB,
              husbandDob: modeB.wifeDob,
              wifeDob: modeB.husbandDob,
            };
      setModeB(next);
      runCalculation('marriageDate', modeA, next, modeC, false);
    } else {
      const next: ModeCInput =
        modeC.coupleInputType === 'birthYear'
          ? {
              ...modeC,
              husbandBirthYear: modeC.wifeBirthYear,
              wifeBirthYear: modeC.husbandBirthYear,
            }
          : {
              ...modeC,
              husbandYears: modeC.wifeYears,
              husbandMonths: modeC.wifeMonths,
              wifeYears: modeC.husbandYears,
              wifeMonths: modeC.husbandMonths,
            };
      setModeC(next);
      runCalculation('currentAgeAndDate', modeA, modeB, next, false);
    }
  };

  const handleEdit = () => {
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => firstInputRef.current?.focus(), 250);
  };

  const handleShare = async () => {
    if (!result) return;
    const text = buildShareText(result, lang);
    if (navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, text });
        notify(t.sharedToast);
        return;
      } catch {
        // User cancelled or share unsupported in iframe; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      notify(t.copiedToast);
    } catch {
      notify(text.slice(0, 80) + '...');
    }
  };

  const handleDownloadPdf = () => {
    if (!result) return;
    exportCalculationPDF(result, lang);
    notify(t.pdfSavedToast);
  };

  const handleSaveHistory = () => {
    if (!result) return;
    const showDays = result.marriageDate !== null;
    const summary = `${t.husband}: ${result.husband.isMarriageAgeNegative ? '−' : ''}${formatYMD(
      result.husband.marriageAge,
      lang,
      showDays
    )} · ${t.wife}: ${result.wife.isMarriageAgeNegative ? '−' : ''}${formatYMD(
      result.wife.marriageAge,
      lang,
      showDays
    )}`;
    const entry: SavedEntry = {
      id: `${Date.now()}`,
      savedAt: formatCalendarDate(result.referenceDate, lang),
      mode: result.mode,
      modeA: result.mode === 'knownAge' ? { ...modeA } : undefined,
      modeB: result.mode === 'marriageDate' ? { ...modeB } : undefined,
      modeC: result.mode === 'currentAgeAndDate' ? { ...modeC } : undefined,
      summary,
    };
    const next = [entry, ...history].slice(0, 8);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    notify(t.savedToast);
  };

  const handleLoadHistory = (entry: SavedEntry) => {
    setMode(entry.mode);
    const nextA = entry.modeA ?? modeA;
    const nextB = entry.modeB ?? modeB;
    const nextC = entry.modeC ?? modeC;
    if (entry.modeA) setModeA(entry.modeA);
    if (entry.modeB) setModeB(entry.modeB);
    if (entry.modeC) setModeC(entry.modeC);
    runCalculation(entry.mode, nextA, nextB, nextC, true);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const currentRefDate =
    mode === 'knownAge'
      ? modeA.referenceDate
      : mode === 'marriageDate'
      ? modeB.referenceDate
      : modeC.referenceDate;

  const setCurrentRefDate = (val: string) => {
    if (mode === 'knownAge') setModeA((p) => ({ ...p, referenceDate: val }));
    else if (mode === 'marriageDate') setModeB((p) => ({ ...p, referenceDate: val }));
    else setModeC((p) => ({ ...p, referenceDate: val }));
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    try {
      await downloadStandaloneZip();
      notify(t.zipDownloadingToast);
    } finally {
      setDownloadingZip(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F6F8FC] via-white to-[#FDF6F9] text-[#1B2A4A]">
      {/* Top Bar — Sleek & Mobile-Scaled */}
      <header className="sticky top-0 z-30 border-b border-[#E5E8F0]/90 bg-white/90 backdrop-blur-md no-print">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
          <a
            href="#top"
            className="flex items-center gap-2 sm:gap-2.5 text-sm sm:text-lg font-bold tracking-tight text-[#1B2A4A] whitespace-nowrap min-w-0 shrink"
          >
            <BrandRingsIcon className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
            <span className="truncate">{t.appTitle}</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#51607A]">
            <a
              href="#calculator"
              className="hover:text-[#1B2A4A] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCalculator}
            </a>
            <a
              href="#results"
              className="hover:text-[#1B2A4A] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navResults}
            </a>
          </nav>

          <div className="shrink-0">
            <PWAInstallButton lang={lang} onUnavailable={notify} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-6xl px-3.5 sm:px-6 py-5 sm:py-10 no-print">
        {/* Hero Header Strip with Language Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 pb-5 sm:pb-7 border-b border-[#E9ECF4]">
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#1B2A4A] text-balance leading-tight">
              {t.appTitle}
            </h1>
            <p className="mt-1 text-sm sm:text-lg font-medium italic text-[#9D2853]">
              {t.appSubtitle}
            </p>
            <p className="mt-1.5 text-xs text-[#6E7B94]">{t.offlineMeta}</p>
          </div>

          <div
            className="inline-flex items-center self-start sm:self-end rounded-xl bg-white border border-[#E5E8F0] p-1 shadow-xs shrink-0"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#1B2A4A] text-white'
                  : 'text-[#51607A] hover:text-[#1B2A4A]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('or')}
              className={`min-h-[38px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'or'
                  ? 'bg-[#1B2A4A] text-white'
                  : 'text-[#51607A] hover:text-[#1B2A4A]'
              }`}
            >
              ଓଡ଼ିଆ
            </button>
          </div>
        </div>

        {/* Workspace Grid: Inputs Left / Results Right */}
        <div
          id="calculator"
          className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start"
        >
          {(() => {
            const tabBar = (
              <div
                className="grid grid-cols-4 gap-1 rounded-xl bg-[#F3F5FA] border border-[#E7EBF3] p-1"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'marriage' && mode === 'marriageDate'}
                  onClick={() => handleModeChange('marriageDate')}
                  className={`min-h-[46px] px-1 sm:px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold leading-tight transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === 'marriage' && mode === 'marriageDate'
                      ? 'bg-white text-[#1B2A4A] shadow-xs'
                      : 'text-[#51607A] hover:text-[#1B2A4A]'
                  }`}
                >
                  <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden truncate max-w-full">{t.modeBMobile}</span>
                  <span className="hidden sm:inline truncate max-w-full">{t.modeBShort}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'marriage' && mode === 'knownAge'}
                  onClick={() => handleModeChange('knownAge')}
                  className={`min-h-[46px] px-1 sm:px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold leading-tight transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === 'marriage' && mode === 'knownAge'
                      ? 'bg-white text-[#1B2A4A] shadow-xs'
                      : 'text-[#51607A] hover:text-[#1B2A4A]'
                  }`}
                >
                  <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden truncate max-w-full">{t.modeAMobile}</span>
                  <span className="hidden sm:inline truncate max-w-full">{t.modeAShort}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'marriage' && mode === 'currentAgeAndDate'}
                  onClick={() => handleModeChange('currentAgeAndDate')}
                  className={`min-h-[46px] px-1 sm:px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold leading-tight transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === 'marriage' && mode === 'currentAgeAndDate'
                      ? 'bg-white text-[#1B2A4A] shadow-xs'
                      : 'text-[#51607A] hover:text-[#1B2A4A]'
                  }`}
                >
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden truncate max-w-full">{t.modeCMobile}</span>
                  <span className="hidden sm:inline truncate max-w-full">{t.modeCShort}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'age'}
                  onClick={() => setActiveTab('age')}
                  className={`min-h-[46px] px-1 sm:px-2 py-2 rounded-lg text-[11px] sm:text-xs font-semibold leading-tight transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    activeTab === 'age'
                      ? 'bg-white text-[#9D2853] shadow-xs'
                      : 'text-[#51607A] hover:text-[#9D2853]'
                  }`}
                >
                  <Cake className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="sm:hidden truncate max-w-full">{t.ageTabMobile}</span>
                  <span className="hidden sm:inline truncate max-w-full">{t.ageTabShort}</span>
                </button>
              </div>
            );

            if (activeTab === 'age') {
              return <AgeCalculatorPanel lang={lang} onNotify={notify} tabBar={tabBar} />;
            }

            return (
              <>
          {/* Input Column */}
          <section className="lg:col-span-5 rounded-2xl sm:rounded-3xl border border-[#E5E8F0] bg-white p-4 sm:p-6 shadow-[0_8px_28px_-14px_rgba(27,42,74,0.12)]">
            {tabBar}

            <p className="mt-3 text-xs sm:text-sm text-[#51607A] leading-relaxed">
              {mode === 'knownAge'
                ? t.modeADesc
                : mode === 'marriageDate'
                ? t.modeBDesc
                : t.modeCDesc}
            </p>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
              {mode === 'knownAge' && (
                <>
                  {/* Husband Current Age */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-[#1B2A4A] mb-2">
                      <HusbandAvatar className="w-6 h-6 shrink-0" />
                      <span>{t.husbandCurrentAge}</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <input
                          ref={firstInputRef}
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="130"
                          placeholder={t.years}
                          aria-label={`${t.husbandCurrentAge} ${t.years}`}
                          value={modeA.husbandYears}
                          onChange={(e) => setModeA((p) => ({ ...p, husbandYears: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                        <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                      </div>
                      <div>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="11"
                          placeholder={t.optionalPlaceholder}
                          aria-label={`${t.husbandCurrentAge} ${t.months}`}
                          value={modeA.husbandMonths}
                          onChange={(e) => setModeA((p) => ({ ...p, husbandMonths: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                        <span className="mt-1 block text-xs text-[#6E7B94]">{t.months} (0–11)</span>
                      </div>
                    </div>
                  </div>

                  {/* Wife Current Age */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-[#9D2853] mb-2">
                      <WifeAvatar className="w-6 h-6 shrink-0" />
                      <span>{t.wifeCurrentAge}</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="130"
                          placeholder={t.years}
                          aria-label={`${t.wifeCurrentAge} ${t.years}`}
                          value={modeA.wifeYears}
                          onChange={(e) => setModeA((p) => ({ ...p, wifeYears: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                        />
                        <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                      </div>
                      <div>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="11"
                          placeholder={t.optionalPlaceholder}
                          aria-label={`${t.wifeCurrentAge} ${t.months}`}
                          value={modeA.wifeMonths}
                          onChange={(e) => setModeA((p) => ({ ...p, wifeMonths: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                        />
                        <span className="mt-1 block text-xs text-[#6E7B94]">{t.months} (0–11)</span>
                      </div>
                    </div>
                  </div>

                  {/* Whose Marriage Age is Known */}
                  <div>
                    <span className="block text-sm font-semibold text-[#1B2A4A] mb-2">
                      {t.whoseMarriageAgeKnown}
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setModeA((p) => ({ ...p, knownSpouse: 'husband' }))}
                        className={`min-h-[46px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          modeA.knownSpouse === 'husband'
                            ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                            : 'bg-white text-[#1B2A4A] border-[#CFD6E4] hover:bg-[#F6F8FB]'
                        }`}
                      >
                        {t.husband}
                      </button>
                      <button
                        type="button"
                        onClick={() => setModeA((p) => ({ ...p, knownSpouse: 'wife' }))}
                        className={`min-h-[46px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                          modeA.knownSpouse === 'wife'
                            ? 'bg-[#9D2853] text-white border-[#9D2853]'
                            : 'bg-white text-[#9D2853] border-[#ECC3D2] hover:bg-[#FDF4F7]'
                        }`}
                      >
                        {t.wife}
                      </button>
                    </div>
                  </div>

                  {/* Known Marriage Age */}
                  <div>
                    <label className="block text-sm font-semibold text-[#1B2A4A] mb-2">
                      {t.knownMarriageAge}{' '}
                      <span className="font-normal text-[#6E7B94]">
                        ({modeA.knownSpouse === 'husband' ? t.husband : t.wife})
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="130"
                          placeholder={t.years}
                          aria-label={`${t.knownMarriageAge} ${t.years}`}
                          value={modeA.knownYears}
                          onChange={(e) => setModeA((p) => ({ ...p, knownYears: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                        <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                      </div>
                      <div>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="11"
                          placeholder={t.optionalPlaceholder}
                          aria-label={`${t.knownMarriageAge} ${t.months}`}
                          value={modeA.knownMonths}
                          onChange={(e) => setModeA((p) => ({ ...p, knownMonths: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                        <span className="mt-1 block text-xs text-[#6E7B94]">{t.months} (0–11)</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {mode === 'marriageDate' && (
                <>
                  {/* Direct Entry Sub-mode Toggle */}
                  <div
                    className="grid grid-cols-2 gap-1 rounded-xl bg-[#F6F8FB] border border-[#EEF1F7] p-1"
                    role="group"
                    aria-label={t.modeB}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const next: ModeBInput = { ...modeB, subMode: 'birthYearAndAge' };
                        setModeB(next);
                        if (hasRequiredInputs('marriageDate', modeA, next, modeC)) {
                          runCalculation('marriageDate', modeA, next, modeC, false);
                        } else {
                          setFormErrors([]);
                          setResult(null);
                        }
                      }}
                      className={`min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        modeB.subMode === 'birthYearAndAge'
                          ? 'bg-[#1B2A4A] text-white'
                          : 'text-[#51607A] hover:text-[#1B2A4A]'
                      }`}
                    >
                      {t.modeBBirthYearSub}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next: ModeBInput = { ...modeB, subMode: 'exactDates' };
                        setModeB(next);
                        if (hasRequiredInputs('marriageDate', modeA, next, modeC)) {
                          runCalculation('marriageDate', modeA, next, modeC, false);
                        } else {
                          setFormErrors([]);
                          setResult(null);
                        }
                      }}
                      className={`min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        modeB.subMode !== 'birthYearAndAge'
                          ? 'bg-[#1B2A4A] text-white'
                          : 'text-[#51607A] hover:text-[#1B2A4A]'
                      }`}
                    >
                      {t.modeBExactSub}
                    </button>
                  </div>

                  {modeB.subMode === 'birthYearAndAge' ? (
                    <>
                      {/* Direct Birth Year Inputs */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="husband-birth-year"
                            className="flex items-center gap-1.5 text-sm font-semibold text-[#1B2A4A] mb-2"
                          >
                            <HusbandAvatar className="w-5 h-5 shrink-0" />
                            <span className="truncate">{t.husbandBirthYear}</span>
                          </label>
                          <input
                            ref={firstInputRef}
                            id="husband-birth-year"
                            type="number"
                            inputMode="numeric"
                            min="1850"
                            max={new Date().getFullYear()}
                            placeholder={t.birthYearPlaceholder}
                            value={modeB.husbandBirthYear ?? ''}
                            onChange={(e) =>
                              setModeB((p) => ({ ...p, husbandBirthYear: e.target.value }))
                            }
                            className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="wife-birth-year"
                            className="flex items-center gap-1.5 text-sm font-semibold text-[#9D2853] mb-2"
                          >
                            <WifeAvatar className="w-5 h-5 shrink-0" />
                            <span className="truncate">{t.wifeBirthYear}</span>
                          </label>
                          <input
                            id="wife-birth-year"
                            type="number"
                            inputMode="numeric"
                            min="1850"
                            max={new Date().getFullYear()}
                            placeholder={t.birthYearPlaceholder}
                            value={modeB.wifeBirthYear ?? ''}
                            onChange={(e) =>
                              setModeB((p) => ({ ...p, wifeBirthYear: e.target.value }))
                            }
                            className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                          />
                        </div>
                      </div>

                      {/* Whose Marriage Age is Known */}
                      <div>
                        <span className="block text-sm font-semibold text-[#1B2A4A] mb-2">
                          {t.whoseMarriageAgeKnown}
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setModeB((p) => ({ ...p, knownSpouse: 'husband' }))}
                            className={`min-h-[46px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                              (modeB.knownSpouse ?? 'husband') === 'husband'
                                ? 'bg-[#1B2A4A] text-white border-[#1B2A4A]'
                                : 'bg-white text-[#1B2A4A] border-[#CFD6E4] hover:bg-[#F6F8FB]'
                            }`}
                          >
                            {t.husband}
                          </button>
                          <button
                            type="button"
                            onClick={() => setModeB((p) => ({ ...p, knownSpouse: 'wife' }))}
                            className={`min-h-[46px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                              modeB.knownSpouse === 'wife'
                                ? 'bg-[#9D2853] text-white border-[#9D2853]'
                                : 'bg-white text-[#9D2853] border-[#ECC3D2] hover:bg-[#FDF4F7]'
                            }`}
                          >
                            {t.wife}
                          </button>
                        </div>
                      </div>

                      {/* Direct Marriage Age Entry */}
                      <div>
                        <label className="block text-sm font-semibold text-[#1B2A4A] mb-2">
                          {t.knownMarriageAge}{' '}
                          <span className="font-normal text-[#6E7B94]">
                            ({(modeB.knownSpouse ?? 'husband') === 'husband' ? t.husband : t.wife})
                          </span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <input
                              type="number"
                              inputMode="numeric"
                              min="0"
                              max="130"
                              placeholder={t.years}
                              aria-label={`${t.knownMarriageAge} ${t.years}`}
                              value={modeB.knownYears ?? ''}
                              onChange={(e) =>
                                setModeB((p) => ({ ...p, knownYears: e.target.value }))
                              }
                              className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                            />
                            <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                          </div>
                          <div>
                            <input
                              type="number"
                              inputMode="numeric"
                              min="0"
                              max="11"
                              placeholder={t.optionalPlaceholder}
                              aria-label={`${t.knownMarriageAge} ${t.months}`}
                              value={modeB.knownMonths ?? ''}
                              onChange={(e) =>
                                setModeB((p) => ({ ...p, knownMonths: e.target.value }))
                              }
                              className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                            />
                            <span className="mt-1 block text-xs text-[#6E7B94]">
                              {t.months} (0–11)
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label
                          htmlFor="husband-dob"
                          className="flex items-center gap-2 text-sm font-semibold text-[#1B2A4A] mb-2"
                        >
                          <HusbandAvatar className="w-6 h-6 shrink-0" />
                          <span>{t.husbandDob}</span>
                        </label>
                        <input
                          ref={firstInputRef}
                          id="husband-dob"
                          type="date"
                          value={modeB.husbandDob}
                          max={today}
                          onChange={(e) => setModeB((p) => ({ ...p, husbandDob: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="wife-dob"
                          className="flex items-center gap-2 text-sm font-semibold text-[#9D2853] mb-2"
                        >
                          <WifeAvatar className="w-6 h-6 shrink-0" />
                          <span>{t.wifeDob}</span>
                        </label>
                        <input
                          id="wife-dob"
                          type="date"
                          value={modeB.wifeDob}
                          max={today}
                          onChange={(e) => setModeB((p) => ({ ...p, wifeDob: e.target.value }))}
                          className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="marriage-date-b"
                          className="block text-sm font-semibold text-[#1B2A4A] mb-2"
                        >
                          {t.marriageDate}
                        </label>
                        <input
                          id="marriage-date-b"
                          type="date"
                          value={modeB.marriageDate}
                          max={today}
                          onChange={(e) =>
                            setModeB((p) => ({ ...p, marriageDate: e.target.value }))
                          }
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {mode === 'currentAgeAndDate' && (
                <>
                  {/* Couple Input Toggle: Current Age vs Birth Year */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#51607A]">
                      {t.coupleDetailsLabel}
                    </span>
                    <div
                      className="inline-flex rounded-lg bg-[#F3F5FA] border border-[#E7EBF3] p-0.5"
                      role="group"
                      aria-label={t.coupleDetailsLabel}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const next: ModeCInput = { ...modeC, coupleInputType: 'currentAge' };
                          setModeC(next);
                          if (hasRequiredInputs('currentAgeAndDate', modeA, modeB, next)) {
                            runCalculation('currentAgeAndDate', modeA, modeB, next, false);
                          } else {
                            setFormErrors([]);
                            setResult(null);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          (modeC.coupleInputType ?? 'currentAge') === 'currentAge'
                            ? 'bg-[#1B2A4A] text-white'
                            : 'text-[#51607A] hover:text-[#1B2A4A]'
                        }`}
                      >
                        {t.coupleByAge}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next: ModeCInput = { ...modeC, coupleInputType: 'birthYear' };
                          setModeC(next);
                          if (hasRequiredInputs('currentAgeAndDate', modeA, modeB, next)) {
                            runCalculation('currentAgeAndDate', modeA, modeB, next, false);
                          } else {
                            setFormErrors([]);
                            setResult(null);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          modeC.coupleInputType === 'birthYear'
                            ? 'bg-[#1B2A4A] text-white'
                            : 'text-[#51607A] hover:text-[#1B2A4A]'
                        }`}
                      >
                        {t.coupleByBirthYear}
                      </button>
                    </div>
                  </div>

                  {modeC.coupleInputType === 'birthYear' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="modec-husband-birth-year"
                          className="flex items-center gap-1.5 text-sm font-semibold text-[#1B2A4A] mb-2"
                        >
                          <HusbandAvatar className="w-5 h-5 shrink-0" />
                          <span className="truncate">{t.husbandBirthYear}</span>
                        </label>
                        <input
                          ref={firstInputRef}
                          id="modec-husband-birth-year"
                          type="number"
                          inputMode="numeric"
                          min="1850"
                          max={new Date().getFullYear()}
                          placeholder={t.birthYearPlaceholder}
                          value={modeC.husbandBirthYear ?? ''}
                          onChange={(e) =>
                            setModeC((p) => ({ ...p, husbandBirthYear: e.target.value }))
                          }
                          className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="modec-wife-birth-year"
                          className="flex items-center gap-1.5 text-sm font-semibold text-[#9D2853] mb-2"
                        >
                          <WifeAvatar className="w-5 h-5 shrink-0" />
                          <span className="truncate">{t.wifeBirthYear}</span>
                        </label>
                        <input
                          id="modec-wife-birth-year"
                          type="number"
                          inputMode="numeric"
                          min="1850"
                          max={new Date().getFullYear()}
                          placeholder={t.birthYearPlaceholder}
                          value={modeC.wifeBirthYear ?? ''}
                          onChange={(e) =>
                            setModeC((p) => ({ ...p, wifeBirthYear: e.target.value }))
                          }
                          className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-[#1B2A4A] mb-2">
                          <HusbandAvatar className="w-6 h-6 shrink-0" />
                          <span>{t.husbandCurrentAge}</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <input
                              ref={firstInputRef}
                              type="number"
                              inputMode="numeric"
                              min="0"
                              max="130"
                              placeholder={t.years}
                              aria-label={`${t.husbandCurrentAge} ${t.years}`}
                              value={modeC.husbandYears}
                              onChange={(e) => setModeC((p) => ({ ...p, husbandYears: e.target.value }))}
                              className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                            />
                            <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                          </div>
                          <div>
                            <input
                              type="number"
                              inputMode="numeric"
                              min="0"
                              max="11"
                              placeholder={t.optionalPlaceholder}
                              aria-label={`${t.husbandCurrentAge} ${t.months}`}
                              value={modeC.husbandMonths}
                              onChange={(e) => setModeC((p) => ({ ...p, husbandMonths: e.target.value }))}
                              className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                            />
                            <span className="mt-1 block text-xs text-[#6E7B94]">{t.months} (0–11)</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="flex items-center gap-2 text-sm font-semibold text-[#9D2853] mb-2">
                          <WifeAvatar className="w-6 h-6 shrink-0" />
                          <span>{t.wifeCurrentAge}</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <input
                              type="number"
                              inputMode="numeric"
                              min="0"
                              max="130"
                              placeholder={t.years}
                              aria-label={`${t.wifeCurrentAge} ${t.years}`}
                              value={modeC.wifeYears}
                              onChange={(e) => setModeC((p) => ({ ...p, wifeYears: e.target.value }))}
                              className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                            />
                            <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                          </div>
                          <div>
                            <input
                              type="number"
                              inputMode="numeric"
                              min="0"
                              max="11"
                              placeholder={t.optionalPlaceholder}
                              aria-label={`${t.wifeCurrentAge} ${t.months}`}
                              value={modeC.wifeMonths}
                              onChange={(e) => setModeC((p) => ({ ...p, wifeMonths: e.target.value }))}
                              className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-[#FDF9FB] px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                            />
                            <span className="mt-1 block text-xs text-[#6E7B94]">{t.months} (0–11)</span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Mode C Sub-mode Toggle: Marriage Date vs Eldest Child */}
                  <div
                    className="grid grid-cols-2 gap-1 rounded-xl bg-[#F6F8FB] border border-[#EEF1F7] p-1"
                    role="group"
                    aria-label={t.modeC}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const next: ModeCInput = { ...modeC, subMode: 'marriageDate' };
                        setModeC(next);
                        if (hasRequiredInputs('currentAgeAndDate', modeA, modeB, next)) {
                          runCalculation('currentAgeAndDate', modeA, modeB, next, false);
                        } else {
                          setFormErrors([]);
                          setResult(null);
                        }
                      }}
                      className={`min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        (modeC.subMode ?? 'marriageDate') === 'marriageDate'
                          ? 'bg-[#1B2A4A] text-white'
                          : 'text-[#51607A] hover:text-[#1B2A4A]'
                      }`}
                    >
                      {t.modeCDateSub}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next: ModeCInput = { ...modeC, subMode: 'eldestChild' };
                        setModeC(next);
                        if (hasRequiredInputs('currentAgeAndDate', modeA, modeB, next)) {
                          runCalculation('currentAgeAndDate', modeA, modeB, next, false);
                        } else {
                          setFormErrors([]);
                          setResult(null);
                        }
                      }}
                      className={`min-h-[40px] px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        modeC.subMode === 'eldestChild'
                          ? 'bg-[#9D2853] text-white'
                          : 'text-[#51607A] hover:text-[#9D2853]'
                      }`}
                    >
                      {t.modeCEldestChildSub}
                    </button>
                  </div>

                  {modeC.subMode === 'eldestChild' ? (
                    <div className="rounded-2xl border border-[#F2C3D4] bg-[#FDF4F7] p-3.5 sm:p-4 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-[#9D2853]">
                          <Baby className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t.eldestChildHeading}</span>
                        </span>

                        <div className="inline-flex rounded-lg border border-[#ECC3D2] bg-white p-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              const next: ModeCInput = { ...modeC, childInputType: 'birthYear' };
                              setModeC(next);
                              if (hasRequiredInputs('currentAgeAndDate', modeA, modeB, next)) {
                                runCalculation('currentAgeAndDate', modeA, modeB, next, false);
                              } else {
                                setFormErrors([]);
                                setResult(null);
                              }
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              (modeC.childInputType ?? 'birthYear') === 'birthYear'
                                ? 'bg-[#9D2853] text-white'
                                : 'text-[#51607A] hover:text-[#9D2853]'
                            }`}
                          >
                            {t.childByBirthYear}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next: ModeCInput = { ...modeC, childInputType: 'age' };
                              setModeC(next);
                              if (hasRequiredInputs('currentAgeAndDate', modeA, modeB, next)) {
                                runCalculation('currentAgeAndDate', modeA, modeB, next, false);
                              } else {
                                setFormErrors([]);
                                setResult(null);
                              }
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                              modeC.childInputType === 'age'
                                ? 'bg-[#9D2853] text-white'
                                : 'text-[#51607A] hover:text-[#9D2853]'
                            }`}
                          >
                            {t.childByAge}
                          </button>
                        </div>
                      </div>

                      {(modeC.childInputType ?? 'birthYear') === 'birthYear' ? (
                        <div>
                          <label
                            htmlFor="eldest-child-birth-year"
                            className="block text-xs sm:text-sm font-semibold text-[#1B2A4A] mb-1.5"
                          >
                            {t.eldestChildBirthYear}
                          </label>
                          <input
                            id="eldest-child-birth-year"
                            type="number"
                            inputMode="numeric"
                            min="1850"
                            max={new Date().getFullYear()}
                            placeholder={t.childBirthYearPlaceholder}
                            value={modeC.childBirthYear ?? ''}
                            onChange={(e) =>
                              setModeC((p) => ({ ...p, childBirthYear: e.target.value }))
                            }
                            className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-[#1B2A4A] mb-1.5">
                            {t.eldestChildAge}
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                max="120"
                                placeholder={t.years}
                                aria-label={`${t.eldestChildAge} ${t.years}`}
                                value={modeC.childYears ?? ''}
                                onChange={(e) =>
                                  setModeC((p) => ({ ...p, childYears: e.target.value }))
                                }
                                className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                              />
                              <span className="mt-1 block text-xs text-[#6E7B94]">{t.years}</span>
                            </div>
                            <div>
                              <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                max="11"
                                placeholder={t.optionalPlaceholder}
                                aria-label={`${t.eldestChildAge} ${t.months}`}
                                value={modeC.childMonths ?? ''}
                                onChange={(e) =>
                                  setModeC((p) => ({ ...p, childMonths: e.target.value }))
                                }
                                className="w-full min-h-[48px] rounded-xl border border-[#ECC3D2] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#9D2853] focus:outline-2 focus:outline-offset-0 focus:outline-[#9D2853]/20"
                              />
                              <span className="mt-1 block text-xs text-[#6E7B94]">
                                {t.months} (0–11)
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="years-before-child"
                          className="block text-xs sm:text-sm font-semibold text-[#1B2A4A] mb-1.5"
                        >
                          {t.yearsBeforeChildLabel}
                        </label>
                        <input
                          id="years-before-child"
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="30"
                          placeholder="1"
                          value={modeC.yearsBeforeChild ?? '1'}
                          onChange={(e) =>
                            setModeC((p) => ({ ...p, yearsBeforeChild: e.target.value }))
                          }
                          className="w-full min-h-[46px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                        />
                        <p className="mt-1 text-xs text-[#6E7B94]">{t.yearsBeforeChildHint}</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="marriage-date-c"
                        className="block text-sm font-semibold text-[#1B2A4A] mb-2"
                      >
                        {t.marriageDate}
                      </label>
                      <input
                        id="marriage-date-c"
                        type="date"
                        value={modeC.marriageDate}
                        max={today}
                        onChange={(e) => setModeC((p) => ({ ...p, marriageDate: e.target.value }))}
                        className="w-full min-h-[48px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-base font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                      />
                    </div>
                  )}
                </>
              )}

              {/* Optional Reference Date */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowRefDate((v) => !v)}
                  className="text-xs font-semibold text-[#51607A] underline underline-offset-4 hover:text-[#1B2A4A] cursor-pointer"
                >
                  {showRefDate ? t.hideRefDate : t.changeRefDate}
                </button>
                {showRefDate && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="reference-date"
                        className="text-xs font-semibold text-[#1B2A4A]"
                      >
                        {t.referenceDate}
                      </label>
                      <button
                        type="button"
                        onClick={() => setCurrentRefDate(getDefaultToday())}
                        className="text-xs font-semibold text-[#9D2853] hover:underline cursor-pointer"
                      >
                        {t.resetToday}
                      </button>
                    </div>
                    <input
                      id="reference-date"
                      type="date"
                      value={currentRefDate}
                      onChange={(e) => setCurrentRefDate(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border border-[#CFD6E4] bg-white px-3.5 text-sm font-medium text-[#1B2A4A] tabular-nums focus:border-[#1B2A4A] focus:outline-2 focus:outline-offset-0 focus:outline-[#1B2A4A]/20"
                    />
                    <p className="mt-1 text-xs text-[#6E7B94]">{t.referenceDateNote}</p>
                  </div>
                )}
              </div>

              {/* Validation Error Banner */}
              {formErrors.length > 0 && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900 space-y-1"
                >
                  {formErrors.map((err, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{t.issues[err.code]}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Primary Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="submit"
                  className="flex-1 min-w-[140px] min-h-[48px] px-5 rounded-xl bg-[#1B2A4A] text-white text-base font-semibold hover:bg-[#253860] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {t.calculate}
                </button>
                <button
                  type="button"
                  onClick={handleSwap}
                  title={t.swap}
                  className="min-h-[48px] px-4 rounded-xl border border-[#CFD6E4] bg-[#F6F8FB] text-[#1B2A4A] text-sm font-semibold hover:bg-[#EEF1F7] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.swap}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  title={t.reset}
                  className="min-h-[48px] px-4 rounded-xl border border-[#CFD6E4] bg-white text-[#51607A] text-sm font-semibold hover:bg-[#F6F8FB] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.reset}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Results Column */}
          <div ref={resultsSectionRef} className="lg:col-span-7 space-y-6">
            <ResultsDashboard
              result={result}
              lang={lang}
              onEdit={handleEdit}
              onSwap={handleSwap}
              onPrint={() => window.print()}
              onDownloadPdf={handleDownloadPdf}
              onShare={handleShare}
              onSaveHistory={handleSaveHistory}
            />

            {/* Local Offline History */}
            <section className="rounded-2xl sm:rounded-3xl border border-[#E5E8F0] bg-white p-4 sm:p-5 shadow-[0_8px_28px_-16px_rgba(27,42,74,0.10)]">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-[#1B2A4A]">{t.savedHistory}</h3>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E7B94] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.clearHistory}</span>
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="mt-2 text-xs text-[#6E7B94]">{t.emptyHistory}</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#EEF1F7]">
                  {history.map((entry) => (
                    <li
                      key={entry.id}
                      className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="text-sm min-w-0">
                        <p className="font-semibold text-[#1B2A4A] tabular-nums">{entry.summary}</p>
                        <p className="text-xs text-[#6E7B94]">
                          {entry.mode === 'knownAge'
                            ? t.modeA
                            : entry.mode === 'marriageDate'
                            ? t.modeB
                            : t.modeC}{' '}
                          · {entry.savedAt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLoadHistory(entry)}
                        className="min-h-[38px] px-3.5 rounded-lg border border-[#E5E8F0] text-xs font-semibold text-[#1B2A4A] hover:bg-[#F6F8FB] cursor-pointer shrink-0"
                      >
                        {t.loadEntry}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
              </>
            );
          })()}
        </div>

        {/* Compact Direct Install Strip (No verbose guidelines) */}
        <section className="mt-8 sm:mt-10 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#1B2A4A] via-[#22355C] to-[#2E3F6B] p-5 sm:p-6 text-white shadow-[0_12px_32px_-16px_rgba(27,42,74,0.35)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              {t.installBannerTitle}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#D9E2F2] leading-relaxed">
              {t.installBannerSub}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <PWAInstallButton
              lang={lang}
              variant="white"
              onUnavailable={notify}
              className="flex-1 sm:flex-initial min-h-[44px]"
            />
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Archive className="w-4 h-4 shrink-0 text-[#F4A3BC]" aria-hidden="true" />
              <span>{t.downloadZipBtn}</span>
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-[#E5E8F0] bg-white/80 no-print">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#51607A]">
          <p className="font-semibold text-[#1B2A4A]">
            {t.appTitle} — {t.appSubtitle}
          </p>
          <p>{t.privacyNote}</p>
        </div>
      </footer>

      {/* Print-Only A4 Report */}
      {activeTab === 'marriage' && <PrintReport result={result} lang={lang} />}

      {/* Offline Connectivity Banner */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#1B2A4A] px-4 py-2.5 text-xs font-semibold text-white shadow-lg no-print"
        >
          <WifiOff className="w-4 h-4 text-[#F4A3BC] shrink-0" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {/* Action Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 rounded-xl bg-[#1B2A4A] px-4 py-2.5 text-sm font-medium text-white shadow-lg no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
