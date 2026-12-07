import React from 'react';

export const CasCrest: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M32 4L56 12V31C56 45.5 45.8 56.2 32 60C18.2 56.2 8 45.5 8 31V12L32 4Z"
      fill="#102A43"
      stroke="#F4B942"
      strokeWidth="2.5"
    />
    <path
      d="M32 11L49 16.8V30.8C49 41.4 41.7 49.4 32 52.6C22.3 49.4 15 41.4 15 30.8V16.8L32 11Z"
      stroke="#2563EB"
      strokeWidth="1.2"
      strokeOpacity="0.65"
    />
    <path
      d="M20 26C24 23.5 28.5 23.5 32 26C35.5 23.5 40 23.5 44 26V40C40 37.8 35.5 37.8 32 40C28.5 37.8 24 37.8 20 40V26Z"
      fill="#FFFFFF"
      fillOpacity="0.95"
    />
    <path d="M32 26V40" stroke="#102A43" strokeWidth="1.8" />
    <circle cx="32" cy="18.5" r="2.8" fill="#F4B942" />
  </svg>
);
