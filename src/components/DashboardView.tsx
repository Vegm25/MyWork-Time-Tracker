import React, { useMemo } from 'react';
import { CalendarDays, Clock, Plus, ArrowRight, Coffee, Building2 } from 'lucide-react';
import { PWAInstallButton } from './PWAControls';
import type { AppSettings, WorkRecord } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
  getMonthBounds,
  getScheduledDurationMinutes,
  getTodayDateStr,
  getWeekBounds,
  getYearBounds,
} from '../utils/timeCalc';

interface DashboardViewProps {
  records: WorkRecord[];
  settings: AppSettings;
  t: TranslationDict;
  onStartEntry: (date?: string) => void;
  onEditRecord: (record: WorkRecord) => void;
  onViewRecord: (record: WorkRecord) => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  records,
  settings,
  t,
  onStartEntry,
  onEditRecord,
  onViewRecord,
  onOpenHistory,
  onOpenSettings,
}) => {
  const todayStr = getTodayDateStr();
  const unitLabels = { h: t.units.h, m: t.units.m };
  const companyDisplay = formatCompanyDisplay(settings.companyName, settings.companyLocation);

  const stats = useMemo(() => {
    const todayRec = records.find((r) => r.workDate === todayStr) || null;
    const week = getWeekBounds(todayStr);
    const month = getMonthBounds(todayStr);
    const year = getYearBounds(todayStr);

    let weekOt = 0;
    let monthOt = 0;
    let yearOt = 0;
    let totalOt = 0;
    let totalRegular = 0;
    let workingDays = 0;
    let leaveDays = 0;

    for (const r of records) {
      if (r.dayType === 'work') {
        workingDays += 1;
        totalOt += r.overtimeMinutes;
        totalRegular += r.regularMinutes;
        if (r.workDate >= week.start && r.workDate <= week.end) {
          weekOt += r.overtimeMinutes;
        }
        if (r.workDate >= month.start && r.workDate <= month.end) {
          monthOt += r.overtimeMinutes;
        }
        if (r.workDate >= year.start && r.workDate <= year.end) {
          yearOt += r.overtimeMinutes;
        }
      } else {
        leaveDays += 1;
      }
    }

    return {
      todayRec,
      todayWork: todayRec ? todayRec.actualWorkingMinutes : 0,
      todayOt: todayRec ? todayRec.overtimeMinutes : 0,
      weekOt,
      monthOt,
      yearOt,
      totalOt,
      totalRegular,
      workingDays,
      leaveDays,
    };
  }, [records, todayStr]);

  const scheduledDuration = getScheduledDurationMinutes(settings);
  const recentRecords = records.slice(0, 5);

  const getDayTypeLabel = (rec: WorkRecord): string => {
    if (rec.dayType === 'weekly_off') return t.dayTypes.weekly_off;
    if (rec.dayType === 'sick_leave') return t.dayTypes.sick_leave;
    if (rec.dayType === 'personal_leave') return t.dayTypes.personal_leave;
    return t.dayTypes.work;
  };

  return (
    <div className="space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[var(--border-color)] pb-5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <Building2 className="w-4 h-4 text-[var(--accent)]" />
            {companyDisplay ? (
              <span className="text-[var(--text-primary)]">
                {t.company.workplacePrefix}: {companyDisplay}
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-[var(--accent)] hover:underline cursor-pointer"
              >
                {t.company.notConfiguredHint}
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
            {t.dashboard.subtitle}
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-muted)]">
            <span>{t.dashboard.scheduleSummary}:</span>
            <span className="font-mono-tabular text-[var(--text-secondary)]">
              {formatTimeDisplay(settings.regularStartTime, settings.timeFormat)} –{' '}
              {formatTimeDisplay(settings.regularFinishTime, settings.timeFormat)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              {formatMinutesToHoursMins(scheduledDuration, unitLabels)}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {settings.overtimeMethod === 'actual'
                ? t.dashboard.methodActualShort
                : t.dashboard.methodFinishShort}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <PWAInstallButton t={t} compact />
          {stats.todayRec ? (
            <button
              type="button"
              onClick={() => onEditRecord(stats.todayRec!)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.editTodayBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartEntry(todayStr)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{t.dashboard.logTodayBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Today's Work Hours */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {t.dashboard.todaysWorkHours}
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {stats.todayRec && stats.todayRec.dayType !== 'work'
                ? getDayTypeLabel(stats.todayRec)
                : t.dashboard.regularHoursLabel}
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <span className="text-3xl font-bold font-mono-tabular tracking-tight text-[var(--text-primary)]">
              {formatMinutesToHoursMins(stats.todayWork, unitLabels)}
            </span>
            <span className="text-xs text-[var(--text-muted)] font-mono-tabular">
              {stats.todayRec ? t.dashboard.todayStatusLogged : t.dashboard.todayStatusNotLogged}
            </span>
          </div>
        </div>

        {/* Today's Overtime */}
        <div
          className="rounded-2xl border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: stats.todayOt > 0 ? 'var(--regular-bg)' : 'var(--bg-surface)',
            borderColor: stats.todayOt > 0 ? 'var(--regular-border)' : 'var(--border-color)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {t.dashboard.todaysOvertime}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: stats.todayOt > 0 ? 'var(--regular-fg)' : 'var(--text-secondary)' }}
            >
              {t.dashboard.overtimeLabel}
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <span
              className="text-3xl font-bold font-mono-tabular tracking-tight"
              style={{
                color: stats.todayOt > 0 ? 'var(--regular-fg)' : 'var(--text-primary)',
              }}
            >
              {formatMinutesToHoursMins(stats.todayOt, unitLabels)}
            </span>
            {stats.todayRec && stats.todayRec.dayType === 'work' && (
              <span className="text-xs text-[var(--text-secondary)] font-mono-tabular">
                {stats.todayRec.postTime.recorded
                  ? `Post: ${stats.todayRec.postTime.durationMinutes}${t.units.m}`
                  : `Post: +${stats.todayRec.untakenPostTimeOtMinutes || 30}${t.units.m} OT`}
              </span>
            )}
          </div>
        </div>

        {/* This Week's Overtime */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {t.dashboard.thisWeekOvertime}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: stats.weekOt > 0 ? 'var(--regular-fg)' : 'var(--text-secondary)' }}
            >
              {t.dashboard.overtimeLabel}
            </span>
          </div>
          <div className="mt-3">
            <span
              className="text-3xl font-bold font-mono-tabular tracking-tight"
              style={{
                color: stats.weekOt > 0 ? 'var(--regular-fg)' : 'var(--text-primary)',
              }}
            >
              {formatMinutesToHoursMins(stats.weekOt, unitLabels)}
            </span>
          </div>
        </div>

        {/* This Month's Overtime */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {t.dashboard.thisMonthOvertime}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: stats.monthOt > 0 ? 'var(--regular-fg)' : 'var(--text-secondary)' }}
            >
              {t.dashboard.overtimeLabel}
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span
              className="text-3xl font-bold font-mono-tabular tracking-tight"
              style={{
                color: stats.monthOt > 0 ? 'var(--regular-fg)' : 'var(--text-primary)',
              }}
            >
              {formatMinutesToHoursMins(stats.monthOt, unitLabels)}
            </span>
            <span className="text-xs text-[var(--text-muted)] font-mono-tabular">
              {t.dashboard.yearlyOvertime}: {formatMinutesToHoursMins(stats.yearOt, unitLabels)}
            </span>
          </div>
        </div>

        {/* Total Accumulated Overtime */}
        <div
          className="rounded-2xl border p-5 flex flex-col justify-between"
          style={{
            backgroundColor: stats.totalOt > 0 ? 'var(--regular-bg)' : 'var(--bg-surface)',
            borderColor: stats.totalOt > 0 ? 'var(--regular-border)' : 'var(--border-color)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {t.dashboard.totalAccumulatedOvertime}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: stats.totalOt > 0 ? 'var(--regular-fg)' : 'var(--text-secondary)' }}
            >
              {t.dashboard.overtimeLabel}
            </span>
          </div>
          <div className="mt-3">
            <span
              className="text-3xl font-bold font-mono-tabular tracking-tight"
              style={{
                color: stats.totalOt > 0 ? 'var(--regular-fg)' : 'var(--text-primary)',
              }}
            >
              {formatMinutesToHoursMins(stats.totalOt, unitLabels)}
            </span>
          </div>
        </div>

        {/* Number of Working Days & Leave Days */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              {t.dashboard.workingDays}
            </span>
            <CalendarDays className="w-4 h-4 text-[var(--text-muted)]" />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold font-mono-tabular tracking-tight text-[var(--text-primary)]">
                {stats.workingDays}
              </span>
              <span className="text-xs text-[var(--text-muted)] font-mono-tabular">
                · {t.dashboard.leaveDaysCount}: {stats.leaveDays}
              </span>
            </div>
            <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
              {formatMinutesToHoursMins(stats.totalRegular, unitLabels)}
            </span>
          </div>
        </div>
      </div>

      {/* Empty State or Recent Records */}
      {records.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 sm:p-12 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[var(--bg-surface-muted)] flex items-center justify-center text-[var(--text-secondary)]">
            <Clock className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {t.dashboard.emptyTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.dashboard.emptyDesc}</p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onStartEntry(todayStr)}
              className="min-h-[44px] px-6 py-2.5 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.logFirstEntry}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-color)]">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {t.dashboard.recentRecordsTitle}
            </h2>
            <button
              type="button"
              onClick={onOpenHistory}
              className="min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-medium text-[var(--accent)] hover:bg-[var(--bg-hover)] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>{t.dashboard.viewAllHistory}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-[var(--border-color)]">
            {recentRecords.map((rec) => {
              const recCompany = formatCompanyDisplay(
                rec.companyName || settings.companyName,
                rec.companyLocation || settings.companyLocation
              );
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onViewRecord(rec)}
                  className="w-full text-left px-5 py-4 hover:bg-[var(--bg-hover)] transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono-tabular font-semibold text-sm text-[var(--text-primary)]">
                        {formatDateDDMMYYYY(rec.workDate)}
                      </span>
                      <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                      {rec.dayType !== 'work' ? (
                        <span className="text-sm font-semibold text-[var(--accent)]">
                          {getDayTypeLabel(rec)}
                        </span>
                      ) : (
                        <span className="font-mono-tabular text-sm text-[var(--text-secondary)]">
                          {formatTimeDisplay(rec.startTime, settings.timeFormat)} –{' '}
                          {formatTimeDisplay(rec.finishTime, settings.timeFormat)}
                          {rec.crossesMidnight ? ` (${t.history.midnightBadge})` : ''}
                        </span>
                      )}
                      {recCompany && (
                        <>
                          <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                          <span className="text-xs text-[var(--text-muted)]">{recCompany}</span>
                        </>
                      )}
                    </div>

                    {rec.dayType === 'work' ? (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                        <span>
                          {t.entry.postTimeLabel}:{' '}
                          {rec.postTime.recorded ? (
                            <span className="font-mono-tabular">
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
                            </span>
                          ) : (
                            <span className="font-semibold font-mono-tabular">
                              <span style={{ color: 'var(--overtime-fg)' }}>
                                {t.history.notRecorded}
                              </span>{' '}
                              <span style={{ color: 'var(--regular-fg)' }}>
                                {t.history.notTakenOtSuffix}
                              </span>
                            </span>
                          )}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 flex-wrap">
                          <Coffee className="w-3 h-3" />
                          <span>{t.history.colTeaBreaks}:</span>{' '}
                          {rec.teaBreaks.length > 0 ? (
                            <span className="font-mono-tabular">
                              {rec.teaBreaks.map((b, idx) => (
                                <React.Fragment key={b.id}>
                                  {idx > 0 && ', '}
                                  {rec.teaBreaks.length > 1 && (
                                    <span className="text-[var(--text-secondary)]">#{idx + 1}: </span>
                                  )}
                                  <span
                                    className="font-semibold"
                                    style={{ color: 'var(--regular-fg)' }}
                                  >
                                    {formatTimeDisplay(b.startTime, settings.timeFormat)}–
                                    {formatTimeDisplay(b.endTime, settings.timeFormat)}
                                  </span>
                                </React.Fragment>
                              ))}{' '}
                              <span className="text-[var(--text-primary)]">
                                ({rec.totalTeaBreakMinutes}
                                {t.units.m}
                                {settings.teaBreaksAreUnpaid ? ' Unpaid' : ''})
                              </span>
                            </span>
                          ) : (
                            <span
                              className="font-semibold font-mono-tabular"
                              style={{ color: 'var(--overtime-fg)' }}
                            >
                              {t.history.teaBreakNotTakenLabel}
                            </span>
                          )}
                        </span>
                      </div>
                    ) : (
                      rec.notes && (
                        <div className="text-xs text-[var(--text-muted)]">{rec.notes}</div>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-5 shrink-0 font-mono-tabular text-sm">
                    <div className="text-right">
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {t.history.colRegularHours}
                      </div>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {formatMinutesToHoursMins(rec.regularMinutes, unitLabels)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {t.history.colOvertime}
                      </div>
                      <div
                        className="font-semibold"
                        style={{
                          color:
                            rec.overtimeMinutes > 0
                              ? 'var(--regular-fg)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {formatMinutesToHoursMins(rec.overtimeMinutes, unitLabels)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {t.history.colTotalHours}
                      </div>
                      <div
                        className="font-semibold"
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
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
