import type { AppSettings, BackupPayload, DayType, WorkRecord } from '../types';
import {
  DEFAULT_SETTINGS,
  computeDurationMinutes,
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
  isValidDateStr,
  isValidHHMM,
} from './timeCalc';

const STORAGE_KEY = 'my_work_time_tracker_v1';
const CURRENT_SCHEMA_VERSION = 4;
const LEGACY_RECORDS_KEY = 'mwt_records';
const LEGACY_SETTINGS_KEY = 'mwt_settings';

export interface StoredAppState {
  schemaVersion: number;
  settings: AppSettings;
  records: WorkRecord[];
}

export function sanitizeSettings(raw: unknown, schemaVersion = CURRENT_SCHEMA_VERSION): AppSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const s = raw as Partial<AppSettings>;
  // Enforce unpaid Post Time on v1->v2 and Paid Tea Breaks on schema < v4
  const enforcePaidTea =
    schemaVersion < 4
      ? false
      : typeof s.teaBreaksAreUnpaid === 'boolean'
      ? s.teaBreaksAreUnpaid
      : false;
  const enforceUnpaidPost =
    schemaVersion < 2
      ? true
      : typeof s.postTimeIsUnpaid === 'boolean'
      ? s.postTimeIsUnpaid
      : true;

  const rawPostStart =
    typeof s.regularPostStartTime === 'string' && isValidHHMM(s.regularPostStartTime)
      ? s.regularPostStartTime
      : DEFAULT_SETTINGS.regularPostStartTime;
  const rawPostFinish =
    typeof s.regularPostFinishTime === 'string' && isValidHHMM(s.regularPostFinishTime)
      ? s.regularPostFinishTime
      : DEFAULT_SETTINGS.regularPostFinishTime;
  const isLegacyPlaceholderPost =
    schemaVersion < 3 && rawPostStart === '11:00' && rawPostFinish === '11:30';

  const rawTeaStart =
    typeof s.regularTeaBreakStartTime === 'string' && isValidHHMM(s.regularTeaBreakStartTime)
      ? s.regularTeaBreakStartTime
      : DEFAULT_SETTINGS.regularTeaBreakStartTime;
  const rawTeaFinish =
    typeof s.regularTeaBreakFinishTime === 'string' && isValidHHMM(s.regularTeaBreakFinishTime)
      ? s.regularTeaBreakFinishTime
      : DEFAULT_SETTINGS.regularTeaBreakFinishTime;
  const isLegacyPlaceholderTea =
    schemaVersion < 3 && rawTeaStart === '07:15' && rawTeaFinish === '07:30';

  return {
    companyName: typeof s.companyName === 'string' ? s.companyName : DEFAULT_SETTINGS.companyName,
    companyLocation:
      typeof s.companyLocation === 'string' ? s.companyLocation : DEFAULT_SETTINGS.companyLocation,
    regularStartTime:
      typeof s.regularStartTime === 'string' && isValidHHMM(s.regularStartTime)
        ? s.regularStartTime
        : DEFAULT_SETTINGS.regularStartTime,
    regularFinishTime:
      typeof s.regularFinishTime === 'string' && isValidHHMM(s.regularFinishTime)
        ? s.regularFinishTime
        : DEFAULT_SETTINGS.regularFinishTime,
    regularWorkingMinutes:
      typeof s.regularWorkingMinutes === 'number' &&
      Number.isFinite(s.regularWorkingMinutes) &&
      s.regularWorkingMinutes >= 60 &&
      s.regularWorkingMinutes <= 1440
        ? Math.round(s.regularWorkingMinutes)
        : DEFAULT_SETTINGS.regularWorkingMinutes,
    regularPostStartTime: isLegacyPlaceholderPost
      ? DEFAULT_SETTINGS.regularPostStartTime
      : rawPostStart,
    regularPostFinishTime: isLegacyPlaceholderPost
      ? DEFAULT_SETTINGS.regularPostFinishTime
      : rawPostFinish,
    defaultPostTimeMinutes:
      typeof s.defaultPostTimeMinutes === 'number' &&
      Number.isFinite(s.defaultPostTimeMinutes) &&
      s.defaultPostTimeMinutes >= 0 &&
      s.defaultPostTimeMinutes <= 240
        ? Math.round(s.defaultPostTimeMinutes)
        : DEFAULT_SETTINGS.defaultPostTimeMinutes,
    regularTeaBreakStartTime: isLegacyPlaceholderTea
      ? DEFAULT_SETTINGS.regularTeaBreakStartTime
      : rawTeaStart,
    regularTeaBreakFinishTime: isLegacyPlaceholderTea
      ? DEFAULT_SETTINGS.regularTeaBreakFinishTime
      : rawTeaFinish,
    overtimeMethod:
      s.overtimeMethod === 'scheduled_finish' || s.overtimeMethod === 'actual'
        ? s.overtimeMethod
        : DEFAULT_SETTINGS.overtimeMethod,
    postTimeIsUnpaid: enforceUnpaidPost,
    teaBreaksAreUnpaid: enforcePaidTea,
    theme:
      s.theme === 'gray' ||
      s.theme === 'dark' ||
      s.theme === 'dark-green' ||
      s.theme === 'dark-blue'
        ? s.theme
        : DEFAULT_SETTINGS.theme,
    language:
      s.language === 'en' || s.language === 'ta' || s.language === 'fr'
        ? s.language
        : DEFAULT_SETTINGS.language,
    timeFormat:
      s.timeFormat === '12h' || s.timeFormat === '24h'
        ? s.timeFormat
        : DEFAULT_SETTINGS.timeFormat,
    workDaysOfWeek: Array.isArray(s.workDaysOfWeek)
      ? s.workDaysOfWeek.filter((d) => typeof d === 'number' && d >= 0 && d <= 6)
      : [...DEFAULT_SETTINGS.workDaysOfWeek],
  };
}

