import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  History,
  CalendarDays,
  BarChart3,
  Settings,
  Check,
  AlertTriangle,
  MoreHorizontal,
  X,
  Cloud,
  CloudOff,
  Loader2,
  LogIn,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import type { AppSettings, AppTab, BackupPayload, WorkRecord } from './types';
import { TRANSLATIONS } from './i18n/translations';
import {
  deduplicateRecordsByDate,
  loadStoredState,
  saveStoredState,
} from './utils/storage';
import {
  addDaysToDateStr,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
  getTodayDateStr,
} from './utils/timeCalc';
import {
  deleteWorkRecordFromCloud,
  ensureUserProfile,
  parseCloudSettings,
  parseCloudWorkRecord,
  saveSettingsToCloud,
  saveWorkRecordToCloud,
  syncLocalRecordsToCloudBatch,
  toCanonicalRecordId,
} from './utils/cloudSync';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { usePWAAutoUpdate } from './hooks/usePWA';
import { OfflineIndicator } from './components/PWAControls';
import { APP_SCHEMA_VERSION, APP_VERSION } from './version';
import { DashboardView } from './components/DashboardView';
import { DailyEntryView } from './components/DailyEntryView';
import { HistoryView } from './components/HistoryView';
import { CalendarView } from './components/CalendarView';
import { ReportsView } from './components/ReportsView';
import { SettingsAndDataView } from './components/SettingsAndDataView';
import { RecordDetailModal } from './components/RecordDetailModal';
import { AuthModal, type CloudSyncState } from './components/AuthModal';
import { PinLockScreen } from './components/PinLockScreen';
import {
  clearFourDigitPin,
  loadPinLockConfig,
  type PinLockConfig,
} from './utils/pinLock';

