import React from 'react';
import { Check, Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language, translations } from '../lib/i18n';

interface PWAInstallButtonProps {
  lang: Language;
  onUnavailable?: (message: string) => void;
  variant?: 'navy' | 'white';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  onUnavailable,
  variant = 'navy',
  className = '',
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const t = translations[lang];

  if (isInstalled) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
          variant === 'white' ? 'text-white' : 'text-[#1B2A4A]'
        } ${className}`}
      >
        <Check
          className={`w-4 h-4 ${variant === 'white' ? 'text-[#F4A3BC]' : 'text-[#9D2853]'}`}
          aria-hidden="true"
        />
        <span>{t.installedLabel}</span>
      </span>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted && onUnavailable) {
        onUnavailable(t.installedLabel);
      }
      return;
    }
    if (onUnavailable) {
      onUnavailable(t.installUnavailableToast);
    }
  };

  const colorClasses =
    variant === 'white'
      ? 'bg-white text-[#1B2A4A] hover:bg-[#FCE7EE] shadow-sm'
      : 'bg-[#1B2A4A] text-white hover:bg-[#253860] shadow-xs';

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2A4A] ${colorClasses} ${className}`}
    >
      <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
      <span>{t.installApp}</span>
    </button>
  );
};
