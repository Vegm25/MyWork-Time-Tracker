import React, { useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  Cloud,
  CloudOff,
  Check,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import type { TranslationDict } from '../i18n/translations';

export type CloudSyncState = 'offline' | 'unverified' | 'syncing' | 'synced' | 'error';

interface AuthModalProps {
  isOpen: boolean;
  user: User | null;
  syncState: CloudSyncState;
  lastSyncedAt: string | null;
  cloudRecordCount: number;
  t: TranslationDict;
  onClose: () => void;
  onSyncNow: () => Promise<void>;
  onRefreshVerification: () => Promise<boolean>;
  onNotify: (msg: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  user,
  syncState,
  lastSyncedAt,
  cloudRecordCount,
  t,
  onClose,
  onSyncNow,
  onRefreshVerification,
  onNotify,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const mapAuthError = (err: unknown): string => {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code: string }).code) : '';
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-email'
    ) {
      return t.auth.invalidCredentialsErr;
    }
    if (code === 'auth/email-already-in-use') {
      return t.auth.emailInUseErr;
    }
    if (code === 'auth/weak-password') {
      return t.auth.weakPasswordErr;
    }
    if (code === 'auth/operation-not-allowed') {
      return t.auth.emailNotEnabledHint;
    }
    if (code === 'auth/popup-closed-by-user') {
      return t.auth.genericAuthErr;
    }
    return t.auth.genericAuthErr;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg(t.auth.invalidCredentialsErr);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.auth.weakPasswordErr);
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) });
        }
        await sendEmailVerification(cred.user);
        onNotify(t.auth.accountCreatedSuccess);
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        if (cred.user.emailVerified) {
          onNotify(t.auth.signedInSuccess);
          onClose();
        }
      }
      setPassword('');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg(t.auth.invalidCredentialsErr);
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMsg(t.auth.resetEmailSent);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onNotify(t.auth.signedInSuccess);
      onClose();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await sendEmailVerification(user);
      setInfoMsg(t.auth.verifySentNotice);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerified = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const verified = await onRefreshVerification();
      if (verified) {
        onNotify(t.auth.signedInSuccess);
        onClose();
      } else {
        setErrorMsg(t.auth.notVerifiedYet);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await signOut(auth);
      onNotify(t.auth.signedOutSuccess);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.auth.modalTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor:
                  user && user.emailVerified ? 'var(--regular-bg)' : 'var(--accent-soft)',
                color: user && user.emailVerified ? 'var(--regular-fg)' : 'var(--accent)',
              }}
            >
              {user && user.emailVerified ? (
                <Cloud className="w-5 h-5" />
              ) : (
                <Mail className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                {t.auth.modalTitle}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{t.auth.modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.history.closeBtn}
            className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border p-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-fg)',
            }}
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="rounded-xl border p-3 text-xs font-medium flex items-center gap-2"
            style={{
              backgroundColor: 'var(--regular-bg)',
              borderColor: 'var(--regular-border)',
              color: 'var(--regular-fg)',
            }}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Case 1: Logged in AND Email Verified */}
        {user && user.emailVerified ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-4 space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-semibold" style={{ color: 'var(--regular-fg)' }}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t.auth.signedInTitle}</span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-color)]">
                <span className="text-[var(--text-secondary)]">{t.auth.accountEmailLabel}</span>
                <span className="font-semibold text-[var(--text-primary)] truncate max-w-[220px]">
                  {user.email}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-secondary)]">{t.auth.syncStatusLabel}</span>
                <span
                  className="font-semibold"
                  style={{
                    color:
                      syncState === 'synced'
                        ? 'var(--regular-fg)'
                        : syncState === 'syncing'
                        ? 'var(--overtime-fg)'
                        : 'var(--text-primary)',
                  }}
                >
                  {syncState === 'syncing' ? t.auth.headerSyncing : t.auth.headerSynced}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-secondary)]">{t.auth.syncedRecordsLabel}</span>
                <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                  {cloudRecordCount}
                </span>
              </div>

              {lastSyncedAt && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--text-secondary)]">{t.auth.lastSyncedLabel}</span>
                  <span className="font-mono-tabular text-[var(--text-muted)]">{lastSyncedAt}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onSyncNow();
                    onNotify(t.auth.syncCompleteNotice);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
                <span>{t.auth.syncNowBtn}</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.auth.signOutBtn}</span>
              </button>
            </div>
          </div>
        ) : user && !user.emailVerified ? (
          /* Case 2: Email/Password account created, waiting for Email Verification link */
          <div className="space-y-4">
            <div
              className="rounded-xl border p-4 space-y-2"
              style={{
                backgroundColor: 'var(--overtime-bg)',
                borderColor: 'var(--overtime-border)',
              }}
            >
              <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--overtime-fg)' }}>
                <CloudOff className="w-4 h-4 shrink-0" />
                <span>{t.auth.verifyEmailTitle}</span>
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {t.auth.verifyEmailDesc}
              </p>
              <div className="text-xs font-mono-tabular font-semibold text-[var(--text-primary)] pt-1">
                {user.email}
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleRefreshVerified}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                <span>{t.auth.refreshVerifyBtn}</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResendVerification}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer disabled:opacity-60"
                >
                  {t.auth.resendVerifyBtn}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSignOut}
                  className="min-h-[42px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.auth.signOutBtn}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Case 3: Not Signed In — Email Login / Create Account + Google Sign-In */
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signin'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.auth.signInTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.auth.createAccountTab}
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                  >
                    {t.auth.displayNameLabel}
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    maxLength={120}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t.auth.displayNamePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                >
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.auth.emailPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {t.auth.passwordLabel}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleForgotPassword}
                      className="text-[11px] font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {t.auth.forgotPasswordBtn}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.auth.passwordPlaceholder}
                    className="w-full min-h-[44px] pl-3.5 pr-11 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{mode === 'signup' ? t.auth.createAccountBtn : t.auth.signInBtn}</span>
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-[var(--border-color)]" />
              <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                {t.auth.orDivider}
              </span>
              <div className="flex-1 h-px bg-[var(--border-color)]" />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{t.auth.googleSignInBtn}</span>
            </button>

            <p className="text-[11px] text-center text-[var(--text-muted)] leading-relaxed">
              {t.auth.freePlanNote}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
