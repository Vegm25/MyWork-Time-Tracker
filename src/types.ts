export type ThemeMode = 'gray' | 'dark' | 'dark-green' | 'dark-blue';
export type LanguageCode = 'en' | 'ta' | 'fr';
export type OvertimeMethod = 'actual' | 'scheduled_finish';
export type TimeFormat = '12h' | '24h';
export type DayType = 'work' | 'weekly_off' | 'sick_leave' | 'personal_leave';

export interface TeaBreakEntry {
  id: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  durationMinutes: number;
  notes: string;
}

export interface PostTimeEntry {
  recorded: boolean; // true = Post Time taken (unpaid/excluded); false = Not taken (+30m OT)
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  durationMinutes: number;
  completed: boolean;
}

export interface WorkRecord {
  id: string;
  workDate: string; // YYYY-MM-DD (unique per day)
  dayType: DayType;
  companyName?: string;
  companyLocation?: string;
  startTime: string; // HH:MM
  finishTime: string; // HH:MM
  crossesMidnight: boolean;
  totalElapsedMinutes: number;
  postTime: PostTimeEntry;
  teaBreaks: TeaBreakEntry[];
  totalTeaBreakMinutes: number;
  actualWorkingMinutes: number;
  regularMinutes: number;
  overtimeMinutes: number;
  untakenPostTimeOtMinutes: number;
  calculationMethod: OvertimeMethod;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  companyName: string;
  companyLocation: string;
  regularStartTime: string; // default "04:00"
  regularFinishTime: string; // default "11:30"
  regularWorkingMinutes: number; // default 420 (7h 00m)
  regularPostStartTime: string; // default "11:00"
  regularPostFinishTime: string; // default "11:30"
  defaultPostTimeMinutes: number; // default 30
  regularTeaBreakStartTime: string; // default "07:15"
  regularTeaBreakFinishTime: string; // default "07:30"
  overtimeMethod: OvertimeMethod; // 'actual' | 'scheduled_finish'
  postTimeIsUnpaid: boolean; // default true
  teaBreaksAreUnpaid: boolean; // default true (always unpaid)
  theme: ThemeMode;
  language: LanguageCode;
  timeFormat: TimeFormat;
  workDaysOfWeek: number[]; // 0=Sun..6=Sat
}

export interface BackupPayload {
  app: string;
  version: string;
  schemaVersion: number;
  exportedAt: string;
  settings: AppSettings;
  records: WorkRecord[];
}

export interface EncryptedBackupEnvelope {
  format: 'MWT_ENCRYPTED_BACKUP_V1';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-256-GCM';
  salt: string;
  iv: string;
  ciphertext: string;
}

export type AppTab =
  | 'dashboard'
  | 'calendar'
  | 'entry'
  | 'history'
  | 'reports'
  | 'settings';
