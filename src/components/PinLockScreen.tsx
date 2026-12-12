import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Lock, ShieldAlert } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { verifyFourDigitPin } from '../utils/pinLock';

interface PinLockScreenProps {
  t: TranslationDict;
  onUnlock: () => void;
  onForgotReset: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({
  t,
  onUnlock,
  onForgotReset,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [showForgotConfirm, setShowForgotConfirm] = useState(false);

  const attemptVerify = useCallback(
    async (pinValue: string) => {
      if (pinValue.length !== 4 || checking) return;
      setChecking(true);
      try {
        const ok = await verifyFourDigitPin(pinValue);
        if (ok) {
          setDigits('');
          setError(null);
          onUnlock();
        } else {
          setError(t.pinLock.wrongPinError);
          setDigits('');
        }
      } finally {
        setChecking(false);
      }
    },
    [checking, onUnlock, t.pinLock.wrongPinError]
  );

  const handleDigitPress = useCallback(
    (digit: string) => {
      if (checking || digits.length >= 4) return;
      setError(null);
      const next = digits + digit;
      setDigits(next);
      if (next.length === 4) {
        void attemptVerify(next);
      }
    },
    [attemptVerify, checking, digits]
  );

  const handleBackspace = useCallback(() => {
    if (checking) return;
    setError(null);
    setDigits((prev) => prev.slice(0, -1));
  }, [checking]);

  // Allow keyboard number entry on PC
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showForgotConfirm) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitPress(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        setDigits('');
        setError(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigitPress, showForgotConfirm]);

  const keypadRows = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] p-4 pt-safe pb-safe overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={t.pinLock.lockScreenTitle}
    >
      <div className="w-full max-w-xs sm:max-w-sm rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            {t.appName}
          </div>
          <h1 className="text-lg font-bold text-[var(--text-primary)]">
            {t.pinLock.lockScreenTitle}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">{t.pinLock.lockScreenSubtitle}</p>
        </div>

        {/* 4-Digit Dots */}
        <div className="flex items-center justify-center gap-4 py-1" aria-label="PIN digits">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  filled
                    ? 'bg-[var(--accent)] border-[var(--accent)] scale-110'
                    : 'border-[var(--border-color)] bg-[var(--bg-canvas)]'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border px-3 py-2 text-center text-xs font-semibold"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-fg)',
            }}
          >
            {error}
          </div>
        )}

        {!showForgotConfirm ? (
          <>
            {/* Numeric Keypad */}
            <div className="grid grid-cols-3 gap-2.5">
              {keypadRows.flat().map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={checking}
                  onClick={() => handleDigitPress(num)}
                  className="h-14 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] active:scale-95 text-xl font-bold font-mono-tabular text-[var(--text-primary)] transition-transform cursor-pointer select-none"
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                disabled={checking}
                onClick={() => {
                  setDigits('');
                  setError(null);
                }}
                className="h-14 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-secondary)] cursor-pointer select-none"
              >
                {t.pinLock.clearBtn}
              </button>

              <button
                type="button"
                disabled={checking}
                onClick={() => handleDigitPress('0')}
                className="h-14 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] active:scale-95 text-xl font-bold font-mono-tabular text-[var(--text-primary)] transition-transform cursor-pointer select-none"
              >
                0
              </button>

              <button
                type="button"
                disabled={checking || digits.length === 0}
                onClick={handleBackspace}
                aria-label="Backspace"
                className="h-14 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] disabled:opacity-40 text-[var(--text-primary)] flex items-center justify-center cursor-pointer select-none"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setShowForgotConfirm(true)}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--accent)] hover:underline cursor-pointer"
              >
                {t.pinLock.forgotPinBtn}
              </button>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className="w-5 h-5 shrink-0 mt-0.5"
                style={{ color: 'var(--danger-fg)' }}
              />
              <div>
                <div className="text-xs font-bold" style={{ color: 'var(--danger-fg)' }}>
                  {t.pinLock.forgotPinTitle}
                </div>
                <p className="text-xs text-[var(--text-primary)] mt-1 leading-relaxed">
                  {t.pinLock.forgotPinDesc}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowForgotConfirm(false)}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {t.history.cancelBtn}
              </button>
              <button
                type="button"
                onClick={onForgotReset}
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--danger-fg)', color: '#ffffff' }}
              >
                {t.pinLock.confirmResetPinBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
