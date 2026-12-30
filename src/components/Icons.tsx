import React from 'react';

export const BrandRingsIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect width="64" height="64" rx="14" fill="#1B2A4A" />
    <circle cx="25.5" cy="34" r="11.5" stroke="#FFFFFF" strokeWidth="3.5" />
    <circle cx="38.5" cy="34" r="11.5" stroke="#F4A3BC" strokeWidth="3.5" />
    <path
      d="M 33.7 25.5 A 11.5 11.5 0 0 1 36.2 29.2"
      stroke="#FFFFFF"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M32 18.2c-1.5-2.3-4.7-1.6-4.7 1.3 0 2.5 3.1 4.4 4.7 5.8 1.6-1.4 4.7-3.3 4.7-5.8 0-2.9-3.2-3.6-4.7-1.3z"
      fill="#F4A3BC"
    />
  </svg>
);

export const HusbandAvatar: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="24" fill="#FFFFFF" fillOpacity="0.14" />
    <circle cx="24" cy="17.5" r="7.5" fill="#FFFFFF" />
    <path
      d="M11 39.5C11 32.8 16.8 28 24 28C31.2 28 37 32.8 37 39.5V41H11V39.5Z"
      fill="#FFFFFF"
    />
    <path d="M24 28L21.5 32.5L24 37L26.5 32.5L24 28Z" fill="#F4A3BC" />
  </svg>
);

export const WifeAvatar: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="24" fill="#9D2853" fillOpacity="0.1" />
    <path
      d="M15.5 18C15.5 12.8 19.3 9 24 9C28.7 9 32.5 12.8 32.5 18V22.5H15.5V18Z"
      fill="#9D2853"
    />
    <circle cx="24" cy="18.2" r="6.2" fill="#FFF7F9" />
    <circle cx="24" cy="14.5" r="0.9" fill="#D4537E" />
    <path
      d="M11 39.5C11 32.6 16.8 28 24 28C31.2 28 37 32.6 37 39.5V41H11V39.5Z"
      fill="#9D2853"
    />
    <path d="M19.5 29.3Q24 33.4 28.5 29.3" stroke="#FCE7EE" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
