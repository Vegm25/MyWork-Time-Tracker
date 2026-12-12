export const PIN_STORAGE_KEY = 'myworktime_pin_lock_v1';

export interface PinLockConfig {
  enabled: boolean;
  pinHash: string;
  salt: string;
  lockOnBackground: boolean;
}

const DEFAULT_PIN_CONFIG: PinLockConfig = {
  enabled: false,
  pinHash: '',
  salt: '',
  lockOnBackground: true,
};

function generateSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPinWithSalt(pin: string, salt: string): Promise<string> {
  const input = `${salt}:${pin}:myworktime_pin_v1`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for restricted non-secure origins
  let h1 = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h1 ^= input.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fb_${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function isValidFourDigitPin(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}

export function loadPinLockConfig(): PinLockConfig {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PIN_CONFIG };
    const parsed = JSON.parse(raw) as Partial<PinLockConfig>;
    if (
      typeof parsed.enabled === 'boolean' &&
      typeof parsed.pinHash === 'string' &&
      typeof parsed.salt === 'string'
    ) {
      return {
        enabled: parsed.enabled && parsed.pinHash.length > 0,
        pinHash: parsed.pinHash,
        salt: parsed.salt,
        lockOnBackground:
          typeof parsed.lockOnBackground === 'boolean' ? parsed.lockOnBackground : true,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { ...DEFAULT_PIN_CONFIG };
}

export function savePinLockConfig(cfg: PinLockConfig): void {
  try {
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage write errors
  }
}

export async function setFourDigitPin(
  pin: string,
  lockOnBackground = true
): Promise<PinLockConfig> {
  const salt = generateSalt();
  const pinHash = await hashPinWithSalt(pin, salt);
  const cfg: PinLockConfig = {
    enabled: true,
    pinHash,
    salt,
    lockOnBackground,
  };
  savePinLockConfig(cfg);
  return cfg;
}

export async function verifyFourDigitPin(pin: string): Promise<boolean> {
  const cfg = loadPinLockConfig();
  if (!cfg.enabled || !cfg.pinHash) return true;
  if (!isValidFourDigitPin(pin)) return false;
  const computed = await hashPinWithSalt(pin, cfg.salt);
  return computed === cfg.pinHash;
}

export function clearFourDigitPin(): PinLockConfig {
  const cfg = { ...DEFAULT_PIN_CONFIG };
  savePinLockConfig(cfg);
  return cfg;
}
