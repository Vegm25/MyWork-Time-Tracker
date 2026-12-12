import type {
  AppSettings,
  DayType,
  OvertimeMethod,
  PostTimeEntry,
  TeaBreakEntry,
  WorkRecord,
} from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  companyName: '',
  companyLocation: '',
  regularStartTime: '04:00',
  regularFinishTime: '11:30',
  regularWorkingMinutes: 420,
  regularPostStartTime: '09:00',
  regularPostFinishTime: '09:30',
  defaultPostTimeMinutes: 30,
  regularTeaBreakStartTime: '07:00',
  regularTeaBreakFinishTime: '07:18',
  overtimeMethod: 'actual',
  postTimeIsUnpaid: true,
  teaBreaksAreUnpaid: false,
  theme: 'gray',
  language: 'en',
  timeFormat: '12h',
  workDaysOfWeek: [1, 2, 3, 4, 5, 6],
};

export function isValidHHMM(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hh, mm] = value.split(':').map(Number);
  return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
}

export function isValidDateStr(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function parseTimeToMinutes(hhmm: string): number {
  if (!isValidHHMM(hhmm)) return 0;
  const [hh, mm] = hhmm.split(':').map(Number);
  return hh * 60 + mm;
}

export function minutesToHHMM(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function computeDurationMinutes(
  startHHMM: string,
  endHHMM: string,
  forceNextDay = false
): number {
  if (!isValidHHMM(startHHMM) || !isValidHHMM(endHHMM)) return 0;
  const start = parseTimeToMinutes(startHHMM);
  const end = parseTimeToMinutes(endHHMM);
  if (end < start || (forceNextDay && end <= start)) {
    return end + 1440 - start;
  }
  return end - start;
}

export function formatMinutesToHoursMins(
  minutes: number,
  labels: { h: string; m: string } = { h: 'h', m: 'm' }
): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hrs}${labels.h} ${String(mins).padStart(2, '0')}${labels.m}`;
}

export function formatMinutesVerbose(
  minutes: number,
  labels: { hours: string; minutes: string } = { hours: 'hrs', minutes: 'mins' }
): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hrs} ${labels.hours} ${mins} ${labels.minutes}`;
}

