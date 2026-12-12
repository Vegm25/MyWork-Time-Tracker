import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Search, Building2 } from 'lucide-react';
import type { AppSettings, WorkRecord } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
} from '../utils/timeCalc';

interface HistoryViewProps {
  records: WorkRecord[];
  settings: AppSettings;
  t: TranslationDict;
  onView: (record: WorkRecord) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  records,
  settings,
  t,
  onView,
}) => {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'overtime' | 'regular' | 'leaves'>('all');
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const longPressTriggeredRef = useRef(false);
  const unitLabels = { h: t.units.h, m: t.units.m };
  const companyDisplay = formatCompanyDisplay(settings.companyName, settings.companyLocation);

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

  const getRecordPressHandlers = (rec: WorkRecord) => {
    return {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, input')) return;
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
          onView(rec);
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
        const target = e.target as HTMLElement | null;
        if (target?.closest('button, a, input')) return;
        e.preventDefault();
        cancelLongPress();
        if (!longPressTriggeredRef.current) {
          longPressTriggeredRef.current = true;
          onView(rec);
        }
      },
    };
  };

  const getDayTypeLabel = (rec: WorkRecord): string => {
    if (rec.dayType === 'weekly_off') return t.dayTypes.weekly_off;
    if (rec.dayType === 'sick_leave') return t.dayTypes.sick_leave;
    if (rec.dayType === 'personal_leave') return t.dayTypes.personal_leave;
    return t.dayTypes.work;
  };

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (filterMode === 'overtime' && (r.dayType !== 'work' || r.overtimeMinutes <= 0))
        return false;
      if (filterMode === 'regular' && (r.dayType !== 'work' || r.overtimeMinutes > 0))
        return false;
      if (filterMode === 'leaves' && r.dayType === 'work') return false;
      if (!q) return true;
      const dayLabel = getDayTypeLabel(r).toLowerCase();
      const formattedDate = formatDateDDMMYYYY(r.workDate).toLowerCase();
      return (
        r.workDate.toLowerCase().includes(q) ||
        formattedDate.includes(q) ||
        r.notes.toLowerCase().includes(q) ||
        dayLabel.includes(q) ||
        (r.companyName || '').toLowerCase().includes(q) ||
        (r.companyLocation || '').toLowerCase().includes(q) ||
        r.teaBreaks.some((b) => b.notes.toLowerCase().includes(q))
      );
    });
  }, [records, search, filterMode, t]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[var(--border-color)] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {t.history.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{t.history.subtitle}</p>
          {companyDisplay && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {t.company.workplacePrefix}: {companyDisplay}
              </span>
            </div>
          )}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.history.searchPlaceholder}
              className="w-full sm:w-56 min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-1 gap-1">
            {(['all', 'overtime', 'regular', 'leaves'] as const).map((mode) => {
              const label =
                mode === 'all'
                  ? t.history.filterAll
                  : mode === 'overtime'
                  ? t.history.filterOvertimeOnly
                  : mode === 'regular'
                  ? t.history.filterRegularOnly
                  : t.history.filterLeavesOnly;
              const active = filterMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilterMode(mode)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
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
        </div>
      </div>

      {filteredRecords.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-8 text-center space-y-2">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {t.history.emptyTitle}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">{t.history.emptyDesc}</p>
        </div>
      ) : (
        <>
          {/* Desktop 9-Column Table */}
          <div className="hidden lg:block rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--text-secondary)]">
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colDate}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colStartTime}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colFinishTime}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colTotalHours}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colPostTime}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colOvertime}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colRegularHours}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">{t.history.colTeaBreaks}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right">
                    {t.history.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {filteredRecords.map((rec) => {
                  const isWork = rec.dayType === 'work';
                  const nonWorkColor =
                    rec.dayType === 'weekly_off'
                      ? 'var(--info-fg)'
                      : rec.dayType === 'sick_leave' || rec.dayType === 'personal_leave'
                      ? 'var(--danger-fg)'
                      : undefined;
                  const recCompany = formatCompanyDisplay(
                    rec.companyName || settings.companyName,
                    rec.companyLocation || settings.companyLocation
                  );
                  const isExactSevenWithPost =
                    isWork &&
                    rec.actualWorkingMinutes === 420 &&
                    rec.overtimeMinutes === 0 &&
                    rec.postTime.recorded &&
                    rec.postTime.durationMinutes === 30;
                  const rowHighlightColor = !isWork
                    ? nonWorkColor
                    : isExactSevenWithPost
                    ? 'var(--regular-fg)'
                    : undefined;
                  return (
                    <tr
                      key={rec.id}
                      {...getRecordPressHandlers(rec)}
                      className="hover:bg-[var(--bg-hover)] transition-colors align-top select-none cursor-pointer"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className="font-mono-tabular font-medium text-[var(--text-primary)]"
                          style={rowHighlightColor ? { color: rowHighlightColor } : undefined}
                        >
                          {formatDateDDMMYYYY(rec.workDate)}
                        </span>
                        {recCompany && (
                          <span className="block text-[11px] text-[var(--text-muted)]">
                            {recCompany}
                          </span>
                        )}
                      </td>
                      <td
                        className="py-3.5 px-4 font-mono-tabular text-[var(--text-secondary)] whitespace-nowrap"
                        style={isExactSevenWithPost ? { color: 'var(--regular-fg)' } : undefined}
                      >
                        {isWork ? (
                          formatTimeDisplay(rec.startTime, settings.timeFormat)
                        ) : (
                          <span
                            className="font-sans font-semibold text-xs"
                            style={{ color: nonWorkColor }}
                          >
                            {getDayTypeLabel(rec)}
                          </span>
                        )}
                      </td>
                      <td
                        className="py-3.5 px-4 font-mono-tabular text-[var(--text-secondary)] whitespace-nowrap"
                        style={isExactSevenWithPost ? { color: 'var(--regular-fg)' } : undefined}
                      >
                        {isWork ? (
                          <>
                            {formatTimeDisplay(rec.finishTime, settings.timeFormat)}
                            {rec.crossesMidnight && (
                              <span className="block text-[11px] text-[var(--text-muted)]">
                                {t.history.midnightBadge}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="font-semibold" style={{ color: nonWorkColor }}>
                            —
                          </span>
                        )}
                      </td>
                      <td
                        className="py-3.5 px-4 font-mono-tabular font-semibold whitespace-nowrap"
                        style={{
                          color:
                            rowHighlightColor ??
                            (rec.actualWorkingMinutes > 0
                              ? 'var(--overtime-fg)'
                              : 'var(--text-primary)'),
                        }}
                      >
                        {formatMinutesToHoursMins(rec.actualWorkingMinutes, unitLabels)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                        {!isWork ? (
                          <span className="font-semibold" style={{ color: nonWorkColor }}>
                            —
                          </span>
                        ) : rec.postTime.recorded ? (
                          <div>
                            <span
                              className="font-mono-tabular font-semibold"
                              style={{ color: 'var(--regular-fg)' }}
                            >
                              {formatTimeDisplay(rec.postTime.startTime, settings.timeFormat)} –{' '}
                              {formatTimeDisplay(rec.postTime.endTime, settings.timeFormat)}
                            </span>
                            <span
                              className="block text-[11px] text-[var(--text-primary)] font-mono-tabular"
                              style={
                                isExactSevenWithPost ? { color: 'var(--regular-fg)' } : undefined
                              }
                            >
                              ({rec.postTime.durationMinutes}
                              {t.units.m} Unpaid) ·{' '}
                              {rec.postTime.completed ? t.history.completed : t.history.pending}
                            </span>
                          </div>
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
                      </td>
                      <td
                        className="py-3.5 px-4 font-mono-tabular font-semibold whitespace-nowrap"
                        style={{
                          color:
                            rowHighlightColor ??
                            (rec.overtimeMinutes > 0
                              ? 'var(--regular-fg)'
                              : 'var(--text-secondary)'),
                        }}
                      >
                        {formatMinutesToHoursMins(rec.overtimeMinutes, unitLabels)}
                      </td>
                      <td
                        className="py-3.5 px-4 font-mono-tabular font-semibold whitespace-nowrap text-[var(--text-primary)]"
                        style={rowHighlightColor ? { color: rowHighlightColor } : undefined}
                      >
                        {formatMinutesToHoursMins(rec.regularMinutes, unitLabels)}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)] max-w-[240px]">
                        {!isWork ? (
                          rec.notes ? (
                            <span className="text-[var(--text-primary)]">{rec.notes}</span>
                          ) : (
                            <span className="text-[var(--text-muted)]">—</span>
                          )
                        ) : (
                          <div className="space-y-1">
                            {rec.teaBreaks.length === 0 ? (
                              <span
                                className="font-semibold font-mono-tabular"
                                style={{ color: 'var(--overtime-fg)' }}
                              >
                                {t.history.teaBreakNotTakenLabel}
                              </span>
                            ) : (
                              <>
                                {rec.teaBreaks.map((b, i) => (
                                  <div key={b.id} className="font-mono-tabular">
                                    {rec.teaBreaks.length > 1 && (
                                      <span className="text-[var(--text-secondary)]">#{i + 1}: </span>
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
                                      {t.units.m})
                                    </span>
                                  </div>
                                ))}
                                {(settings.teaBreaksAreUnpaid || rec.teaBreaks.length > 1) && (
                                  <div className="text-[11px] font-semibold font-mono-tabular text-[var(--text-secondary)]">
                                    {settings.teaBreaksAreUnpaid
                                      ? `-${rec.totalTeaBreakMinutes}${t.units.m} Unpaid`
                                      : `${rec.totalTeaBreakMinutes}${t.units.m}`}
                                  </div>
                                )}
                              </>
                            )}
                            {rec.notes && (
                              <div className="text-[11px] text-[var(--text-primary)] font-sans pt-0.5">
                                {rec.notes}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onView(rec)}
                            title={t.history.viewBtn}
                            aria-label={`${t.history.viewBtn} ${formatDateDDMMYYYY(rec.workDate)}`}
                            className="min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-lg hover:bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t.history.viewBtn}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <div className="lg:hidden space-y-3">
            {filteredRecords.map((rec) => {
              const isWork = rec.dayType === 'work';
              const nonWorkColor =
                rec.dayType === 'weekly_off'
                  ? 'var(--info-fg)'
                  : rec.dayType === 'sick_leave' || rec.dayType === 'personal_leave'
                  ? 'var(--danger-fg)'
                  : undefined;
              const recCompany = formatCompanyDisplay(
                rec.companyName || settings.companyName,
                rec.companyLocation || settings.companyLocation
              );
              const isExactSevenWithPost =
                isWork &&
                rec.actualWorkingMinutes === 420 &&
                rec.overtimeMinutes === 0 &&
                rec.postTime.recorded &&
                rec.postTime.durationMinutes === 30;
              const rowHighlightColor = !isWork
                ? nonWorkColor
                : isExactSevenWithPost
                ? 'var(--regular-fg)'
                : undefined;
              return (
                <div
                  key={rec.id}
                  {...getRecordPressHandlers(rec)}
                  className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 space-y-3 select-none cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div
                        className="font-mono-tabular font-bold text-base text-[var(--text-primary)]"
                        style={rowHighlightColor ? { color: rowHighlightColor } : undefined}
                      >
                        {formatDateDDMMYYYY(rec.workDate)}
                      </div>
                      {isWork ? (
                        <div
                          className="font-mono-tabular text-xs text-[var(--text-secondary)] mt-0.5"
                          style={isExactSevenWithPost ? { color: 'var(--regular-fg)' } : undefined}
                        >
                          {formatTimeDisplay(rec.startTime, settings.timeFormat)} –{' '}
                          {formatTimeDisplay(rec.finishTime, settings.timeFormat)}
                          {rec.crossesMidnight ? ` · ${t.history.midnightBadge}` : ''}
                        </div>
                      ) : (
                        <div
                          className="text-xs font-semibold mt-0.5"
                          style={{ color: nonWorkColor }}
                        >
                          {getDayTypeLabel(rec)}
                        </div>
                      )}
                      {recCompany && (
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {recCompany}
                        </div>
                      )}
                    </div>
                    <div className="text-right font-mono-tabular">
                      <div className="text-xs text-[var(--text-muted)]">
                        {t.history.colTotalHours}
                      </div>
                      <div
                        className="text-sm font-bold"
                        style={{
                          color:
                            rowHighlightColor ??
                            (rec.actualWorkingMinutes > 0
                              ? 'var(--overtime-fg)'
                              : 'var(--text-primary)'),
                        }}
                      >
                        {formatMinutesToHoursMins(rec.actualWorkingMinutes, unitLabels)}
                      </div>
                    </div>
                  </div>

                  {isWork ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-color)] text-xs font-mono-tabular">
                        <div>
                          <span className="text-[var(--text-muted)] block">
                            {t.history.colRegularHours}
                          </span>
                          <span
                            className="font-semibold text-sm text-[var(--text-primary)]"
                            style={
                              isExactSevenWithPost ? { color: 'var(--regular-fg)' } : undefined
                            }
                          >
                            {formatMinutesToHoursMins(rec.regularMinutes, unitLabels)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[var(--text-muted)] block">
                            {t.history.colOvertime}
                          </span>
                          <span
                            className="font-semibold text-sm"
                            style={{
                              color:
                                rowHighlightColor ??
                                (rec.overtimeMinutes > 0
                                  ? 'var(--regular-fg)'
                                  : 'var(--text-secondary)'),
                            }}
                          >
                            {formatMinutesToHoursMins(rec.overtimeMinutes, unitLabels)}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs text-[var(--text-secondary)] space-y-1">
                        <div>
                          {t.history.colPostTime}:{' '}
                          {rec.postTime.recorded ? (
                            <span className="font-mono-tabular">
                              <span
                                className="font-semibold"
                                style={{ color: 'var(--regular-fg)' }}
                              >
                                {formatTimeDisplay(rec.postTime.startTime, settings.timeFormat)}–
                                {formatTimeDisplay(rec.postTime.endTime, settings.timeFormat)}
                              </span>{' '}
                              <span
                                className="text-[var(--text-primary)]"
                                style={
                                  isExactSevenWithPost
                                    ? { color: 'var(--regular-fg)' }
                                    : undefined
                                }
                              >
                                ({rec.postTime.durationMinutes}
                                {t.units.m} Unpaid)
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
                        </div>
                        <div>
                          {t.history.colTeaBreaks}:{' '}
                          {rec.teaBreaks.length === 0 ? (
                            <span
                              className="font-semibold font-mono-tabular"
                              style={{ color: 'var(--overtime-fg)' }}
                            >
                              {t.history.teaBreakNotTakenLabel}
                            </span>
                          ) : (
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
                                  </span>{' '}
                                  <span className="text-[var(--text-primary)]">
                                    ({b.durationMinutes}
                                    {t.units.m})
                                  </span>
                                </React.Fragment>
                              ))}{' '}
                              {(settings.teaBreaksAreUnpaid || rec.teaBreaks.length > 1) && (
                                <>
                                  {' '}
                                  ·{' '}
                                  <span className="font-semibold text-[var(--text-secondary)]">
                                    {settings.teaBreaksAreUnpaid
                                      ? `-${rec.totalTeaBreakMinutes}${t.units.m} Unpaid`
                                      : `${rec.totalTeaBreakMinutes}${t.units.m}`}
                                  </span>
                                </>
                              )}
                            </span>
                          )}
                        </div>
                        {rec.notes && (
                          <div className="text-[var(--text-primary)] pt-1">
                            {rec.notes}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    rec.notes && (
                      <div className="text-xs text-[var(--text-primary)] pt-2 border-t border-[var(--border-color)]">
                        {rec.notes}
                      </div>
                    )
                  )}

                  <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-color)]">
                    <button
                      type="button"
                      onClick={() => onView(rec)}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>{t.history.viewBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
