import React, { useMemo, useState } from 'react';
import { Download, Building2 } from 'lucide-react';
import type { AppSettings, WorkRecord } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatMinutesVerbose,
  getMonthBounds,
  getTodayDateStr,
  getWeekBounds,
  getYearBounds,
} from '../utils/timeCalc';
import { generateCsvContent, triggerFileDownload } from '../utils/storage';
import { DateInputField } from './DateInputField';

interface ReportsViewProps {
  records: WorkRecord[];
  settings: AppSettings;
  t: TranslationDict;
}

type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

interface AggregatedRow {
  key: string;
  label: string;
  days: number;
  leaveDays: number;
  regularMinutes: number;
  overtimeMinutes: number;
  totalMinutes: number;
  postTimeMinutes: number;
  teaBreakMinutes: number;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ records, settings, t }) => {
  const todayStr = getTodayDateStr();
  const defaultMonth = getMonthBounds(todayStr);

  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [startDate, setStartDate] = useState<string>(() => {
    if (records.length === 0) return defaultMonth.start;
    const oldest = records[records.length - 1]?.workDate || defaultMonth.start;
    return oldest < defaultMonth.start ? oldest : defaultMonth.start;
  });
  const [endDate, setEndDate] = useState<string>(todayStr > defaultMonth.end ? todayStr : defaultMonth.end);

  const unitLabels = { h: t.units.h, m: t.units.m };
  const verboseLabels = { hours: t.units.hours, minutes: t.units.minutes };
  const companyDisplay = formatCompanyDisplay(settings.companyName, settings.companyLocation);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (startDate && r.workDate < startDate) return false;
      if (endDate && r.workDate > endDate) return false;
      return true;
    });
  }, [records, startDate, endDate]);

  const totals = useMemo(() => {
    return filteredRecords.reduce(
      (acc, r) => {
        if (r.dayType === 'work') {
          acc.days += 1;
          acc.regularMinutes += r.regularMinutes;
          acc.overtimeMinutes += r.overtimeMinutes;
          acc.totalMinutes += r.actualWorkingMinutes;
          acc.postTimeMinutes += r.postTime.recorded ? r.postTime.durationMinutes : 0;
          acc.teaBreakMinutes += r.totalTeaBreakMinutes;
        } else {
          acc.leaveDays += 1;
        }
        return acc;
      },
      {
        days: 0,
        leaveDays: 0,
        regularMinutes: 0,
        overtimeMinutes: 0,
        totalMinutes: 0,
        postTimeMinutes: 0,
        teaBreakMinutes: 0,
      }
    );
  }, [filteredRecords]);

  const rows: AggregatedRow[] = useMemo(() => {
    const map = new Map<string, AggregatedRow>();

    for (const r of filteredRecords) {
      let key = r.workDate;
      let label = formatDateDDMMYYYY(r.workDate);

      if (period === 'weekly') {
        const wb = getWeekBounds(r.workDate);
        key = wb.start;
        label = `${formatDateDDMMYYYY(wb.start)} – ${formatDateDDMMYYYY(wb.end)}`;
      } else if (period === 'monthly') {
        key = r.workDate.slice(0, 7);
        const [y, m] = key.split('-').map(Number);
        const locale = settings.language === 'fr' ? 'fr-FR' : 'en-US';
        label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
          new Date(y, m - 1, 1)
        );
      } else if (period === 'yearly') {
        key = r.workDate.slice(0, 4);
        label = key;
      }

      const existing = map.get(key) || {
        key,
        label,
        days: 0,
        leaveDays: 0,
        regularMinutes: 0,
        overtimeMinutes: 0,
        totalMinutes: 0,
        postTimeMinutes: 0,
        teaBreakMinutes: 0,
      };

      if (r.dayType === 'work') {
        existing.days += 1;
        existing.regularMinutes += r.regularMinutes;
        existing.overtimeMinutes += r.overtimeMinutes;
        existing.totalMinutes += r.actualWorkingMinutes;
        existing.postTimeMinutes += r.postTime.recorded ? r.postTime.durationMinutes : 0;
        existing.teaBreakMinutes += r.totalTeaBreakMinutes;
      } else {
        existing.leaveDays += 1;
      }

      map.set(key, existing);
    }

    return Array.from(map.values()).sort((a, b) => b.key.localeCompare(a.key));
  }, [filteredRecords, period, settings.language]);

  const applyPreset = (preset: 'week' | 'month' | 'year' | 'all') => {
    if (preset === 'week') {
      const b = getWeekBounds(todayStr);
      setStartDate(b.start);
      setEndDate(b.end);
    } else if (preset === 'month') {
      const b = getMonthBounds(todayStr);
      setStartDate(b.start);
      setEndDate(b.end);
    } else if (preset === 'year') {
      const b = getYearBounds(todayStr);
      setStartDate(b.start);
      setEndDate(b.end);
    } else {
      if (records.length > 0) {
        const sorted = [...records].sort((a, b) => a.workDate.localeCompare(b.workDate));
        setStartDate(sorted[0].workDate);
        setEndDate(sorted[sorted.length - 1].workDate);
      } else {
        setStartDate('');
        setEndDate('');
      }
    }
  };

  const handleExportCsv = () => {
    const csv = generateCsvContent(
      filteredRecords,
      settings.timeFormat,
      settings.companyName,
      settings.companyLocation
    );
    triggerFileDownload(
      `MyWork_Report_${period}_${
        startDate ? formatDateDDMMYYYY(startDate) : 'all'
      }_to_${endDate ? formatDateDDMMYYYY(endDate) : 'all'}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[var(--border-color)] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.reports.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{t.reports.subtitle}</p>
          {companyDisplay && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {t.company.workplacePrefix}: {companyDisplay}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filteredRecords.length === 0}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-[var(--accent-text)] text-sm font-semibold transition-colors inline-flex items-center gap-2 self-start md:self-auto cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{t.reports.exportFilteredCsv}</span>
        </button>
      </div>

      {/* Period Tabs & Date Range Filter */}
      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-color)] w-fit">
          {(
            [
              ['daily', t.reports.dailyReport],
              ['weekly', t.reports.weeklyReport],
              ['monthly', t.reports.monthlyReport],
              ['yearly', t.reports.yearlyReport],
            ] as const
          ).map(([id, label]) => {
            const active = period === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPeriod(id)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="rep-start"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {t.reports.startDate}
              </label>
              <DateInputField
                id="rep-start"
                value={startDate}
                onChange={(val) => setStartDate(val)}
              />
            </div>
            <div>
              <label
                htmlFor="rep-end"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
              >
                {t.reports.endDate}
              </label>
              <DateInputField
                id="rep-end"
                value={endDate}
                onChange={(val) => setEndDate(val)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['week', t.reports.presetThisWeek],
                ['month', t.reports.presetThisMonth],
                ['year', t.reports.presetThisYear],
                ['all', t.reports.presetAllTime],
              ] as const
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                onClick={() => applyPreset(preset)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-7 gap-3">
        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">{t.reports.summaryWorkingDays}</div>
          <div className="mt-1 text-xl font-bold font-mono-tabular text-[var(--text-primary)]">
            {totals.days}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">{t.reports.summaryLeaveDays}</div>
          <div className="mt-1 text-xl font-bold font-mono-tabular text-[var(--accent)]">
            {totals.leaveDays}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {t.reports.summaryRegularHours}
          </div>
          <div className="mt-1 text-xl font-bold font-mono-tabular text-[var(--text-primary)]">
            {formatMinutesToHoursMins(totals.regularMinutes, unitLabels)}
          </div>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{
            backgroundColor:
              totals.overtimeMinutes > 0 ? 'var(--regular-bg)' : 'var(--bg-surface)',
            borderColor:
              totals.overtimeMinutes > 0 ? 'var(--regular-border)' : 'var(--border-color)',
          }}
        >
          <div
            className="text-xs font-medium"
            style={{
              color:
                totals.overtimeMinutes > 0 ? 'var(--regular-fg)' : 'var(--text-muted)',
            }}
          >
            {t.reports.summaryOvertimeHours}
          </div>
          <div
            className="mt-1 text-xl font-bold font-mono-tabular"
            style={{
              color:
                totals.overtimeMinutes > 0 ? 'var(--regular-fg)' : 'var(--text-primary)',
            }}
          >
            {formatMinutesToHoursMins(totals.overtimeMinutes, unitLabels)}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">{t.reports.summaryTotalWorking}</div>
          <div
            className="mt-1 text-xl font-bold font-mono-tabular"
            style={{
              color:
                totals.totalMinutes > 0 ? 'var(--overtime-fg)' : 'var(--text-primary)',
            }}
          >
            {formatMinutesToHoursMins(totals.totalMinutes, unitLabels)}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">{t.reports.summaryPostTime}</div>
          <div className="mt-1 text-xl font-bold font-mono-tabular text-[var(--text-primary)]">
            {formatMinutesToHoursMins(totals.postTimeMinutes, unitLabels)}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
          <div className="text-xs text-[var(--text-muted)]">{t.reports.summaryTeaBreaks}</div>
          <div className="mt-1 text-xl font-bold font-mono-tabular text-[var(--text-primary)]">
            {formatMinutesToHoursMins(totals.teaBreakMinutes, unitLabels)}
          </div>
        </div>
      </div>

      {period === 'monthly' && (
        <p className="text-xs text-[var(--text-muted)]">{t.reports.monthlyOvertimeNotice}</p>
      )}

      {/* Report Table */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          {t.reports.noDataInRange}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--text-secondary)]">
                <th className="py-3.5 px-4">{t.reports.periodColumn}</th>
                <th className="py-3.5 px-4 text-right">{t.reports.daysColumn}</th>
                <th className="py-3.5 px-4 text-right">{t.reports.summaryLeaveDays}</th>
                <th className="py-3.5 px-4 text-right">{t.reports.regularColumn}</th>
                <th className="py-3.5 px-4 text-right">{t.reports.overtimeColumn}</th>
                <th className="py-3.5 px-4 text-right">{t.reports.totalColumn}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {rows.map((row) => (
                <tr key={row.key} className="hover:bg-[var(--bg-hover)] transition-colors">
                  <td className="py-3.5 px-4 font-medium text-[var(--text-primary)] capitalize">
                    {row.label}
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-right text-[var(--text-secondary)]">
                    {row.days}
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular text-right text-[var(--accent)]">
                    {row.leaveDays}
                  </td>
                  <td className="py-3.5 px-4 font-mono-tabular font-semibold text-right text-[var(--text-primary)]">
                    {period === 'monthly'
                      ? formatMinutesVerbose(row.regularMinutes, verboseLabels)
                      : formatMinutesToHoursMins(row.regularMinutes, unitLabels)}
                  </td>
                  <td
                    className="py-3.5 px-4 font-mono-tabular font-semibold text-right"
                    style={{
                      color:
                        row.overtimeMinutes > 0 ? 'var(--regular-fg)' : 'var(--text-secondary)',
                    }}
                  >
                    {period === 'monthly'
                      ? formatMinutesVerbose(row.overtimeMinutes, verboseLabels)
                      : formatMinutesToHoursMins(row.overtimeMinutes, unitLabels)}
                  </td>
                  <td
                    className="py-3.5 px-4 font-mono-tabular font-semibold text-right"
                    style={{
                      color:
                        row.totalMinutes > 0 ? 'var(--overtime-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {formatMinutesToHoursMins(row.totalMinutes, unitLabels)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
