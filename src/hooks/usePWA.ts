import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export type SWUpdateStatus = 'idle' | 'ready' | 'checking' | 'update-available' | 'updated' | 'unsupported';

export function usePWAAutoUpdate() {
  const [swStatus, setSwStatus] = useState<SWUpdateStatus>('idle');
  const [offlineReady, setOfflineReady] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const lastCheckTsRef = useRef<number>(0);
  const reloadingRef = useRef<boolean>(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.location.protocol === 'file:' ||
      !('serviceWorker' in navigator)
    ) {
      setSwStatus('unsupported');
      return;
    }

    if (import.meta.env.DEV) {
      void (async () => {
        try {
          const regs = await navigator.serviceWorker.getRegistrations();
          let hadController = false;
          for (const reg of regs) {
            if (navigator.serviceWorker.controller) {
              hadController = true;
            }
            await reg.unregister();
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
          if (hadController && !sessionStorage.getItem('mwt_dev_sw_cleared')) {
            sessionStorage.setItem('mwt_dev_sw_cleared', '1');
            window.location.reload();
          }
        } catch {
          // ignore cleanup error
        }
      })();
      setSwStatus('unsupported');
      return;
    }

    let intervalId: number | undefined;
    let updateSW: ((reloadPage?: boolean) => Promise<void>) | undefined;

    const handleControllerChange = () => {
      if (reloadingRef.current) return;
      reloadingRef.current = true;
      setSwStatus('updated');
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    try {
      updateSW = registerSW({
        immediate: true,
        onOfflineReady() {
          setOfflineReady(true);
          setSwStatus('ready');
        },
        onNeedRefresh() {
          setSwStatus('update-available');
          if (updateSW) {
            void updateSW(true);
          }
        },
        onRegisteredSW(_swUrl, registration) {
          if (!registration) return;
          registrationRef.current = registration;
          setSwStatus((prev) => (prev === 'idle' ? 'ready' : prev));
          setLastCheckedAt(new Date().toLocaleTimeString());

          // Periodic hourly update check
          intervalId = window.setInterval(() => {
            if (navigator.onLine) {
              void registration.update();
              setLastCheckedAt(new Date().toLocaleTimeString());
            }
          }, 60 * 60 * 1000);
        },
        onRegisterError() {
          setSwStatus('unsupported');
        },
      });
    } catch {
      setSwStatus('unsupported');
    }

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return;
      const now = Date.now();
      if (now - lastCheckTsRef.current < 5 * 60 * 1000) return;
      lastCheckTsRef.current = now;
      if (registrationRef.current) {
        void registrationRef.current.update();
        setLastCheckedAt(new Date().toLocaleTimeString());
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (intervalId) window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  const checkForUpdate = useCallback(async () => {
    if (!registrationRef.current) {
      setSwStatus('unsupported');
      return false;
    }
    setSwStatus('checking');
    try {
      await registrationRef.current.update();
      setLastCheckedAt(new Date().toLocaleTimeString());
      if (registrationRef.current.waiting) {
        setSwStatus('update-available');
        registrationRef.current.waiting.postMessage({ type: 'SKIP_WAITING' });
        return true;
      }
      setSwStatus('ready');
      return false;
    } catch {
      setSwStatus('ready');
      return false;
    }
  }, []);

  return {
    swStatus,
    offlineReady,
    lastCheckedAt,
    checkForUpdate,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