function isValidDayType(val: unknown): val is DayType {
  return (
    val === 'work' ||
    val === 'weekly_off' ||
    val === 'sick_leave' ||
    val === 'personal_leave'
  );
}

export function validateWorkRecord(raw: unknown): WorkRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<WorkRecord>;
  if (typeof r.workDate !== 'string' || !isValidDateStr(r.workDate)) return null;

  const dayType: DayType = isValidDayType(r.dayType) ? r.dayType : 'work';
  const startTime =
    typeof r.startTime === 'string' && isValidHHMM(r.startTime) ? r.startTime : '00:00';
  const finishTime =
    typeof r.finishTime === 'string' && isValidHHMM(r.finishTime) ? r.finishTime : '00:00';

  if (dayType === 'work' && (!isValidHHMM(r.startTime || '') || !isValidHHMM(r.finishTime || ''))) {
    return null;
  }

  const crossesMidnight = dayType === 'work' ? Boolean(r.crossesMidnight) : false;
  const totalElapsedMinutes =
    dayType !== 'work'
      ? 0
      : typeof r.totalElapsedMinutes === 'number' && r.totalElapsedMinutes >= 0
      ? Math.round(r.totalElapsedMinutes)
      : computeDurationMinutes(startTime, finishTime, crossesMidnight);

  const rawPost = r.postTime;
  const postTime =
    dayType === 'work' && rawPost && typeof rawPost === 'object'
      ? {
          recorded: Boolean(rawPost.recorded),
          date:
            typeof rawPost.date === 'string' && isValidDateStr(rawPost.date)
              ? rawPost.date
              : r.workDate,
          startTime:
            typeof rawPost.startTime === 'string' && isValidHHMM(rawPost.startTime)
              ? rawPost.startTime
              : '09:00',
          endTime:
            typeof rawPost.endTime === 'string' && isValidHHMM(rawPost.endTime)
              ? rawPost.endTime
              : '09:30',
          durationMinutes:
            typeof rawPost.durationMinutes === 'number' && rawPost.durationMinutes >= 0
              ? Math.round(rawPost.durationMinutes)
              : 0,
          completed: Boolean(rawPost.completed),
        }
      : {
          recorded: false,
          date: r.workDate,
          startTime: '09:00',
          endTime: '09:30',
          durationMinutes: 0,
          completed: false,
        };

  const teaBreaks =
    dayType === 'work' && Array.isArray(r.teaBreaks)
      ? r.teaBreaks
          .filter(
            (b) =>
              b &&
              typeof b === 'object' &&
              typeof b.startTime === 'string' &&
              isValidHHMM(b.startTime) &&
              typeof b.endTime === 'string' &&
              isValidHHMM(b.endTime)
          )
          .map((b, idx) => ({
            id: typeof b.id === 'string' && b.id ? b.id : `tb_${idx}_${r.workDate}`,
            startTime: b.startTime,
            endTime: b.endTime,
            durationMinutes:
              typeof b.durationMinutes === 'number' && b.durationMinutes >= 0
                ? Math.round(b.durationMinutes)
                : computeDurationMinutes(b.startTime, b.endTime),
            notes: typeof b.notes === 'string' ? b.notes : '',
          }))
      : [];

  const totalTeaBreakMinutes = teaBreaks.reduce((sum, b) => sum + b.durationMinutes, 0);
  const regularMinutes =
    dayType === 'work' && typeof r.regularMinutes === 'number' && r.regularMinutes >= 0
      ? Math.round(r.regularMinutes)
      : 0;
  const overtimeMinutes =
    dayType === 'work' && typeof r.overtimeMinutes === 'number' && r.overtimeMinutes >= 0
      ? Math.round(r.overtimeMinutes)
      : 0;
  const actualWorkingMinutes =
    dayType !== 'work'
      ? 0
      : typeof r.actualWorkingMinutes === 'number' && r.actualWorkingMinutes >= 0
      ? Math.round(r.actualWorkingMinutes)
      : regularMinutes + overtimeMinutes;
  const untakenPostTimeOtMinutes =
    dayType === 'work' &&
    typeof r.untakenPostTimeOtMinutes === 'number' &&
    r.untakenPostTimeOtMinutes >= 0
      ? Math.round(r.untakenPostTimeOtMinutes)
      : 0;

  return {
    id: typeof r.id === 'string' && r.id ? r.id : `rec_${r.workDate}`,
    workDate: r.workDate,
    dayType,
    companyName: typeof r.companyName === 'string' ? r.companyName : '',
    companyLocation: typeof r.companyLocation === 'string' ? r.companyLocation : '',
    startTime,
    finishTime,
    crossesMidnight,
    totalElapsedMinutes,
    postTime,
    teaBreaks,
    totalTeaBreakMinutes,
    actualWorkingMinutes,
    regularMinutes,
    overtimeMinutes,
    untakenPostTimeOtMinutes,
    calculationMethod:
      r.calculationMethod === 'scheduled_finish' ? 'scheduled_finish' : 'actual',
    notes: typeof r.notes === 'string' ? r.notes : '',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
  };
}

