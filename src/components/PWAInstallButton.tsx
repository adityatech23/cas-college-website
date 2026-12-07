import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState<'ios' | 'android' | null>(null);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    if (isIOS) {
      setShowGuide('ios');
      return;
    }
    setShowGuide('android');
  };

  // In header bar: show when native install prompt is available OR on iOS/Android mobile
  if (variant === 'header' && !isInstallable && !isIOS && !isAndroid) {
    return null;
  }

  const buttonClass =
    variant === 'drawer'
      ? 'w-full py-2.5 px-4 rounded-lg border border-[#102A43]/20 bg-[#F4F7FB] text-[#102A43] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer'
      : variant === 'footer'
      ? 'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer'
      : 'inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#2563EB] text-[#102A43] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer';

  const label = isIOS
    ? variant === 'header'
      ? 'Get App'
      : 'Install on iPhone / iPad'
    : variant === 'header'
    ? 'Install App'
    : 'Install Mobile App (Android / iOS)';

  return (
    <>
      <button type="button" onClick={handleInstallClick} className={buttonClass}>
        {isIOS ? (
          <Smartphone className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
        )}
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowGuide(null)}
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-2xl sm:rounded-xl border border-slate-200 shadow-2xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">
                  CAS Azamgarh Mobile App
                </p>
                <h3 className="font-display font-bold text-lg text-[#102A43] mt-0.5">
                  {showGuide === 'ios'
                    ? 'Install on iPhone / iPad (Safari)'
                    : 'Install on Android / Browser'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(null)}
                aria-label="Close installation guide"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {showGuide === 'ios' ? (
              <ol className="space-y-3 text-sm text-[#263238]">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#102A43] text-[#F4B942] text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open this website in <strong>Safari</strong> and tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#2563EB]">
                      <Share className="w-3.5 h-3.5" /> Share
                    </span>{' '}
                    button in the toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#102A43] text-[#F4B942] text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Scroll down and tap{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#102A43]">
                      <PlusSquare className="w-3.5 h-3.5" /> Add to Home Screen
                    </span>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#102A43] text-[#F4B942] text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>
                    Tap <strong>Add</strong>. CAS Azamgarh will launch full-screen from your Home
                    Screen just like a native iPhone app.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-[#263238]">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#102A43] text-[#F4B942] text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open this page in <strong>Google Chrome</strong>, <strong>Edge</strong>, or{' '}
                    <strong>Samsung Internet</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#102A43] text-[#F4B942] text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Tap the browser menu (<strong>⋮</strong>) and choose{' '}
                    <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(null)}
              className="w-full py-2.5 rounded-lg bg-[#102A43] hover:bg-[#1a3e60] text-white text-sm font-semibold cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Showing cached CAS data</span>
    </div>
  );
};
