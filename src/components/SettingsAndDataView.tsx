import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  Download,
  Upload,
  FileSpreadsheet,
  FileCode2,
  Check,
  AlertCircle,
  RotateCcw,
  Building2,
  Info,
  RefreshCw,
  Smartphone,
  Cloud,
  CloudOff,
  LogIn,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  AppSettings,
  BackupPayload,
  EncryptedBackupEnvelope,
  LanguageCode,
  OvertimeMethod,
  ThemeMode,
  TimeFormat,
  WorkRecord,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  DEFAULT_SETTINGS,
  computeDurationMinutes,
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  getTodayDateStr,
} from '../utils/timeCalc';
import {
  generateCsvContent,
  triggerFileDownload,
  validateBackupPayload,
} from '../utils/storage';
import {
  decryptBackupEnvelope,
  encryptBackupPayload,
  isEncryptedBackupEnvelope,
} from '../utils/cryptoBackup';
import type { SWUpdateStatus } from '../hooks/usePWA';
import { usePWAInstall } from '../hooks/usePWA';
import { PWAInstallButton } from './PWAControls';
import { APP_SCHEMA_VERSION, APP_VERSION, STANDALONE_HTML_FILENAME } from '../version';
import type { CloudSyncState } from './AuthModal';
import {
  clearFourDigitPin,
  isValidFourDigitPin,
  savePinLockConfig,
  setFourDigitPin,
  verifyFourDigitPin,
  type PinLockConfig,
} from '../utils/pinLock';

interface SettingsAndDataViewProps {
  settings: AppSettings;
  records: WorkRecord[];
  t: TranslationDict;
  pwaUpdate: {
    swStatus: SWUpdateStatus;
    offlineReady: boolean;
    lastCheckedAt: string | null;
    checkForUpdate: () => Promise<boolean>;
  };
  user: User | null;
  emailVerified: boolean;
  syncState: CloudSyncState;
  lastSyncedAt: string | null;
  cloudRecordCount: number;
  pinConfig: PinLockConfig;
  onUpdatePinConfig: (next: PinLockConfig) => void;
  onLockNow: () => void;
  onNotify: (msg: string) => void;
  onOpenAuthModal: () => void;
  onSyncNow: () => Promise<void>;
  onUpdateSettings: (next: AppSettings, notify?: boolean) => void;
  onRestoreData: (payload: BackupPayload, mode: 'merge' | 'replace') => void;
}

