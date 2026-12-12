import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import type { TranslationDict } from '../i18n/translations';

interface PWAInstallButtonProps {
  t: TranslationDict;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ t, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`min-h-[44px] rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
          compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.pwa.installAppBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`min-h-[44px] rounded-xl font-semibold text-sm border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            compact ? 'px-3.5 py-2' : 'px-4 py-2.5'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>{t.pwa.installIOSBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {t.pwa.iosGuideTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.history.closeBtn}
                  className="min-h-[40px] min-w-[40px] rounded-lg hover:bg-[var(--bg-hover)] flex items-center justify-center cursor-pointer text-[var(--text-secondary)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {t.pwa.iosGuideSteps}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[var(--accent)] text-[var(--accent-text)] text-sm font-semibold cursor-pointer"
              >
                {t.history.closeBtn}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ t: TranslationDict }> = ({ t }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-4 left-4 z-40 rounded-xl border px-3.5 py-2 shadow-md flex items-center gap-2 text-xs font-semibold"
      style={{
        backgroundColor: 'var(--overtime-bg)',
        borderColor: 'var(--overtime-border)',
        color: 'var(--overtime-fg)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{t.pwa.offlineBanner}</span>
    </div>
  );
};