export function deduplicateRecordsByDate(records: WorkRecord[]): WorkRecord[] {
  const byDate = new Map<string, WorkRecord>();
  for (const rec of records) {
    const existing = byDate.get(rec.workDate);
    if (!existing || rec.updatedAt > existing.updatedAt) {
      byDate.set(rec.workDate, rec);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => b.workDate.localeCompare(a.workDate));
}

export function loadStoredState(): StoredAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredAppState>;
      const storedVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;
      const settings = sanitizeSettings(parsed.settings, storedVersion);
      const validRecords = Array.isArray(parsed.records)
        ? parsed.records.map(validateWorkRecord).filter((x): x is WorkRecord => x !== null)
        : [];
      return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        settings,
        records: deduplicateRecordsByDate(validRecords),
      };
    }

    const legacyRecordsRaw = localStorage.getItem(LEGACY_RECORDS_KEY);
    const legacySettingsRaw = localStorage.getItem(LEGACY_SETTINGS_KEY);
    if (legacyRecordsRaw || legacySettingsRaw) {
      const settings = legacySettingsRaw
        ? sanitizeSettings(JSON.parse(legacySettingsRaw), 1)
        : { ...DEFAULT_SETTINGS };
      const parsedRecs = legacyRecordsRaw ? JSON.parse(legacyRecordsRaw) : [];
      const validRecords = Array.isArray(parsedRecs)
        ? parsedRecs.map(validateWorkRecord).filter((x): x is WorkRecord => x !== null)
        : [];
      return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        settings,
        records: deduplicateRecordsByDate(validRecords),
      };
    }
  } catch {
    // Fall back safely without throwing
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    records: [],
  };
}

