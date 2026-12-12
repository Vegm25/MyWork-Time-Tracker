import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Building2,
  Clock,
  Coffee,
  CheckCircle2,
  Moon,
  Plus,
  CalendarDays,
} from 'lucide-react';
import type { AppSettings, WorkRecord } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  addDaysToDateStr,
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
  getTodayDateStr,
  getWeekBounds,
} from '../utils/timeCalc';

interface CalendarViewProps {
  records: WorkRecord[];
  settings: AppSettings;
  t: TranslationDict;
  onSelectDate: (dateStr: string, existingRecord?: WorkRecord) => void;
}

type CalendarMode = 'month' | 'week';

export const CalendarView: React.FC<CalendarViewProps> = ({
  records,
  settings,
  t,
  onSelectDate,
}) => {
  const todayStr = getTodayDateStr();
  const [viewMode, setViewMode] = useState<CalendarMode>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'week' : 'month'
  );

  const [cursor, setCursor] = useState(() => {
    const [y, m] = todayStr.split('-').map(Number);
    return { year: y, month: m - 1 };
  });

  const [weekAnchor, setWeekAnchor] = useState<string>(() => getWeekBounds(todayStr).start);

  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);

  const cancelLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  };

  useEffect(() => {
    return () => cancelLongPress();
  }, []);

  const getWeeklyRecordPressHandlers = (dateStr: string, rec: WorkRecord) => {
    return {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        cancelLongPress();
        longPressTriggeredRef.current = false;
        longPressOriginRef.current = { x: e.clientX, y: e.clientY };
        longPressTimerRef.current = window.setTimeout(() => {
          longPressTimerRef.current = null;
          longPressOriginRef.current = null;
          longPressTriggeredRef.current = true;
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try {
              navigator.vibrate(20);
            } catch {
              // ignore haptic errors
            }
          }
          onSelectDate(dateStr, rec);
        }, 400);
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (longPressTimerRef.current === null || !longPressOriginRef.current) return;
        const dx = e.clientX - longPressOriginRef.current.x;
        const dy = e.clientY - longPressOriginRef.current.y;
        if (Math.hypot(dx, dy) > 16) {
          cancelLongPress();
        }
      },
      onPointerUp: cancelLongPress,
      onPointerCancel: cancelLongPress,
      onPointerLeave: cancelLongPress,
      onContextMenu: (e: React.MouseEvent<HTMLElement>) => {
        e.preventDefault();
        cancelLongPress();
        if (!longPressTriggeredRef.current) {
          longPressTriggeredRef.current = true;
          onSelectDate(dateStr, rec);
        }
      },
    };
  };

  const unitLabels = { h: t.units.h, m: t.units.m };
  const companyDisplay = formatCompanyDisplay(settings.companyName, settings.companyLocation);
  const locale = settings.language === 'fr' ? 'fr-FR' : 'en-US';

  const recordsByDate = useMemo(() => {
    const map = new Map<string, WorkRecord>();
    for (const r of records) {
      map.set(r.workDate, r);
    }
    return map;
  }, [records]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(cursor.year, cursor.month, 1);
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    // Monday=0 .. Sunday=6
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: Array<{
      dateStr: string;
      dayNum: number;
      shortMonth: string;
      dayOfWeek: number;
      isCurrentMonth: boolean;
    }> = [];

    const fmtShortMonth = (dt: Date) =>
      new Intl.DateTimeFormat(locale, { month: 'short' }).format(dt);

    // Leading days from previous month (no empty boxes)
    for (let i = startOffset - 1; i >= 0; i--) {
      const dt = new Date(cursor.year, cursor.month, -i);
      const y = dt.getFullYear();
      const m = dt.getMonth() + 1;
      const d = dt.getDate();
      cells.push({
        dateStr: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
        shortMonth: fmtShortMonth(dt),
        dayOfWeek: dt.getDay(),
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(cursor.year, cursor.month, d);
      const dateStr = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;
      cells.push({
        dateStr,
        dayNum: d,
        shortMonth: fmtShortMonth(dt),
        dayOfWeek: dt.getDay(),
        isCurrentMonth: true,
      });
    }

    // Trailing days from next month (no empty boxes)
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const dt = new Date(cursor.year, cursor.month + 1, nextDay);
      const y = dt.getFullYear();
      const m = dt.getMonth() + 1;
      const d = dt.getDate();
      cells.push({
        dateStr: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
        shortMonth: fmtShortMonth(dt),
        dayOfWeek: dt.getDay(),
        isCurrentMonth: false,
      });
      nextDay += 1;
    }

    return cells;
  }, [cursor, locale]);

  const weekDays = useMemo(() => {
    const start = getWeekBounds(weekAnchor).start;
    return Array.from({ length: 7 }, (_, i) => {
      const dateStr = addDaysToDateStr(start, i);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return {
        dateStr,
        dayNum: String(d).padStart(2, '0'),
        shortMonth: new Intl.DateTimeFormat(locale, { month: 'short' }).format(dt),
        dayOfWeek: dt.getDay(),
        weekdayLabel: t.calendar.weekdaysShort[i] || '',
        formattedDate: formatDateDDMMYYYY(dateStr),
      };
    });
  }, [weekAnchor, locale, t.calendar.weekdaysShort]);

  const weekStats = useMemo(() => {
    let workingDays = 0;
    let leaveDays = 0;
    let regularMins = 0;
    let overtimeMins = 0;
    let actualMins = 0;
    let teaMins = 0;
    let postMins = 0;

    for (const day of weekDays) {
      const rec = recordsByDate.get(day.dateStr);
      if (!rec) continue;
      if (rec.dayType === 'work') {
        workingDays += 1;
        regularMins += rec.regularMinutes;
        overtimeMins += rec.overtimeMinutes;
        actualMins += rec.actualWorkingMinutes;
        teaMins += rec.totalTeaBreakMinutes;
        if (rec.postTime.recorded) {
          postMins += rec.postTime.durationMinutes;
        }
      } else {
        leaveDays += 1;
      }
    }

    return {
      workingDays,
      leaveDays,
      regularMins,
      overtimeMins,
      actualMins,
      teaMins,
      postMins,
    };
  }, [weekDays, recordsByDate]);

  const monthTitle = useMemo(() => {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
      new Date(cursor.year, cursor.month, 1)
    );
  }, [cursor, locale]);

  const weekRangeTitle = useMemo(() => {
    const first = weekDays[0];
    const last = weekDays[6];
    const fmt = (dStr: string) => {
      const [y, m, d] = dStr.split('-').map(Number);
      return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short' }).format(
        new Date(y, m - 1, d)
      );
    };
    const [endYear] = last.dateStr.split('-');
    return `${fmt(first.dateStr)} – ${fmt(last.dateStr)} ${endYear}`;
  }, [weekDays, locale]);

  const goPrev = () => {
    if (viewMode === 'week') {
      setWeekAnchor((prev) => addDaysToDateStr(prev, -7));
    } else {
      setCursor((prev) =>
        prev.month === 0
          ? { year: prev.year - 1, month: 11 }
          : { year: prev.year, month: prev.month - 1 }
      );
    }
  };

  const goNext = () => {
    if (viewMode === 'week') {
      setWeekAnchor((prev) => addDaysToDateStr(prev, 7));
    } else {
      setCursor((prev) =>
        prev.month === 11
          ? { year: prev.year + 1, month: 0 }
          : { year: prev.year, month: prev.month + 1 }
      );
    }
  };

  const goToday = () => {
    const [y, m] = todayStr.split('-').map(Number);
    setCursor({ year: y, month: m - 1 });
    setWeekAnchor(getWeekBounds(todayStr).start);
  };

  const switchMode = (mode: CalendarMode) => {
    if (mode === 'week' && viewMode !== 'week') {
      const [ty, tm] = todayStr.split('-').map(Number);
      if (cursor.year === ty && cursor.month === tm - 1) {
        setWeekAnchor(getWeekBounds(todayStr).start);
      } else {
        const firstOfViewedMonth = `${cursor.year}-${String(cursor.month + 1).padStart(
          2,
          '0'
        )}-01`;
        setWeekAnchor(getWeekBounds(firstOfViewedMonth).start);
      }
    } else if (mode === 'month' && viewMode !== 'month') {
      const [wy, wm] = weekAnchor.split('-').map(Number);
      setCursor({ year: wy, month: wm - 1 });
    }
    setViewMode(mode);
  };

  const getLeaveLabel = (rec: WorkRecord, short = false): string => {
    if (rec.dayType === 'weekly_off') return short ? t.dayTypes.offShort : t.dayTypes.weekly_off;
    if (rec.dayType === 'sick_leave') return short ? t.dayTypes.sickShort : t.dayTypes.sick_leave;
    return short ? t.dayTypes.leaveShort : t.dayTypes.personal_leave;
  };

  return (
    <div className="space-y-6">
      {/* Top Header + Mode Toggle + Navigation */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-[var(--border-color)] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {viewMode === 'week' ? t.calendar.weekTitle : t.calendar.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{t.calendar.subtitle}</p>
          {companyDisplay && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {t.company.workplacePrefix}: {companyDisplay}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month / Week Segmented Control */}
          <div
            role="group"
            aria-label="Calendar view mode"
            className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-1"
          >
            <button
              type="button"
              onClick={() => switchMode('month')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.calendar.monthViewBtn}
            </button>
            <button
              type="button"
              onClick={() => switchMode('week')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'week'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.calendar.weekViewBtn}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label={viewMode === 'week' ? t.calendar.prevWeek : t.calendar.prevMonth}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="min-w-[165px] text-center font-semibold text-sm sm:text-base text-[var(--text-primary)] capitalize font-mono-tabular">
              {viewMode === 'week' ? weekRangeTitle : monthTitle}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label={viewMode === 'week' ? t.calendar.nextWeek : t.calendar.nextMonth}
              className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goToday}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
            >
              {t.calendar.todayBtn}
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-secondary)]">
        <div className="inline-flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded border inline-block"
            style={{ backgroundColor: 'var(--overtime-bg)', borderColor: 'var(--overtime-border)' }}
          />
          <span>{t.calendar.legendWorkingOvertime}</span>
        </div>
        <div className="inline-flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded border inline-block"
            style={{ backgroundColor: 'var(--regular-bg)', borderColor: 'var(--regular-border)' }}
          />
          <span>{t.calendar.legendWorkingNormal}</span>
        </div>
        <div className="inline-flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded border border-[var(--border-color)] inline-block"
            style={{ backgroundColor: 'var(--accent-soft)' }}
          />
          <span>{t.calendar.legendLeaveOrOff}</span>
        </div>
        <div className="inline-flex items-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded border inline-block"
            style={{ backgroundColor: 'var(--danger-bg)', borderColor: 'var(--danger-border)' }}
          />
          <span>{t.calendar.legendMissingRecord}</span>
        </div>
        <div className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded border border-[var(--border-color)] bg-[var(--bg-canvas)] inline-block" />
          <span>{t.calendar.legendFutureOrOff}</span>
        </div>
      </div>

      {viewMode === 'month' ? (
        /* Monthly Calendar Grid (No empty boxes: adjacent month dates shown subtly) */
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[var(--border-color)] bg-[var(--bg-surface-muted)]">
            {t.calendar.weekdaysShort.map((wd) => (
              <div
                key={wd}
                className="py-2.5 px-1 text-center text-xs font-semibold text-[var(--text-secondary)]"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-[var(--border-color)]">
            {calendarCells.map((cell) => {
              const rec = recordsByDate.get(cell.dateStr);
              const isPast = cell.dateStr < todayStr;
              const isToday = cell.dateStr === todayStr;
              const isScheduledWorkday = settings.workDaysOfWeek.includes(cell.dayOfWeek);
              const isMissing = !rec && isPast && isScheduledWorkday && cell.isCurrentMonth;

              let cellBg = cell.isCurrentMonth ? 'var(--bg-surface)' : 'var(--bg-canvas)';
              if (rec) {
                if (rec.dayType !== 'work') {
                  cellBg = 'var(--accent-soft)';
                } else {
                  cellBg = rec.overtimeMinutes > 0 ? 'var(--overtime-bg)' : 'var(--regular-bg)';
                }
              } else if (isMissing) {
                cellBg = 'var(--danger-bg)';
              }

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => onSelectDate(cell.dateStr, rec)}
                  style={{ backgroundColor: cellBg }}
                  className={`min-h-[76px] sm:min-h-[96px] p-1.5 sm:p-2.5 text-left flex flex-col justify-between transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                    isToday ? 'ring-2 ring-inset ring-[var(--accent)]' : ''
                  } ${!cell.isCurrentMonth ? 'opacity-65' : ''}`}
                >
                  <div className="flex items-center justify-between w-full gap-1">
                    <span
                      className={`font-mono-tabular text-xs sm:text-sm ${
                        isToday
                          ? 'font-bold text-[var(--accent)]'
                          : cell.isCurrentMonth
                          ? 'font-semibold text-[var(--text-primary)]'
                          : 'font-normal text-[var(--text-muted)]'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                    {!cell.isCurrentMonth && (
                      <span className="text-[10px] text-[var(--text-muted)] truncate">
                        {cell.shortMonth}
                      </span>
                    )}
                  </div>

                  {rec ? (
                    rec.dayType !== 'work' ? (
                      <div className="text-[10px] sm:text-xs font-semibold truncate text-[var(--accent)]">
                        {getLeaveLabel(rec, true)}
                      </div>
                    ) : (
                      <div className="space-y-0.5 font-mono-tabular text-[10px] sm:text-xs leading-tight">
                        <div className="font-semibold truncate text-[var(--text-primary)]">
                          {t.calendar.regularTag}:{' '}
                          {formatMinutesToHoursMins(rec.regularMinutes, unitLabels)}
                        </div>
                        {rec.overtimeMinutes > 0 && (
                          <div
                            className="font-bold truncate"
                            style={{ color: 'var(--regular-fg)' }}
                          >
                            {t.calendar.overtimeTag}:{' '}
                            {formatMinutesToHoursMins(rec.overtimeMinutes, unitLabels)}
                          </div>
                        )}
                      </div>
                    )
                  ) : isMissing ? (
                    <div
                      className="text-[10px] sm:text-xs font-medium truncate"
                      style={{ color: 'var(--danger-fg)' }}
                    >
                      {t.calendar.missingTag}
                    </div>
                  ) : (
                    <div className="text-[10px] text-[var(--text-muted)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Detailed Weekly Work Calendar */
        <div className="space-y-4">
          {/* Weekly Totals Strip */}
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              {t.calendar.weekSummaryTitle}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.dashboard.workingDays}
                </div>
                <div className="mt-1 text-lg font-bold font-mono-tabular text-[var(--text-primary)]">
                  {weekStats.workingDays}
                  {weekStats.leaveDays > 0 && (
                    <span className="ml-2 text-xs font-medium text-[var(--text-muted)]">
                      · {t.dashboard.leaveDaysCount}: {weekStats.leaveDays}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.reports.regularColumn}
                </div>
                <div className="mt-1 text-lg font-bold font-mono-tabular text-[var(--text-primary)]">
                  {formatMinutesToHoursMins(weekStats.regularMins, unitLabels)}
                </div>
              </div>

              <div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.reports.overtimeColumn}
                </div>
                <div
                  className="mt-1 text-lg font-bold font-mono-tabular"
                  style={{
                    color:
                      weekStats.overtimeMins > 0 ? 'var(--regular-fg)' : 'var(--text-primary)',
                  }}
                >
                  {formatMinutesToHoursMins(weekStats.overtimeMins, unitLabels)}
                </div>
              </div>

              <div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {t.reports.totalColumn}
                </div>
                <div className="mt-1 text-lg font-bold font-mono-tabular">
                  <span
                    style={{
                      color:
                        weekStats.actualMins > 0 ? 'var(--overtime-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {formatMinutesToHoursMins(weekStats.actualMins, unitLabels)}
                  </span>
                  <span className="block text-[11px] font-normal text-[var(--text-muted)]">
                    {t.reports.summaryTeaBreaks}:{' '}
                    {formatMinutesToHoursMins(weekStats.teaMins, unitLabels)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Detailed Weekly Cards */}
          <div className="space-y-3">
            {weekDays.map((day) => {
              const rec = recordsByDate.get(day.dateStr);
              const isPast = day.dateStr < todayStr;
              const isToday = day.dateStr === todayStr;
              const isScheduledWorkday = settings.workDaysOfWeek.includes(day.dayOfWeek);
              const isMissing = !rec && isPast && isScheduledWorkday;

              let cardBg = 'var(--bg-surface)';
              let borderColor = 'var(--border-color)';
              if (rec) {
                if (rec.dayType !== 'work') {
                  cardBg = 'var(--accent-soft)';
                } else if (rec.overtimeMinutes > 0) {
                  cardBg = 'var(--overtime-bg)';
                  borderColor = 'var(--overtime-border)';
                } else {
                  cardBg = 'var(--regular-bg)';
                  borderColor = 'var(--regular-border)';
                }
              } else if (isMissing) {
                cardBg = 'var(--danger-bg)';
                borderColor = 'var(--danger-border)';
              }

              const recCompany = rec
                ? formatCompanyDisplay(
                    rec.companyName || settings.companyName,
                    rec.companyLocation || settings.companyLocation
                  )
                : '';

              const cardClassName = `w-full text-left rounded-2xl border p-4 sm:p-5 space-y-3 ${
                rec ? 'select-none' : 'transition-opacity hover:opacity-95 cursor-pointer'
              } ${isToday ? 'ring-2 ring-[var(--accent)]' : ''}`;

              const cardInner = (
                <>
                  {/* Day Header Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <div className="inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] shadow-2xs">
                        <CalendarDays
                          className="w-4 h-4 self-center shrink-0 mr-0.5"
                          style={{
                            color: day.dayOfWeek === 0 ? 'var(--danger-fg)' : 'var(--accent)',
                          }}
                        />
                        <span
                          className="text-base sm:text-lg font-extrabold tracking-tight"
                          style={{
                            color: day.dayOfWeek === 0 ? 'var(--danger-fg)' : 'var(--accent)',
                          }}
                        >
                          {day.weekdayLabel}
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-muted)] font-bold">
                          ·
                        </span>
                        <span
                          className="text-base sm:text-lg font-extrabold tracking-tight"
                          style={{ color: 'var(--overtime-fg)' }}
                        >
                          {day.shortMonth}
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-muted)] font-bold">
                          ·
                        </span>
                        <span
                          className="font-mono-tabular text-xl sm:text-2xl font-black leading-none"
                          style={{
                            color: isToday ? 'var(--regular-fg)' : 'var(--text-primary)',
                          }}
                        >
                          {day.dayNum}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-xs font-medium text-[var(--text-muted)]">
                        ({day.formattedDate})
                      </span>
                      {isToday && (
                        <span className="text-xs font-bold text-[var(--accent)]">
                          · {t.calendar.todayBtn}
                        </span>
                      )}
                    </div>

                    {!rec && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                        <Plus className="w-3.5 h-3.5" />
                        <span>{t.calendar.tapToLogBtn}</span>
                      </div>
                    )}
                  </div>

                  {/* Day Details */}
                  {rec ? (
                    rec.dayType !== 'work' ? (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span className="font-semibold text-[var(--accent)]">
                          {getLeaveLabel(rec, false)}
                        </span>
                        {recCompany && (
                          <span className="text-xs text-[var(--text-muted)]">· {recCompany}</span>
                        )}
                        {rec.notes && (
                          <span className="text-xs text-[var(--text-secondary)]">
                            · {rec.notes}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2.5 text-xs sm:text-sm">
                        {/* Shift Hours & Regular/OT Metrics */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--text-primary)]">
                            <span className="inline-flex items-center gap-1.5 font-mono-tabular font-semibold">
                              <Clock className="w-4 h-4 text-[var(--text-secondary)]" />
                              {formatTimeDisplay(rec.startTime, settings.timeFormat)} –{' '}
                              {formatTimeDisplay(rec.finishTime, settings.timeFormat)}
                              {rec.crossesMidnight && (
                                <span className="inline-flex items-center gap-1 text-xs text-[var(--accent)] ml-1">
                                  <Moon className="w-3.5 h-3.5" />
                                  {t.history.midnightBadge}
                                </span>
                              )}
                            </span>
                            <span className="text-xs text-[var(--text-muted)] font-mono-tabular">
                              ({t.entry.totalElapsed}:{' '}
                              {formatMinutesToHoursMins(rec.totalElapsedMinutes, unitLabels)})
                            </span>
                            {recCompany && (
                              <span className="text-xs text-[var(--text-secondary)]">
                                · {recCompany}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-xs sm:text-sm shrink-0">
                            <div>
                              <span className="text-[var(--text-muted)] mr-1">
                                {t.calendar.regularTag}:
                              </span>
                              <span className="font-bold text-[var(--text-primary)]">
                                {formatMinutesToHoursMins(rec.regularMinutes, unitLabels)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[var(--text-muted)] mr-1">
                                {t.calendar.overtimeTag}:
                              </span>
                              <span
                                className="font-bold"
                                style={{
                                  color:
                                    rec.overtimeMinutes > 0
                                      ? 'var(--regular-fg)'
                                      : 'var(--text-secondary)',
                                }}
                              >
                                {formatMinutesToHoursMins(rec.overtimeMinutes, unitLabels)}
                              </span>
                            </div>
                            <div>
                              <span className="text-[var(--text-muted)] mr-1">
                                {t.history.colTotalHours}:
                              </span>
                              <span
                                className="font-bold"
                                style={{
                                  color:
                                    rec.actualWorkingMinutes > 0
                                      ? 'var(--overtime-fg)'
                                      : 'var(--text-primary)',
                                }}
                              >
                                {formatMinutesToHoursMins(rec.actualWorkingMinutes, unitLabels)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Post Time & Tea Breaks Breakdown */}
                        <div className="pt-2 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-6 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[var(--text-secondary)]">
                              {t.entry.postTimeLabel}:
                            </span>
                            {rec.postTime.recorded ? (
                              <span className="font-mono-tabular inline-flex items-center gap-1">
                                <span
                                  className="font-semibold"
                                  style={{ color: 'var(--regular-fg)' }}
                                >
                                  {formatTimeDisplay(rec.postTime.startTime, settings.timeFormat)}–
                                  {formatTimeDisplay(rec.postTime.endTime, settings.timeFormat)}
                                </span>{' '}
                                <span className="text-[var(--text-primary)]">
                                  ({rec.postTime.durationMinutes}
                                  {t.units.m})
                                </span>
                                {rec.postTime.completed && (
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 shrink-0"
                                    style={{ color: 'var(--regular-fg)' }}
                                  />
                                )}
                              </span>
                            ) : (
                              <span className="font-mono-tabular font-semibold">
                                <span style={{ color: 'var(--overtime-fg)' }}>
                                  {t.history.notRecorded}
                                </span>{' '}
                                <span style={{ color: 'var(--regular-fg)' }}>
                                  {t.history.notTakenOtSuffix}
                                </span>
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1">
                              <Coffee className="w-3.5 h-3.5" />
                              {t.history.colTeaBreaks}:
                            </span>
                            {rec.teaBreaks.length === 0 ? (
                              <span
                                className="font-mono-tabular font-semibold"
                                style={{ color: 'var(--overtime-fg)' }}
                              >
                                {t.history.teaBreakNotTakenLabel}
                              </span>
                            ) : (
                              <span className="font-mono-tabular text-[var(--text-primary)]">
                                {rec.teaBreaks.map((b, idx) => (
                                  <React.Fragment key={b.id}>
                                    {idx > 0 && ' · '}
                                    {rec.teaBreaks.length > 1 && (
                                      <span className="text-[var(--text-secondary)]">
                                        #{idx + 1}{' '}
                                      </span>
                                    )}
                                    <span
                                      className="font-semibold"
                                      style={{ color: 'var(--regular-fg)' }}
                                    >
                                      {formatTimeDisplay(b.startTime, settings.timeFormat)}–
                                      {formatTimeDisplay(b.endTime, settings.timeFormat)}
                                    </span>{' '}
                                    <span className="text-[var(--text-primary)]">
                                      ({b.durationMinutes}
                                      {t.units.m}
                                      {b.notes ? `: ${b.notes}` : ''})
                                    </span>
                                  </React.Fragment>
                                ))}{' '}
                                {(settings.teaBreaksAreUnpaid || rec.teaBreaks.length > 1) && (
                                  <>
                                    {' '}
                                    <span className="font-semibold text-[var(--text-secondary)]">
                                      [
                                      {settings.teaBreaksAreUnpaid
                                        ? `${rec.totalTeaBreakMinutes}${t.units.m} Unpaid`
                                        : `${rec.totalTeaBreakMinutes}${t.units.m}`}
                                      ]
                                    </span>
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                        </div>

                        {rec.notes && (
                          <div className="text-xs text-[var(--text-secondary)]">
                            <span className="font-semibold">{t.entry.notesLabel}:</span>{' '}
                            {rec.notes}
                          </div>
                        )}
                      </div>
                    )
                  ) : isMissing ? (
                    <div className="text-xs font-semibold" style={{ color: 'var(--danger-fg)' }}>
                      {t.calendar.legendMissingRecord}
                    </div>
                  ) : (
                    <div className="text-xs text-[var(--text-muted)]">
                      {t.calendar.legendFutureOrOff}
                    </div>
                  )}
                </>
              );

              return rec ? (
                <div
                  key={day.dateStr}
                  {...getWeeklyRecordPressHandlers(day.dateStr, rec)}
                  style={{ backgroundColor: cardBg, borderColor }}
                  className={cardClassName}
                >
                  {cardInner}
                </div>
              ) : (
                <button
                  key={day.dateStr}
                  type="button"
                  onClick={() => onSelectDate(day.dateStr)}
                  style={{ backgroundColor: cardBg, borderColor }}
                  className={cardClassName}
                >
                  {cardInner}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