export default function App() {
  const [initialState] = useState(() => loadStoredState());
  const [settings, setSettings] = useState<AppSettings>(initialState.settings);
  const [records, setRecords] = useState<WorkRecord[]>(initialState.records);
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const [editingRecord, setEditingRecord] = useState<WorkRecord | null>(null);
  const [entryInitialDate, setEntryInitialDate] = useState<string | null>(null);
  const [viewingRecord, setViewingRecord] = useState<WorkRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WorkRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [oldDateSavedModal, setOldDateSavedModal] = useState<WorkRecord | null>(null);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('mwt_desktop_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [now, setNow] = useState<Date>(() => new Date());

  // Firebase Auth & Real-Time Cloud Sync state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [syncState, setSyncState] = useState<CloudSyncState>('offline');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [cloudRecordCount, setCloudRecordCount] = useState(0);
  const [fatalSyncError, setFatalSyncError] = useState<Error | null>(null);

  // 4-Digit Screen PIN Lock state
  const [pinConfig, setPinConfig] = useState<PinLockConfig>(() => loadPinLockConfig());
  const [isScreenLocked, setIsScreenLocked] = useState<boolean>(() => loadPinLockConfig().enabled);
  const hiddenAtRef = useRef<number | null>(null);

  const recordsRef = useRef<WorkRecord[]>(records);
  const settingsRef = useRef<AppSettings>(settings);
  const knownCloudIdsRef = useRef<Set<string>>(new Set());
  const initialMergeDoneForUidRef = useRef<string | null>(null);
  const settingsSyncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  const pwaUpdate = usePWAAutoUpdate();
  const t = TRANSLATIONS[settings.language] || TRANSLATIONS.en;

  if (fatalSyncError) {
    throw fatalSyncError;
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('lang', settings.language);
  }, [settings.theme, settings.language]);

  useEffect(() => {
    saveStoredState({
      schemaVersion: APP_SCHEMA_VERSION,
      settings,
      records,
    });
  }, [settings, records]);

  // Persist desktop sidebar collapsed preference
  useEffect(() => {
    try {
      localStorage.setItem('mwt_desktop_sidebar_collapsed', sidebarCollapsed ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [sidebarCollapsed]);

  // Live clock for top header bar
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-lock screen when app stays in background > 15s (if PIN & background lock enabled)
  useEffect(() => {
    const onVisibilityChange = () => {
      if (!pinConfig.enabled || !pinConfig.lockOnBackground) return;
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current !== null) {
        const elapsed = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;
        if (elapsed >= 15000) {
          setIsScreenLocked(true);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [pinConfig.enabled, pinConfig.lockOnBackground]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleAsyncCloudError = useCallback(
    (err: unknown) => {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Quota exceeded') || msg.includes('Free daily')) {
        setSyncState('error');
        showToast(t.auth.quotaExceededMsg);
        return;
      }
      setSyncState('error');
      setFatalSyncError(err instanceof Error ? err : new Error(msg));
    },
    [showToast, t.auth.quotaExceededMsg]
  );

  // Subscribe to Firebase Authentication state
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
      setAuthReady(true);
      setSyncState('offline');
      return;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setEmailVerified(Boolean(nextUser?.emailVerified));
      setAuthReady(true);

      if (!nextUser) {
        knownCloudIdsRef.current.clear();
        initialMergeDoneForUidRef.current = null;
        setCloudRecordCount(0);
        setLastSyncedAt(null);
        setSyncState('offline');
      } else if (!nextUser.emailVerified) {
        setSyncState('unverified');
      }
    });
    return unsub;
  }, []);

  // Real-time Firestore listeners for verified user (PC <-> Mobile Sync)
  const uid = user?.uid || null;
  useEffect(() => {
    if (!authReady || !uid || !emailVerified) return;

    const activeUser = auth.currentUser;
    if (!activeUser || activeUser.uid !== uid) return;

    let cancelled = false;
    let unsubRecords: (() => void) | undefined;
    let unsubSettings: (() => void) | undefined;

    setSyncState('syncing');

    const startSync = async () => {
      try {
        await ensureUserProfile(activeUser);
        if (cancelled) return;

        const recordsPath = `users/${uid}/records`;
        const recordsQuery = query(
          collection(db, recordsPath),
          where('ownerId', '==', uid),
          limit(750)
        );

        unsubRecords = onSnapshot(
          recordsQuery,
          (snapshot) => {
            const cloudRecords: WorkRecord[] = [];
            const nextIds = new Set<string>();
            snapshot.forEach((docSnap) => {
              const parsed = parseCloudWorkRecord(
                docSnap.data() as Record<string, unknown>,
                docSnap.id
              );
              if (parsed) {
                cloudRecords.push(parsed);
                nextIds.add(toCanonicalRecordId(parsed.workDate));
              }
            });

            knownCloudIdsRef.current = nextIds;
            setCloudRecordCount(cloudRecords.length);

            if (initialMergeDoneForUidRef.current !== uid) {
              initialMergeDoneForUidRef.current = uid;

              const cloudByDate = new Map(cloudRecords.map((r) => [r.workDate, r]));
              const toUpload = recordsRef.current.filter((localRec) => {
                const cloudRec = cloudByDate.get(localRec.workDate);
                return !cloudRec || localRec.updatedAt > cloudRec.updatedAt;
              });

              const merged = deduplicateRecordsByDate([
                ...recordsRef.current,
                ...cloudRecords,
              ]);
              setRecords(merged);

              if (toUpload.length > 0) {
                void syncLocalRecordsToCloudBatch(uid, toUpload, nextIds).catch(
                  handleAsyncCloudError
                );
              }
            } else {
              setRecords(deduplicateRecordsByDate(cloudRecords));
            }

            setSyncState('synced');
            setLastSyncedAt(
              new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })
            );
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.LIST, recordsPath);
            } catch (wrappedErr) {
              handleAsyncCloudError(wrappedErr);
            }
          }
        );

        const settingsPath = `users/${uid}/config/preferences`;
        const settingsDocRef = doc(db, 'users', uid, 'config', 'preferences');
        let initialSettingsChecked = false;

        unsubSettings = onSnapshot(
          settingsDocRef,
          (snap) => {
            if (snap.exists()) {
              initialSettingsChecked = true;
              const cloudSettings = parseCloudSettings(snap.data() as Record<string, unknown>);
              setSettings(cloudSettings);
            } else if (!initialSettingsChecked) {
              initialSettingsChecked = true;
              void saveSettingsToCloud(uid, settingsRef.current).catch(handleAsyncCloudError);
            }
          },
          (error) => {
            try {
              handleFirestoreError(error, OperationType.GET, settingsPath);
            } catch (wrappedErr) {
              handleAsyncCloudError(wrappedErr);
            }
          }
        );
      } catch (err) {
        if (!cancelled) {
          handleAsyncCloudError(err);
        }
      }
    };

    void startSync();

    return () => {
      cancelled = true;
      unsubRecords?.();
      unsubSettings?.();
    };
  }, [authReady, uid, emailVerified, handleAsyncCloudError]);

  const handleRefreshVerification = async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    await current.reload();
    await current.getIdToken(true);
    const verified = Boolean(current.emailVerified);
    setUser(current);
    setEmailVerified(verified);
    return verified;
  };

  const handleManualSyncNow = async (): Promise<void> => {
    if (!uid || !emailVerified || !auth.currentUser) return;
    setSyncState('syncing');
    try {
      await ensureUserProfile(auth.currentUser);
      await syncLocalRecordsToCloudBatch(uid, recordsRef.current, knownCloudIdsRef.current);
      await saveSettingsToCloud(uid, settingsRef.current);
      setSyncState('synced');
      setLastSyncedAt(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch (err) {
      handleAsyncCloudError(err);
    }
  };

  const handleStartNewEntry = (dateStr?: string) => {
    setEditingRecord(null);
    setEntryInitialDate(dateStr || getTodayDateStr());
    setActiveTab('entry');
  };

  const handleEditRecord = (rec: WorkRecord) => {
    setViewingRecord(null);
    setEditingRecord(rec);
    setEntryInitialDate(null);
    setActiveTab('entry');
  };

  const handleCalendarSelectDate = (dateStr: string, existingRecord?: WorkRecord) => {
    if (existingRecord) {
      handleEditRecord(existingRecord);
    } else {
      handleStartNewEntry(dateStr);
    }
  };

  const handleSaveRecord = (record: WorkRecord, isEdit: boolean) => {
    const canonicalRecord: WorkRecord = {
      ...record,
      id: toCanonicalRecordId(record.workDate),
    };

    setRecords((prev) => {
      const filtered = prev.filter(
        (r) => r.id !== record.id && r.id !== canonicalRecord.id && r.workDate !== record.workDate
      );
      return deduplicateRecordsByDate([canonicalRecord, ...filtered]);
    });

    if (uid && emailVerified) {
      setSyncState('syncing');
      void saveWorkRecordToCloud(uid, canonicalRecord, knownCloudIdsRef.current)
        .then(() => {
          setSyncState('synced');
        })
        .catch(handleAsyncCloudError);
    }

    setEditingRecord(null);
    setEntryInitialDate(null);
    showToast(isEdit ? t.entry.updatedSuccess : t.entry.savedSuccess);

    const todayStr = getTodayDateStr();
    if (canonicalRecord.workDate < todayStr) {
      setOldDateSavedModal(canonicalRecord);
    } else {
      setActiveTab('history');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;

    setRecords((prev) =>
      prev.filter((r) => r.id !== target.id && r.workDate !== target.workDate)
    );
    if (viewingRecord?.id === target.id || viewingRecord?.workDate === target.workDate) {
      setViewingRecord(null);
    }
    setDeleteTarget(null);
    showToast(t.history.deletedSuccess);

    if (uid && emailVerified) {
      setSyncState('syncing');
      void deleteWorkRecordFromCloud(uid, target.workDate, target.id)
        .then(() => {
          knownCloudIdsRef.current.delete(toCanonicalRecordId(target.workDate));
          setSyncState('synced');
        })
        .catch(handleAsyncCloudError);
    }
  };

  const handleUpdateSettings = (next: AppSettings, notify = true) => {
    setSettings(next);
    if (notify) {
      showToast(t.settings.settingsSavedSuccess);
    }

    if (uid && emailVerified) {
      if (settingsSyncTimerRef.current !== null) {
        window.clearTimeout(settingsSyncTimerRef.current);
      }
      const delayMs = notify ? 250 : 1200;
      settingsSyncTimerRef.current = window.setTimeout(() => {
        settingsSyncTimerRef.current = null;
        setSyncState('syncing');
        void saveSettingsToCloud(uid, next)
          .then(() => {
            setSyncState('synced');
          })
          .catch(handleAsyncCloudError);
      }, delayMs);
    }
  };

  const handleRestoreData = (payload: BackupPayload, mode: 'merge' | 'replace') => {
    const normalizedRecords = deduplicateRecordsByDate(
      payload.records.map((r) => ({ ...r, id: toCanonicalRecordId(r.workDate) }))
    );

    if (mode === 'replace') {
      setRecords(normalizedRecords);
      setSettings(payload.settings);
    } else {
      setRecords((prev) => deduplicateRecordsByDate([...prev, ...normalizedRecords]));
    }
    showToast(t.settings.restoreSuccess);

    if (uid && emailVerified) {
      setSyncState('syncing');
      void (async () => {
        try {
          await syncLocalRecordsToCloudBatch(uid, normalizedRecords, knownCloudIdsRef.current);
          if (mode === 'replace') {
            await saveSettingsToCloud(uid, payload.settings);
          }
          setSyncState('synced');
        } catch (err) {
          handleAsyncCloudError(err);
        }
      })();
    }
  };

  const navItems: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'calendar', label: t.nav.calendar, icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'entry', label: t.nav.entry, icon: <PlusCircle className="w-5 h-5" /> },
    { id: 'history', label: t.nav.history, icon: <History className="w-5 h-5" /> },
    { id: 'reports', label: t.nav.reports, icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-5 h-5" /> },
  ];

  const mobilePrimaryItems = navItems.filter(
    (item) => item.id === 'dashboard' || item.id === 'calendar' || item.id === 'history'
  );
  const mobileMoreItems = navItems.filter(
    (item) => item.id === 'entry' || item.id === 'reports' || item.id === 'settings'
  );
  const isMoreTabActive =
    activeTab === 'entry' || activeTab === 'reports' || activeTab === 'settings';

  const locale = settings.language === 'fr' ? 'fr-FR' : 'en-US';
  const formattedDate = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(now);
  const formattedTime = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: settings.timeFormat === '12h',
  }).format(now);

  const companyName = settings.companyName.trim();
  const companyLocation = settings.companyLocation.trim();

  const handleForgotPinReset = async () => {
    const cleared = clearFourDigitPin();
    setPinConfig(cleared);
    setIsScreenLocked(false);
    try {
      await signOut(auth);
    } catch {
      // Ignore if already signed out
    }
    showToast(t.pinLock.pinResetDone);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b border-[var(--border-color)] backdrop-blur-md pt-safe"
        style={{ backgroundColor: 'var(--header-bg)' }}
      >
        <div className="w-full px-3 sm:px-6 min-h-[56px] sm:min-h-[66px] py-1.5 flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
          {/* Zone 1: Title "MyWork Time" + Green Company Name + Normal Location below */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="text-left cursor-pointer group min-w-0 flex-1 md:flex-none"
          >
            <span className="block text-[15px] sm:text-lg font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
              {t.appName}
            </span>
            {(companyName || companyLocation) && (
              <span className="block text-[11px] sm:text-xs leading-tight mt-0.5 truncate max-w-full sm:max-w-[260px]">
                {companyName && (
                  <span className="font-semibold" style={{ color: 'var(--regular-fg)' }}>
                    {companyName}
                  </span>
                )}
                {companyName && companyLocation && (
                  <span className="text-[var(--text-muted)]"> · </span>
                )}
                {companyLocation && (
                  <span className="font-normal text-[var(--text-secondary)]">
                    {companyLocation}
                  </span>
                )}
              </span>
            )}
          </button>

          {/* Zone 3: Quick Lock + Cloud Login/Sync + Live Date & Time */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {pinConfig.enabled && (
              <button
                type="button"
                onClick={() => setIsScreenLocked(true)}
                aria-label={t.pinLock.lockNowBtn}
                title={t.pinLock.lockNowBtn}
                className="min-h-[32px] min-w-[32px] sm:min-h-[34px] sm:min-w-[34px] rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={t.auth.modalTitle}
              className="min-h-[32px] sm:min-h-[34px] px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              {user ? (
                !emailVerified ? (
                  <>
                    <CloudOff className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--overtime-fg)' }} />
                    <span className="hidden sm:inline" style={{ color: 'var(--overtime-fg)' }}>
                      {t.auth.headerVerifyNeeded}
                    </span>
                  </>
                ) : syncState === 'syncing' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-[var(--accent)]" />
                    <span className="hidden sm:inline text-[var(--text-primary)]">
                      {t.auth.headerSyncing}
                    </span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--regular-fg)' }} />
                    <span className="hidden sm:inline" style={{ color: 'var(--regular-fg)' }}>
                      {t.auth.headerSynced}
                    </span>
                  </>
                )
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />
                  <span className="text-[var(--text-primary)]">{t.auth.headerSignInBtn}</span>
                </>
              )}
            </button>

            <div className="text-right font-mono-tabular leading-tight shrink-0">
              <div
                className="text-[10px] sm:text-xs font-semibold whitespace-nowrap"
                style={{ color: 'var(--regular-fg)' }}
              >
                {formattedDate}
              </div>
              <div className="text-[11px] sm:text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap">
                {formattedTime}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Desktop Left-Side Sidebar + Main Content */}
      <div className="flex-1 flex min-h-0">
        <aside
          aria-label="Primary"
          className={`hidden md:flex md:flex-col shrink-0 sticky top-[66px] h-[calc(100vh-66px)] border-r border-[var(--border-color)] bg-[var(--bg-surface)] transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-[68px]' : 'w-56'
          }`}
        >
          {/* Toggle Icon-Only vs Full Sidebar */}
          <div
            className={`px-2.5 pt-3 pb-2 border-b border-[var(--border-color)] flex items-center ${
              sidebarCollapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            {!sidebarCollapsed && (
              <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate">
                Menu
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              aria-label={sidebarCollapsed ? t.nav.expandMenu : t.nav.collapseMenu}
              title={sidebarCollapsed ? t.nav.expandMenu : t.nav.collapseMenu}
              className="min-h-[34px] px-2.5 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 shrink-0" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4 shrink-0" />
                  <span>{t.nav.collapseMenu}</span>
                </>
              )}
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-2.5 space-y-1.5" aria-label="Sidebar navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'entry' && activeTab !== 'entry') {
                      handleStartNewEntry();
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full min-h-[42px] rounded-xl flex items-center gap-3 text-sm font-medium transition-colors cursor-pointer ${
                    sidebarCollapsed ? 'justify-center px-2' : 'px-3'
                  } ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-text)] font-semibold shadow-xs'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div
            className={`px-3 py-2.5 border-t border-[var(--border-color)] text-[11px] font-mono-tabular text-[var(--text-muted)] ${
              sidebarCollapsed ? 'text-center px-1' : ''
            }`}
          >
            {APP_VERSION}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {activeTab === 'dashboard' && (
          <DashboardView
            records={records}
            settings={settings}
            t={t}
            onStartEntry={handleStartNewEntry}
            onEditRecord={handleEditRecord}
            onViewRecord={setViewingRecord}
            onOpenHistory={() => setActiveTab('history')}
            onOpenSettings={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            records={records}
            settings={settings}
            t={t}
            onSelectDate={handleCalendarSelectDate}
          />
        )}

        {activeTab === 'entry' && (
          <DailyEntryView
            key={`${editingRecord?.id || 'new'}-${entryInitialDate || ''}`}
            settings={settings}
            records={records}
            editingRecord={editingRecord}
            initialDate={entryInitialDate}
            t={t}
            onSave={handleSaveRecord}
            onCancel={() => {
              setEditingRecord(null);
              setActiveTab('history');
            }}
            onSelectExistingForEdit={handleEditRecord}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            records={records}
            settings={settings}
            t={t}
            onView={setViewingRecord}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView records={records} settings={settings} t={t} />
        )}

        {activeTab === 'settings' && (
          <SettingsAndDataView
            settings={settings}
            records={records}
            t={t}
            pwaUpdate={pwaUpdate}
            user={user}
            emailVerified={emailVerified}
            syncState={syncState}
            lastSyncedAt={lastSyncedAt}
            cloudRecordCount={cloudRecordCount}
            pinConfig={pinConfig}
            onUpdatePinConfig={setPinConfig}
            onLockNow={() => setIsScreenLocked(true)}
            onNotify={showToast}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onSyncNow={handleManualSyncNow}
            onUpdateSettings={handleUpdateSettings}
            onRestoreData={handleRestoreData}
          />
        )}
          </div>
        </main>
      </div>

      {/* Mobile "More" Bottom Sheet */}
      {mobileMoreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 flex flex-col justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.more}
        >
          <div
            className="mx-3 mb-[72px] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-1 pb-2 border-b border-[var(--border-color)]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t.nav.more}
              </span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label={t.history.closeBtn}
                className="min-h-[36px] min-w-[36px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {mobileMoreItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      if (item.id === 'entry' && activeTab !== 'entry') {
                        handleStartNewEntry();
                      } else {
                        setActiveTab(item.id);
                      }
                    }}
                    className={`min-h-[76px] px-2 py-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center text-xs font-semibold shadow-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                        : 'bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-color)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    {item.icon}
                    <span className="leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Dashboard, Calendar, History, More) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border-color)] backdrop-blur-md pb-safe"
        style={{ backgroundColor: 'var(--header-bg)' }}
      >
        <div className="grid grid-cols-4 h-14">
          {mobilePrimaryItems.map((item) => {
            const active = activeTab === item.id && !mobileMoreOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setActiveTab(item.id);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer transition-colors ${
                  active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              >
                {item.icon}
                <span className="text-[11px] leading-none truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMoreOpen((prev) => !prev)}
            aria-expanded={mobileMoreOpen}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer transition-colors ${
              mobileMoreOpen || isMoreTabActive
                ? 'text-[var(--accent)] font-semibold'
                : 'text-[var(--text-muted)]'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[11px] leading-none truncate max-w-full">
              {t.nav.more}
            </span>
          </button>
        </div>
      </nav>

      <OfflineIndicator t={t} />

      {/* Email Auth & Cloud Sync Modal */}
      <AuthModal
        isOpen={authModalOpen}
        user={user}
        syncState={syncState}
        lastSyncedAt={lastSyncedAt}
        cloudRecordCount={cloudRecordCount}
        t={t}
        onClose={() => setAuthModalOpen(false)}
        onSyncNow={handleManualSyncNow}
        onRefreshVerification={handleRefreshVerification}
        onNotify={showToast}
      />

      {/* Record Detail Modal */}
      {viewingRecord && (
        <RecordDetailModal
          record={viewingRecord}
          settings={settings}
          t={t}
          onClose={() => setViewingRecord(null)}
          onEdit={handleEditRecord}
          onDelete={(rec) => setDeleteTarget(rec)}
        />
      )}

      {/* Old Date Entry Saved Confirmation + Next Day / Today Prompt */}
      {oldDateSavedModal && (() => {
        const rec = oldDateSavedModal;
        const unitLabels = { h: t.units.h, m: t.units.m };
        const nextDate = addDaysToDateStr(rec.workDate, 1);
        const todayStr = getTodayDateStr();
        const recCompanyName = (rec.companyName || settings.companyName).trim();
        const recCompanyLocation = (rec.companyLocation || settings.companyLocation).trim();
        const dayTypeLabel =
          rec.dayType === 'weekly_off'
            ? t.dayTypes.weekly_off
            : rec.dayType === 'sick_leave'
            ? t.dayTypes.sick_leave
            : rec.dayType === 'personal_leave'
            ? t.dayTypes.personal_leave
            : t.dayTypes.work;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.entry.oldDateSavedTitle}
          >
            <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--regular-bg)', color: 'var(--regular-fg)' }}
                  >
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {t.entry.oldDateSavedTitle}
                    </h3>
                    <div className="text-xs font-mono-tabular font-semibold text-[var(--accent)]">
                      {formatDateDDMMYYYY(rec.workDate)} · {dayTypeLabel}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOldDateSavedModal(null);
                    setActiveTab('history');
                  }}
                  aria-label={t.history.closeBtn}
                  className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Saved Details Summary */}
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5 space-y-2 text-xs sm:text-sm">
                {(recCompanyName || recCompanyLocation) && (
                  <div className="text-xs font-medium text-[var(--text-secondary)]">
                    <span>{t.company.workplacePrefix}: </span>
                    {recCompanyName && (
                      <span className="font-semibold" style={{ color: 'var(--regular-fg)' }}>
                        {recCompanyName}
                      </span>
                    )}
                    {recCompanyName && recCompanyLocation && (
                      <span className="text-[var(--text-muted)]"> · </span>
                    )}
                    {recCompanyLocation && (
                      <span className="font-normal text-[var(--text-secondary)]">
                        {recCompanyLocation}
                      </span>
                    )}
                  </div>
                )}

                {rec.dayType === 'work' ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">
                        {t.history.colStartTime} – {t.history.colFinishTime}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                        {formatTimeDisplay(rec.startTime, settings.timeFormat)} –{' '}
                        {formatTimeDisplay(rec.finishTime, settings.timeFormat)}
                        {rec.crossesMidnight ? ` (${t.history.midnightBadge})` : ''}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--text-secondary)]">{t.entry.postTimeLabel}</span>
                      <span className="font-mono-tabular font-semibold text-right">
                        {rec.postTime.recorded ? (
                          <>
                            <span style={{ color: 'var(--regular-fg)' }}>
                              {formatTimeDisplay(rec.postTime.startTime, settings.timeFormat)}–
                              {formatTimeDisplay(rec.postTime.endTime, settings.timeFormat)}
                            </span>{' '}
                            <span className="font-normal text-[var(--text-primary)]">
                              ({rec.postTime.durationMinutes}
                              {t.units.m})
                            </span>
                          </>
                        ) : (
                          <>
                            <span style={{ color: 'var(--overtime-fg)' }}>
                              {t.history.notRecorded}
                            </span>{' '}
                            <span style={{ color: 'var(--regular-fg)' }}>
                              {t.history.notTakenOtSuffix}
                            </span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[var(--text-secondary)] shrink-0">
                        {t.history.colTeaBreaks}
                      </span>
                      <span className="font-mono-tabular font-semibold text-right">
                        {rec.teaBreaks.length === 0 ? (
                          <span style={{ color: 'var(--overtime-fg)' }}>
                            {t.history.teaBreakNotTakenLabel}
                          </span>
                        ) : (
                          <>
                            {rec.teaBreaks.map((b, idx) => (
                              <React.Fragment key={b.id}>
                                {idx > 0 && ', '}
                                {rec.teaBreaks.length > 1 && (
                                  <span className="text-[var(--text-secondary)]">#{idx + 1}: </span>
                                )}
                                <span style={{ color: 'var(--regular-fg)' }}>
                                  {formatTimeDisplay(b.startTime, settings.timeFormat)}–
                                  {formatTimeDisplay(b.endTime, settings.timeFormat)}
                                </span>
                              </React.Fragment>
                            ))}{' '}
                            <span className="font-normal text-[var(--text-primary)]">
                              ({rec.totalTeaBreakMinutes}
                              {t.units.m}
                              {settings.teaBreaksAreUnpaid ? ' Unpaid' : ''})
                            </span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-[var(--border-color)] grid grid-cols-3 gap-2 font-mono-tabular">
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {t.history.colRegularHours}
                        </div>
                        <div className="font-bold text-[var(--text-primary)]">
                          {formatMinutesToHoursMins(rec.regularMinutes, unitLabels)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {t.history.colOvertime}
                        </div>
                        <div
                          className="font-bold"
                          style={{
                            color:
                              rec.overtimeMinutes > 0
                                ? 'var(--regular-fg)'
                                : 'var(--text-primary)',
                          }}
                        >
                          {formatMinutesToHoursMins(rec.overtimeMinutes, unitLabels)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {t.history.colTotalHours}
                        </div>
                        <div
                          className="font-bold"
                          style={{
                            color:
                              rec.actualWorkingMinutes > 0
                                ? 'var(--overtime-fg)'
                                : 'var(--text-primary)',
                          }}
                        >
                          {formatMinutesToHoursMins(rec.actualWorkingMinutes, unitLabels)}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-sm font-semibold text-[var(--accent)]">{dayTypeLabel}</div>
                )}

                {rec.notes && (
                  <div className="pt-1 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold">{t.entry.notesLabel}:</span> {rec.notes}
                  </div>
                )}
              </div>

              {/* Next Day Prompt Question */}
              <div className="pt-1 space-y-3">
                <p className="text-sm font-semibold text-[var(--text-primary)] text-center">
                  {t.entry.oldDateNextQuestion}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const existing = records.find((r) => r.workDate === nextDate);
                      setOldDateSavedModal(null);
                      if (existing) {
                        handleEditRecord(existing);
                      } else {
                        handleStartNewEntry(nextDate);
                      }
                    }}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-xs sm:text-sm font-semibold cursor-pointer flex flex-col items-center justify-center leading-tight"
                  >
                    <span>{t.entry.oldDateYesNextDay}</span>
                    <span className="font-mono-tabular text-[11px] opacity-90">
                      {formatDateDDMMYYYY(nextDate)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const existing = records.find((r) => r.workDate === todayStr);
                      setOldDateSavedModal(null);
                      if (existing) {
                        handleEditRecord(existing);
                      } else {
                        handleStartNewEntry(todayStr);
                      }
                    }}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-xs sm:text-sm font-semibold cursor-pointer flex flex-col items-center justify-center leading-tight"
                  >
                    <span>{t.entry.oldDateNoToday}</span>
                    <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                      {formatDateDDMMYYYY(todayStr)}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger-fg)' }}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {t.history.confirmDeleteTitle}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {t.history.confirmDeleteMsg}{' '}
                  <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {formatDateDDMMYYYY(deleteTarget.workDate)}
                  </span>
                  ?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-color)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                {t.history.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--danger-fg)', color: '#ffffff' }}
              >
                {t.history.confirmDeleteBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 rounded-xl border px-4 py-3 shadow-lg flex items-center gap-2 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--regular-border)',
            color: 'var(--regular-fg)',
          }}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 4-Digit Screen PIN Lock Overlay */}
      {isScreenLocked && pinConfig.enabled && (
        <PinLockScreen
          t={t}
          onUnlock={() => setIsScreenLocked(false)}
          onForgotReset={() => void handleForgotPinReset()}
        />
      )}
    </div>
  );
}