export function saveStoredState(state: StoredAppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function validateBackupPayload(raw: unknown): {
  valid: boolean;
  payload?: BackupPayload;
  error?: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'INVALID_JSON_OBJECT' };
  }
  const obj = raw as Partial<BackupPayload>;
  if (!Array.isArray(obj.records)) {
    return { valid: false, error: 'MISSING_RECORDS_ARRAY' };
  }

  const validRecords: WorkRecord[] = [];
  for (let i = 0; i < obj.records.length; i++) {
    const validated = validateWorkRecord(obj.records[i]);
    if (!validated) {
      return { valid: false, error: `INVALID_RECORD_AT_${i}` };
    }
    validRecords.push(validated);
  }

  const sv = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 1;
  const settings = sanitizeSettings(obj.settings, sv);

  return {
    valid: true,
    payload: {
      app: typeof obj.app === 'string' ? obj.app : 'MyWorkTimeTracker',
      version: typeof obj.version === 'string' ? obj.version : '1.0',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      settings,
      records: deduplicateRecordsByDate(validRecords),
    },
  };
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function generateCsvContent(
  records: WorkRecord[],
  timeFormat: '12h' | '24h',
  defaultCompanyName = '',
  defaultCompanyLocation = ''
): string {
  const headers = [
    'Date',
    'Day Type',
    'Company / Work Name',
    'Location',
    'Start Time',
    'Finish Time',
    'Crosses Midnight',
    'Total Elapsed',
    'Post Time Status',
    'Post Time Date',
    'Post Time Start',
    'Post Time End',
    'Post Time Duration',
    'Post Time Completed',
    'Tea Breaks Count',
    'Tea Break Details',
    'Tea Break Total (Paid)',
    'Regular Hours',
    'Overtime Hours',
    'Total Working Hours',
    'Overtime Method',
    'Notes',
  ];

  const rows = records.map((r) => {
    const isWork = r.dayType === 'work';
    const companyName = r.companyName || defaultCompanyName;
    const companyLocation = r.companyLocation || defaultCompanyLocation;
    const teaDetails = !isWork
      ? ''
      : r.teaBreaks.length > 0
      ? r.teaBreaks
          .map(
            (b, idx) =>
              `${r.teaBreaks.length > 1 ? `#${idx + 1}: ` : ''}${formatTimeDisplay(
                b.startTime,
                timeFormat
              )}-${formatTimeDisplay(b.endTime, timeFormat)} (${b.durationMinutes}m${
                b.notes ? ` - ${b.notes}` : ''
              })`
          )
          .join('; ')
      : 'Not Taken';

    const postStatus = !isWork
      ? 'N/A'
      : r.postTime.recorded
      ? 'Taken (Unpaid)'
      : `Not Taken (+${r.untakenPostTimeOtMinutes || 30}m OT)`;

    return [
      formatDateDDMMYYYY(r.workDate),
      r.dayType,
      companyName || formatCompanyDisplay(companyName, companyLocation),
      companyLocation,
      isWork ? formatTimeDisplay(r.startTime, timeFormat) : '-',
      isWork ? formatTimeDisplay(r.finishTime, timeFormat) : '-',
      isWork && r.crossesMidnight ? 'Yes' : 'No',
      isWork ? formatMinutesToHoursMins(r.totalElapsedMinutes) : '0h 00m',
      postStatus,
      isWork && r.postTime.recorded ? formatDateDDMMYYYY(r.postTime.date) : '',
      isWork && r.postTime.recorded ? formatTimeDisplay(r.postTime.startTime, timeFormat) : '',
      isWork && r.postTime.recorded ? formatTimeDisplay(r.postTime.endTime, timeFormat) : '',
      isWork && r.postTime.recorded ? `${r.postTime.durationMinutes}m` : '0m',
      isWork && r.postTime.recorded ? (r.postTime.completed ? 'Yes' : 'No') : 'No',
      isWork ? r.teaBreaks.length : 0,
      teaDetails,
      isWork ? `${r.totalTeaBreakMinutes}m (Paid)` : '0m',
      formatMinutesToHoursMins(r.regularMinutes),
      formatMinutesToHoursMins(r.overtimeMinutes),
      formatMinutesToHoursMins(r.actualWorkingMinutes),
      r.calculationMethod === 'actual' ? 'Actual Working Hours' : 'Scheduled Finish',
      r.notes,
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