export function formatTimeDisplay(hhmm: string, format: '12h' | '24h' = '12h'): string {
  if (!isValidHHMM(hhmm)) return '--:--';
  const [hh, mm] = hhmm.split(':').map(Number);
  if (format === '24h') {
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }
  const period = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${String(hour12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

export function getTodayDateStr(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return getTodayDateStr(dt);
}

export function formatDateDDMMYYYY(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-');
  return `${d}-${m}-${y}`;
}

export function getWeekBounds(dateStr: string): { start: string; end: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const dayOfWeek = dt.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(y, m - 1, d + diffToMonday);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  return {
    start: getTodayDateStr(monday),
    end: getTodayDateStr(sunday),
  };
}

export function getMonthBounds(dateStr: string): { start: string; end: string } {
  const [y, m] = dateStr.split('-').map(Number);
  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0);
  return {
    start: getTodayDateStr(start),
    end: getTodayDateStr(end),
  };
}

export function getYearBounds(dateStr: string): { start: string; end: string } {
  const [y] = dateStr.split('-').map(Number);
  return {
    start: `${y}-01-01`,
    end: `${y}-12-31`,
  };
}

export function getScheduledDurationMinutes(settings: AppSettings): number {
  return computeDurationMinutes(settings.regularStartTime, settings.regularFinishTime);
}

export function formatCompanyDisplay(name?: string, location?: string): string {
  const n = (name || '').trim();
  const loc = (location || '').trim();
  if (n && loc) return `${n} · ${loc}`;
  return n || loc || '';
}

export interface WorkCalculationInput {
  dayType?: DayType;
  startTime: string;
  finishTime: string;
  crossesMidnight: boolean;
  postTime: PostTimeEntry;
  teaBreaks: TeaBreakEntry[];
}

export interface WorkCalculationResult {
  totalElapsedMinutes: number;
  postTimeDurationMinutes: number;
  totalTeaBreakMinutes: number;
  deductedPostMinutes: number;
  deductedTeaMinutes: number;
  untakenPostTimeOtMinutes: number;
  actualWorkingMinutes: number;
  regularMinutes: number;
  overtimeMinutes: number;
  calculationMethod: OvertimeMethod;
}

export function calculateWorkMetrics(
  input: WorkCalculationInput,
  settings: AppSettings
): WorkCalculationResult {
  const dayType = input.dayType || 'work';
  if (dayType !== 'work') {
    return {
      totalElapsedMinutes: 0,
      postTimeDurationMinutes: 0,
      totalTeaBreakMinutes: 0,
      deductedPostMinutes: 0,
      deductedTeaMinutes: 0,
      untakenPostTimeOtMinutes: 0,
      actualWorkingMinutes: 0,
      regularMinutes: 0,
      overtimeMinutes: 0,
      calculationMethod: settings.overtimeMethod,
    };
  }

  const totalElapsedMinutes = computeDurationMinutes(
    input.startTime,
    input.finishTime,
    input.crossesMidnight
  );

  const postTimeDurationMinutes = input.postTime.recorded
    ? computeDurationMinutes(input.postTime.startTime, input.postTime.endTime)
    : 0;

  const totalTeaBreakMinutes = input.teaBreaks.reduce((acc, b) => {
    return acc + computeDurationMinutes(b.startTime, b.endTime);
  }, 0);

  // Post Time is normally unpaid when taken; Tea Breaks are always unpaid
  const deductedPostMinutes =
    input.postTime.recorded && settings.postTimeIsUnpaid ? postTimeDurationMinutes : 0;
  const deductedTeaMinutes = settings.teaBreaksAreUnpaid ? totalTeaBreakMinutes : 0;

  // If Post Time is NOT taken on a workday, those 30 minutes were worked and count as overtime
  const untakenPostTimeOtMinutes = !input.postTime.recorded
    ? settings.defaultPostTimeMinutes
    : 0;

  const actualWorkingMinutes = Math.max(
    0,
    totalElapsedMinutes - deductedPostMinutes - deductedTeaMinutes
  );

  let regularMinutes = 0;
  let overtimeMinutes = 0;

  if (settings.overtimeMethod === 'actual') {
    overtimeMinutes = Math.max(0, actualWorkingMinutes - settings.regularWorkingMinutes);
    regularMinutes = Math.min(settings.regularWorkingMinutes, actualWorkingMinutes);
  } else {
    // Method B: Scheduled Finish Method
    const scheduledStart = parseTimeToMinutes(settings.regularStartTime);
    const scheduledFinishRaw = parseTimeToMinutes(settings.regularFinishTime);
    const scheduledFinishAbs =
      scheduledFinishRaw <= scheduledStart ? scheduledFinishRaw + 1440 : scheduledFinishRaw;

    const actualStartRaw = parseTimeToMinutes(input.startTime);
    const actualStartAligned =
      scheduledStart >= 720 && actualStartRaw < scheduledStart - 360
        ? actualStartRaw + 1440
        : actualStartRaw;

    const actualFinishAbs = actualStartAligned + totalElapsedMinutes;
    const overtimeBeyondFinish = Math.max(0, actualFinishAbs - scheduledFinishAbs);

    // Include untaken Post Time 30m in overtime (capped by actualWorkingMinutes)
    overtimeMinutes = Math.min(
      overtimeBeyondFinish + untakenPostTimeOtMinutes,
      actualWorkingMinutes
    );
    regularMinutes = Math.max(
      0,
      Math.min(settings.regularWorkingMinutes, actualWorkingMinutes - overtimeMinutes)
    );
  }

  return {
    totalElapsedMinutes,
    postTimeDurationMinutes,
    totalTeaBreakMinutes,
    deductedPostMinutes,
    deductedTeaMinutes,
    untakenPostTimeOtMinutes,
    actualWorkingMinutes,
    regularMinutes,
    overtimeMinutes,
    calculationMethod: settings.overtimeMethod,
  };
}

export function buildWorkRecord(
  params: {
    id: string;
    workDate: string;
    dayType?: DayType;
    companyName?: string;
    companyLocation?: string;
    startTime: string;
    finishTime: string;
    crossesMidnight: boolean;
    postTime: PostTimeEntry;
    teaBreaks: TeaBreakEntry[];
    notes: string;
    createdAt?: string;
  },
  settings: AppSettings
): WorkRecord {
  const dayType: DayType = params.dayType || 'work';
  const isWork = dayType === 'work';

  const normalizedBreaks: TeaBreakEntry[] = isWork
    ? params.teaBreaks.map((b) => ({
        ...b,
        durationMinutes: computeDurationMinutes(b.startTime, b.endTime),
      }))
    : [];

  const normalizedPostTime: PostTimeEntry = isWork
    ? {
        ...params.postTime,
        durationMinutes: params.postTime.recorded
          ? computeDurationMinutes(params.postTime.startTime, params.postTime.endTime)
          : 0,
      }
    : {
        recorded: false,
        date: params.workDate,
        startTime: settings.regularFinishTime,
        endTime: settings.regularFinishTime,
        durationMinutes: 0,
        completed: false,
      };

  const metrics = calculateWorkMetrics(
    {
      dayType,
      startTime: params.startTime,
      finishTime: params.finishTime,
      crossesMidnight: isWork ? params.crossesMidnight : false,
      postTime: normalizedPostTime,
      teaBreaks: normalizedBreaks,
    },
    settings
  );

  const nowIso = new Date().toISOString();

  return {
    id: params.id,
    workDate: params.workDate,
    dayType,
    companyName: (params.companyName ?? settings.companyName).trim(),
    companyLocation: (params.companyLocation ?? settings.companyLocation).trim(),
    startTime: isWork ? params.startTime : '00:00',
    finishTime: isWork ? params.finishTime : '00:00',
    crossesMidnight: isWork ? params.crossesMidnight : false,
    totalElapsedMinutes: metrics.totalElapsedMinutes,
    postTime: normalizedPostTime,
    teaBreaks: normalizedBreaks,
    totalTeaBreakMinutes: metrics.totalTeaBreakMinutes,
    actualWorkingMinutes: metrics.actualWorkingMinutes,
    regularMinutes: metrics.regularMinutes,
    overtimeMinutes: metrics.overtimeMinutes,
    untakenPostTimeOtMinutes: metrics.untakenPostTimeOtMinutes,
    calculationMethod: metrics.calculationMethod,
    notes: params.notes.trim(),
    createdAt: params.createdAt || nowIso,
    updatedAt: nowIso,
  };
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mwt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