export const SettingsAndDataView: React.FC<SettingsAndDataViewProps> = ({
  settings,
  records,
  t,
  pwaUpdate,
  user,
  emailVerified,
  syncState,
  lastSyncedAt,
  cloudRecordCount,
  pinConfig,
  onUpdatePinConfig,
  onLockNow,
  onNotify,
  onOpenAuthModal,
  onSyncNow,
  onUpdateSettings,
  onRestoreData,
}) => {
  const [draft, setDraft] = useState<AppSettings>({ ...settings });
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [encPassword, setEncPassword] = useState('');
  const [encPasswordConfirm, setEncPasswordConfirm] = useState('');
  const [encError, setEncError] = useState<string | null>(null);

  const [pendingEnvelope, setPendingEnvelope] = useState<EncryptedBackupEnvelope | null>(null);
  const [decryptPassword, setDecryptPassword] = useState('');
  const [decryptError, setDecryptError] = useState<string | null>(null);

  const [restorePreview, setRestorePreview] = useState<BackupPayload | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const encFileInputRef = useRef<HTMLInputElement>(null);
  const jsonFileInputRef = useRef<HTMLInputElement>(null);

  const { isInstalled } = usePWAInstall();

  const unitLabels = { h: t.units.h, m: t.units.m };
  const scheduledMins = computeDurationMinutes(draft.regularStartTime, draft.regularFinishTime);
  const scheduledPostMins = computeDurationMinutes(
    draft.regularPostStartTime,
    draft.regularPostFinishTime
  );
  const scheduledTeaMins = computeDurationMinutes(
    draft.regularTeaBreakStartTime,
    draft.regularTeaBreakFinishTime
  );
  const previewCompany = formatCompanyDisplay(draft.companyName, draft.companyLocation);

  const storageKb = useMemo(() => {
    try {
      const raw = localStorage.getItem('my_work_time_tracker_v1') || '';
      return (new Blob([raw]).size / 1024).toFixed(1);
    } catch {
      return '0.0';
    }
  }, [records, settings]);

  const swStatusLabel = useMemo(() => {
    switch (pwaUpdate.swStatus) {
      case 'ready':
        return t.appInfo.statusReady;
      case 'checking':
        return t.appInfo.statusChecking;
      case 'update-available':
        return t.appInfo.statusUpdateAvailable;
      case 'updated':
        return t.appInfo.statusUpdated;
      case 'unsupported':
        return t.appInfo.statusUnsupported;
      default:
        return t.appInfo.statusReady;
    }
  }, [pwaUpdate.swStatus, t]);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(draft, true);
    setSavedNotice(t.settings.settingsSavedSuccess);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleCompanyChange = (field: 'companyName' | 'companyLocation', value: string) => {
    const next = { ...draft, [field]: value };
    setDraft(next);
    onUpdateSettings(next, false);
  };

  const handleImmediatePreference = (patch: Partial<AppSettings>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    onUpdateSettings(next, false);
  };

  const handleResetDefaultSchedule = () => {
    const next: AppSettings = {
      ...draft,
      regularStartTime: DEFAULT_SETTINGS.regularStartTime,
      regularFinishTime: DEFAULT_SETTINGS.regularFinishTime,
      regularWorkingMinutes: DEFAULT_SETTINGS.regularWorkingMinutes,
      regularPostStartTime: DEFAULT_SETTINGS.regularPostStartTime,
      regularPostFinishTime: DEFAULT_SETTINGS.regularPostFinishTime,
      defaultPostTimeMinutes: DEFAULT_SETTINGS.defaultPostTimeMinutes,
      regularTeaBreakStartTime: DEFAULT_SETTINGS.regularTeaBreakStartTime,
      regularTeaBreakFinishTime: DEFAULT_SETTINGS.regularTeaBreakFinishTime,
      overtimeMethod: DEFAULT_SETTINGS.overtimeMethod,
      postTimeIsUnpaid: DEFAULT_SETTINGS.postTimeIsUnpaid,
      teaBreaksAreUnpaid: DEFAULT_SETTINGS.teaBreaksAreUnpaid,
    };
    setDraft(next);
    onUpdateSettings(next, true);
    setSavedNotice(t.settings.settingsSavedSuccess);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const buildPayload = (): BackupPayload => ({
    app: 'MyWork Time',
    version: APP_VERSION,
    schemaVersion: APP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    settings: draft,
    records,
  });

  const handleDownloadEncrypted = async () => {
    setEncError(null);
    if (encPassword.length < 6) {
      setEncError(t.settings.passwordMinLength);
      return;
    }
    if (encPassword !== encPasswordConfirm) {
      setEncError(t.settings.passwordMismatch);
      return;
    }
    try {
      const envelope = await encryptBackupPayload(buildPayload(), encPassword);
      triggerFileDownload(
        `MyWork_Time_Encrypted_${formatDateDDMMYYYY(getTodayDateStr())}.json`,
        JSON.stringify(envelope, null, 2),
        'application/json'
      );
      setEncPassword('');
      setEncPasswordConfirm('');
    } catch {
      setEncError(t.settings.decryptError);
    }
  };

  const handleEncryptedFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setDecryptError(null);
    setRestoreError(null);
    setRestorePreview(null);
    setPendingEnvelope(null);

    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!isEncryptedBackupEnvelope(parsed)) {
        setRestoreError(t.settings.invalidBackupFile);
        return;
      }
      setPendingEnvelope(parsed);
      setDecryptPassword('');
    } catch {
      setRestoreError(t.settings.invalidBackupFile);
    }
  };

  const handleDecryptAndPreview = async () => {
    if (!pendingEnvelope) return;
    setDecryptError(null);
    const res = await decryptBackupEnvelope(pendingEnvelope, decryptPassword);
    if (!res.valid || !res.payload) {
      setDecryptError(t.settings.decryptError);
      return;
    }
    setRestorePreview(res.payload);
    setPendingEnvelope(null);
    setDecryptPassword('');
  };

  const handleDownloadJson = () => {
    triggerFileDownload(
      `MyWork_Time_Backup_${formatDateDDMMYYYY(getTodayDateStr())}.json`,
      JSON.stringify(buildPayload(), null, 2),
      'application/json'
    );
  };

  const handleJsonFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreError(null);
    setRestorePreview(null);
    setPendingEnvelope(null);

    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (isEncryptedBackupEnvelope(parsed)) {
        setPendingEnvelope(parsed);
        return;
      }
      const res = validateBackupPayload(parsed);
      if (!res.valid || !res.payload) {
        setRestoreError(t.settings.invalidBackupFile);
        return;
      }
      setRestorePreview(res.payload);
    } catch {
      setRestoreError(t.settings.invalidBackupFile);
    }
  };

  const handleConfirmRestore = () => {
    if (!restorePreview) return;
    onRestoreData(restorePreview, restoreMode);
    setDraft(restorePreview.settings);
    setRestorePreview(null);
  };

  const handleExportCsv = () => {
    const csv = generateCsvContent(
      records,
      settings.timeFormat,
      draft.companyName,
      draft.companyLocation
    );
    triggerFileDownload(
      `MyWork_Time_${formatDateDDMMYYYY(getTodayDateStr())}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  const handleDownloadStandaloneHtml = async () => {
    try {
      const resp = await fetch(`/${STANDALONE_HTML_FILENAME}`);
      if (resp.ok) {
        const htmlText = await resp.text();
        triggerFileDownload(STANDALONE_HTML_FILENAME, htmlText, 'text/html;charset=utf-8;');
        return;
      }
    } catch {
      // Fallback
    }
    const fallbackHtml = `<!doctype html>\n${document.documentElement.outerHTML}`;
    triggerFileDownload(STANDALONE_HTML_FILENAME, fallbackHtml, 'text/html;charset=utf-8;');
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-color)] pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {t.settings.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{t.settings.subtitle}</p>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="rounded-xl border p-4 flex items-center gap-2.5 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--regular-bg)',
            borderColor: 'var(--regular-border)',
            color: 'var(--regular-fg)',
          }}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Cloud Account & PC–Mobile Real-Time Sync */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor:
                  user && emailVerified ? 'var(--regular-bg)' : 'var(--accent-soft)',
                color: user && emailVerified ? 'var(--regular-fg)' : 'var(--accent)',
              }}
            >
              {user && !emailVerified ? (
                <CloudOff className="w-5 h-5" />
              ) : (
                <Cloud className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                {t.auth.settingsSectionTitle}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.auth.settingsSectionDesc}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {user && emailVerified && (
              <button
                type="button"
                onClick={() => void onSyncNow()}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>{t.auth.syncNowBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{user ? t.auth.manageAccountBtn : t.auth.headerSignInBtn}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-secondary)]">{t.auth.accountEmailLabel}:</span>
            <span className="font-semibold text-[var(--text-primary)]">
              {user ? user.email : '—'}
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono-tabular">
            {user && emailVerified ? (
              <>
                <span style={{ color: 'var(--regular-fg)' }} className="font-semibold">
                  {syncState === 'syncing' ? t.auth.headerSyncing : t.auth.headerSynced} ·{' '}
                  {cloudRecordCount} {t.history.colDate}
                </span>
                {lastSyncedAt && (
                  <span className="text-[var(--text-muted)]">{lastSyncedAt}</span>
                )}
              </>
            ) : user && !emailVerified ? (
              <span style={{ color: 'var(--overtime-fg)' }} className="font-semibold">
                {t.auth.headerVerifyNeeded}
              </span>
            ) : (
              <span className="text-[var(--text-muted)]">{t.auth.freePlanNote}</span>
            )}
          </div>
        </div>
      </div>

      {/* Screen PIN Lock (4-Digit) */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: pinConfig.enabled ? 'var(--regular-bg)' : 'var(--accent-soft)',
                color: pinConfig.enabled ? 'var(--regular-fg)' : 'var(--accent)',
              }}
            >
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {t.pinLock.sectionTitle}
                </h2>
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md border"
                  style={
                    pinConfig.enabled
                      ? {
                          backgroundColor: 'var(--regular-bg)',
                          borderColor: 'var(--regular-border)',
                          color: 'var(--regular-fg)',
                        }
                      : {
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-color)',
                          color: 'var(--text-muted)',
                        }
                  }
                >
                  {pinConfig.enabled ? t.pinLock.statusEnabled : t.pinLock.statusDisabled}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.pinLock.sectionDesc}</p>
            </div>
          </div>

          {pinConfig.enabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shrink-0"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{t.pinLock.lockNowBtn}</span>
            </button>
          )}
        </div>

        {pinError && (
          <div
            role="alert"
            className="rounded-xl border p-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-fg)',
            }}
          >
            {pinError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {pinConfig.enabled && (
            <div>
              <label
                htmlFor="pin-current"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {t.pinLock.currentPinLabel}
              </label>
              <input
                id="pin-current"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={currentPinInput}
                onChange={(e) => {
                  setPinError(null);
                  setCurrentPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                }}
                placeholder={t.pinLock.pinPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-sm font-mono-tabular tracking-widest text-[var(--text-primary)]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="pin-new"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
            >
              {t.pinLock.newPinLabel}
            </label>
            <input
              id="pin-new"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPinInput}
              onChange={(e) => {
                setPinError(null);
                setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
              }}
              placeholder={t.pinLock.pinPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-sm font-mono-tabular tracking-widest text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label
              htmlFor="pin-confirm"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
            >
              {t.pinLock.confirmPinLabel}
            </label>
            <input
              id="pin-confirm"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPinInput}
              onChange={(e) => {
                setPinError(null);
                setConfirmPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
              }}
              placeholder={t.pinLock.pinPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-sm font-mono-tabular tracking-widest text-[var(--text-primary)]"
            />
          </div>
        </div>

        {pinConfig.enabled && (
          <label className="flex items-start gap-3 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={pinConfig.lockOnBackground}
              onChange={(e) => {
                const updated: PinLockConfig = {
                  ...pinConfig,
                  lockOnBackground: e.target.checked,
                };
                savePinLockConfig(updated);
                onUpdatePinConfig(updated);
              }}
              className="mt-0.5 w-5 h-5 rounded accent-[var(--accent)]"
            />
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">
                {t.pinLock.lockOnBackgroundLabel}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {t.pinLock.lockOnBackgroundDesc}
              </div>
            </div>
          </label>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              setPinError(null);
              if (pinConfig.enabled) {
                const validCurrent = await verifyFourDigitPin(currentPinInput);
                if (!validCurrent) {
                  setPinError(t.pinLock.wrongPinError);
                  return;
                }
              }
              if (!isValidFourDigitPin(newPinInput)) {
                setPinError(t.pinLock.pinFormatError);
                return;
              }
              if (newPinInput !== confirmPinInput) {
                setPinError(t.pinLock.pinMismatchError);
                return;
              }
              const nextCfg = await setFourDigitPin(
                newPinInput,
                pinConfig.enabled ? pinConfig.lockOnBackground : true
              );
              onUpdatePinConfig(nextCfg);
              setCurrentPinInput('');
              setNewPinInput('');
              setConfirmPinInput('');
              onNotify(t.pinLock.pinSavedSuccess);
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold cursor-pointer"
          >
            {pinConfig.enabled ? t.pinLock.changePinBtn : t.pinLock.setPinBtn}
          </button>

          {pinConfig.enabled && (
            <button
              type="button"
              onClick={async () => {
                setPinError(null);
                const validCurrent = await verifyFourDigitPin(currentPinInput);
                if (!validCurrent) {
                  setPinError(t.pinLock.wrongPinError);
                  return;
                }
                const cleared = clearFourDigitPin();
                onUpdatePinConfig(cleared);
                setCurrentPinInput('');
                setNewPinInput('');
                setConfirmPinInput('');
                onNotify(t.pinLock.pinDisabledSuccess);
              }}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] text-sm font-semibold cursor-pointer"
              style={{ color: 'var(--danger-fg)' }}
            >
              {t.pinLock.disablePinBtn}
            </button>
          )}
        </div>
      </div>

      {/* Company & Workplace Details */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {t.company.sectionTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.company.sectionDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="company-name"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.company.nameLabel}
            </label>
            <input
              id="company-name"
              type="text"
              value={draft.companyName}
              onChange={(e) => handleCompanyChange('companyName', e.target.value)}
              placeholder={t.company.namePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div>
            <label
              htmlFor="company-location"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.company.locationLabel}
            </label>
            <input
              id="company-location"
              type="text"
              value={draft.companyLocation}
              onChange={(e) => handleCompanyChange('companyLocation', e.target.value)}
              placeholder={t.company.locationPlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-[var(--text-muted)]">
            {previewCompany
              ? `${t.company.workplacePrefix}: ${previewCompany}`
              : t.company.notConfiguredHint}
          </span>
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors cursor-pointer"
          >
            {t.settings.saveSettingsBtn}
          </button>
        </div>
      </form>

      {/* Appearance & Language */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          {t.settings.appearanceSection}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              {t.settings.themeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['gray', t.settings.themeGray],
                  ['dark', t.settings.themeDark],
                  ['dark-green', t.settings.themeDarkGreen],
                  ['dark-blue', t.settings.themeDarkBlue],
                ] as [ThemeMode, string][]
              ).map(([mode, label]) => {
                const active = draft.theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleImmediatePreference({ theme: mode })}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              {t.settings.languageLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['en', 'English'],
                  ['ta', 'Tanglish'],
                  ['fr', 'Français'],
                ] as [LanguageCode, string][]
              ).map(([code, label]) => {
                const active = draft.language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleImmediatePreference({ language: code })}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              {t.settings.timeFormatLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['12h', t.settings.format12h],
                  ['24h', t.settings.format24h],
                ] as [TimeFormat, string][]
              ).map(([fmt, label]) => {
                const active = draft.timeFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleImmediatePreference({ timeFormat: fmt })}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Work Schedule & Overtime Rules */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {t.settings.scheduleSection}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.settings.scheduleNote}</p>
          </div>
          <button
            type="button"
            onClick={handleResetDefaultSchedule}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.settings.resetScheduleBtn}</span>
          </button>
        </div>

        {/* Regular Work Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label
              htmlFor="set-reg-start"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularStartTime}
            </label>
            <input
              id="set-reg-start"
              type="time"
              value={draft.regularStartTime}
              onChange={(e) => setDraft({ ...draft, regularStartTime: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="set-reg-finish"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularFinishTime}
            </label>
            <input
              id="set-reg-finish"
              type="time"
              value={draft.regularFinishTime}
              onChange={(e) => setDraft({ ...draft, regularFinishTime: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>

          <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-muted)] flex flex-col justify-center">
            <span className="text-[11px] text-[var(--text-muted)]">
              {t.settings.scheduledDuration}
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
              {formatMinutesToHoursMins(scheduledMins, unitLabels)}
            </span>
          </div>

          <div>
            <label
              htmlFor="set-reg-mins"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularWorkingAllowance}
            </label>
            <input
              id="set-reg-mins"
              type="number"
              min={60}
              max={1440}
              step={15}
              value={draft.regularWorkingMinutes}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  regularWorkingMinutes: Math.max(60, Number(e.target.value) || 420),
                })
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>
        </div>

        {/* Regular Start & Finish Post Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end pt-3 border-t border-[var(--border-color)]">
          <div>
            <label
              htmlFor="set-post-start"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularPostStartTime}
            </label>
            <input
              id="set-post-start"
              type="time"
              value={draft.regularPostStartTime}
              onChange={(e) => {
                const nextStart = e.target.value;
                const nextMins = computeDurationMinutes(nextStart, draft.regularPostFinishTime);
                setDraft({
                  ...draft,
                  regularPostStartTime: nextStart,
                  defaultPostTimeMinutes: nextMins > 0 ? nextMins : draft.defaultPostTimeMinutes,
                });
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="set-post-finish"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularPostFinishTime}
            </label>
            <input
              id="set-post-finish"
              type="time"
              value={draft.regularPostFinishTime}
              onChange={(e) => {
                const nextFinish = e.target.value;
                const nextMins = computeDurationMinutes(draft.regularPostStartTime, nextFinish);
                setDraft({
                  ...draft,
                  regularPostFinishTime: nextFinish,
                  defaultPostTimeMinutes: nextMins > 0 ? nextMins : draft.defaultPostTimeMinutes,
                });
              }}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>

          <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-muted)] flex flex-col justify-center">
            <span className="text-[11px] text-[var(--text-muted)]">
              {t.settings.regularPostDuration}
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
              {formatMinutesToHoursMins(scheduledPostMins, unitLabels)}
            </span>
          </div>

          <div>
            <label
              htmlFor="set-post-mins"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.defaultPostTimeMins}
            </label>
            <input
              id="set-post-mins"
              type="number"
              min={0}
              max={240}
              step={5}
              value={draft.defaultPostTimeMinutes}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  defaultPostTimeMinutes: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>
        </div>

        {/* Regular Start & Finish Tea Break */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end pt-3 border-t border-[var(--border-color)]">
          <div>
            <label
              htmlFor="set-tea-start"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularTeaBreakStartTime}
            </label>
            <input
              id="set-tea-start"
              type="time"
              value={draft.regularTeaBreakStartTime}
              onChange={(e) => setDraft({ ...draft, regularTeaBreakStartTime: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="set-tea-finish"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              {t.settings.regularTeaBreakFinishTime}
            </label>
            <input
              id="set-tea-finish"
              type="time"
              value={draft.regularTeaBreakFinishTime}
              onChange={(e) => setDraft({ ...draft, regularTeaBreakFinishTime: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm"
            />
          </div>

          <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-muted)] flex flex-col justify-center">
            <span className="text-[11px] text-[var(--text-muted)]">
              {t.settings.regularTeaBreakDuration}
            </span>
            <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
              {formatMinutesToHoursMins(scheduledTeaMins, unitLabels)}
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-color)] space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t.settings.overtimeMethodSection}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(
              [
                ['actual', t.settings.methodActualTitle, t.settings.methodActualDesc],
                ['scheduled_finish', t.settings.methodFinishTitle, t.settings.methodFinishDesc],
              ] as [OvertimeMethod, string, string][]
            ).map(([method, title, desc]) => {
              const active = draft.overtimeMethod === method;
              return (
                <label
                  key={method}
                  className={`rounded-xl border p-4 cursor-pointer transition-colors flex items-start gap-3 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="overtimeMethod"
                    checked={active}
                    onChange={() => setDraft({ ...draft, overtimeMethod: method })}
                    className="mt-1 w-4 h-4 accent-[var(--accent)]"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{title}</div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1">{desc}</div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-color)] space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {t.settings.breakRulesSection}
          </h3>
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.postTimeIsUnpaid}
                onChange={(e) => setDraft({ ...draft, postTimeIsUnpaid: e.target.checked })}
                className="mt-0.5 w-5 h-5 rounded accent-[var(--accent)]"
              />
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  {t.settings.postTimeUnpaidLabel}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {t.settings.postTimeUnpaidDesc}
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.teaBreaksAreUnpaid}
                onChange={(e) => setDraft({ ...draft, teaBreaksAreUnpaid: e.target.checked })}
                className="mt-0.5 w-5 h-5 rounded accent-[var(--accent)]"
              />
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  {t.settings.teaBreaksUnpaidLabel}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {t.settings.teaBreaksUnpaidDesc}
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="min-h-[48px] px-6 py-3 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors cursor-pointer"
          >
            {t.settings.saveSettingsBtn}
          </button>
        </div>
      </form>

      {/* Data Management, Encrypted Backup & Restore, CSV, Standalone HTML */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t.settings.dataManagementSection}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.settings.dataManagementDesc}</p>
        </div>

        {restoreError && (
          <div
            role="alert"
            className="rounded-xl border p-4 flex items-center gap-2.5 text-sm font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-fg)',
            }}
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{restoreError}</span>
          </div>
        )}

        {/* Encrypted Backup & Restore */}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {t.settings.encryptedBackupTitle}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {t.settings.encryptedBackupDesc}
              </p>
            </div>
          </div>

          {encError && (
            <div
              className="rounded-lg border p-3 text-xs font-medium"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-fg)',
              }}
            >
              {encError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="enc-pass"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {t.settings.passwordLabel}
              </label>
              <input
                id="enc-pass"
                type="password"
                value={encPassword}
                onChange={(e) => setEncPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="enc-pass-confirm"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {t.settings.confirmPasswordLabel}
              </label>
              <input
                id="enc-pass-confirm"
                type="password"
                value={encPasswordConfirm}
                onChange={(e) => setEncPasswordConfirm(e.target.value)}
                autoComplete="new-password"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadEncrypted}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{t.settings.downloadEncryptedBtn}</span>
            </button>

            <input
              ref={encFileInputRef}
              type="file"
              accept=".json"
              onChange={handleEncryptedFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => encFileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>{t.settings.restoreEncryptedBtn}</span>
            </button>
          </div>

          {pendingEnvelope && (
            <div className="pt-3 border-t border-[var(--border-color)] space-y-3">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                {t.settings.enterDecryptPassword}
              </div>
              {decryptError && (
                <div
                  className="rounded-lg border p-3 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    borderColor: 'var(--danger-border)',
                    color: 'var(--danger-fg)',
                  }}
                >
                  {decryptError}
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="password"
                  value={decryptPassword}
                  onChange={(e) => setDecryptPassword(e.target.value)}
                  placeholder={t.settings.passwordLabel}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={handleDecryptAndPreview}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold cursor-pointer"
                >
                  {t.settings.decryptAndPreviewBtn}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Standard JSON Backup, JSON Restore, CSV Export */}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {t.settings.jsonBackupTitle}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.settings.jsonBackupDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t.settings.downloadJsonBtn}</span>
            </button>

            <input
              ref={jsonFileInputRef}
              type="file"
              accept=".json"
              onChange={handleJsonFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => jsonFileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{t.settings.restoreJsonBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{t.settings.exportCsvBtn}</span>
            </button>
          </div>
        </div>

        {/* Restore Validation Preview */}
        {restorePreview && (
          <div
            className="rounded-xl border p-4 sm:p-5 space-y-4"
            style={{
              backgroundColor: 'var(--regular-bg)',
              borderColor: 'var(--regular-border)',
            }}
          >
            <div>
              <h3 className="text-base font-semibold" style={{ color: 'var(--regular-fg)' }}>
                {t.settings.restorePreviewTitle}
              </h3>
              <p className="text-sm text-[var(--text-primary)] mt-1 font-mono-tabular">
                {restorePreview.records.length} {t.settings.restorePreviewInfo}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-[var(--text-primary)]">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>{t.settings.restoreModeMerge}</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-[var(--text-primary)]">
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                  className="w-4 h-4 accent-[var(--accent)]"
                />
                <span>{t.settings.restoreModeReplace}</span>
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold cursor-pointer"
              >
                {t.settings.confirmRestoreBtn}
              </button>
              <button
                type="button"
                onClick={() => setRestorePreview(null)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {t.history.cancelBtn}
              </button>
            </div>
          </div>
        )}

        {/* Standalone Single-File HTML Download */}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              {t.settings.standaloneHtmlTitle}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {t.settings.standaloneHtmlDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadStandaloneHtml}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <FileCode2 className="w-4 h-4" />
            <span>{t.settings.downloadStandaloneBtn}</span>
          </button>
        </div>
      </div>

      {/* App Information, Version, Numbers & PWA Install / Auto-Update */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {t.appInfo.sectionTitle}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.appInfo.sectionDesc}</p>
          </div>
        </div>

        {/* Version & Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">{t.appInfo.appNameLabel}</div>
            <div className="mt-1 text-sm font-bold text-[var(--text-primary)]">MyWork Time</div>
          </div>

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">{t.appInfo.versionLabel}</div>
            <div className="mt-1 text-sm font-bold font-mono-tabular text-[var(--accent)]">
              {APP_VERSION}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">{t.appInfo.schemaLabel}</div>
            <div className="mt-1 text-sm font-semibold font-mono-tabular text-[var(--text-primary)]">
              v{APP_SCHEMA_VERSION}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">
              {t.appInfo.totalRecordsLabel}
            </div>
            <div className="mt-1 text-sm font-bold font-mono-tabular text-[var(--text-primary)]">
              {records.length}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">
              {t.appInfo.storageUsedLabel}
            </div>
            <div className="mt-1 text-sm font-semibold font-mono-tabular text-[var(--text-primary)]">
              {storageKb} KB
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)]">
              {t.appInfo.compatibilityLabel}
            </div>
            <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
              {isInstalled ? t.appInfo.installedModeLabel : t.appInfo.browserModeLabel}
            </div>
          </div>
        </div>

        {/* PWA Install + Auto-Update Status & Controls */}
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                <Smartphone className="w-4 h-4 text-[var(--accent)]" />
                <span>{t.pwa.installSectionTitle}</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{t.pwa.installSectionDesc}</p>
              <p className="text-xs text-[var(--text-muted)]">{t.pwa.manualInstallHint}</p>
            </div>
            <div className="shrink-0">
              <PWAInstallButton t={t} />
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <div className="font-semibold text-[var(--text-primary)]">
                {t.appInfo.pwaStatusLabel}:{' '}
                <span style={{ color: 'var(--regular-fg)' }}>{swStatusLabel}</span>
              </div>
              <div className="text-[var(--text-muted)] font-mono-tabular">
                {t.appInfo.compatibilityValue}
                {pwaUpdate.lastCheckedAt
                  ? ` · ${t.appInfo.lastCheckedLabel}: ${pwaUpdate.lastCheckedAt}`
                  : ''}
              </div>
            </div>

            <button
              type="button"
              onClick={() => void pwaUpdate.checkForUpdate()}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  pwaUpdate.swStatus === 'checking' ? 'animate-spin' : ''
                }`}
              />
              <span>{t.appInfo.checkUpdatesBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
