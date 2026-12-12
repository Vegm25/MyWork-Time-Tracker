import React from 'react';
import { X, Pencil, Trash2, Check, Clock, Coffee, Building2 } from 'lucide-react';
import type { AppSettings, WorkRecord } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
} from '../utils/timeCalc';

interface RecordDetailModalProps {
  record: WorkRecord;
  settings: AppSettings;
  t: TranslationDict;
  onClose: () => void;
  onEdit: (record: WorkRecord) => void;
  onDelete: (record: WorkRecord) => void;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({
  record,
  settings,
  t,
  onClose,
  onEdit,
  onDelete,
}) => {
  const unitLabels = { h: t.units.h, m: t.units.m };
  const isWork = record.dayType === 'work';
  const companyDisplay = formatCompanyDisplay(
    record.companyName || settings.companyName,
    record.companyLocation || settings.companyLocation
  );

  const dayTypeLabel =
    record.dayType === 'weekly_off'
      ? t.dayTypes.weekly_off
      : record.dayType === 'sick_leave'
      ? t.dayTypes.sick_leave
      : record.dayType === 'personal_leave'
      ? t.dayTypes.personal_leave
      : t.dayTypes.work;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2
              id="detail-modal-title"
              className="text-lg font-bold text-[var(--text-primary)]"
            >
              {t.history.detailModalTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mt-0.5">
              <span className="font-mono-tabular">{formatDateDDMMYYYY(record.workDate)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[var(--accent)]">{dayTypeLabel}</span>
              {companyDisplay && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3 h-3" />
                    {companyDisplay}
                  </span>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.history.closeBtn}
            className="min-h-[44px] min-w-[44px] rounded-xl hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {!isWork ? (
            <div
              className="rounded-xl border border-[var(--border-color)] p-4 text-sm font-medium text-[var(--text-primary)]"
              style={{ backgroundColor: 'var(--accent-soft)' }}
            >
              {t.dayTypes.leaveSummaryNotice}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="text-xs text-[var(--text-muted)]">{t.entry.actualStartTime}</div>
                  <div className="mt-1 font-mono-tabular font-semibold text-sm text-[var(--text-primary)]">
                    {formatTimeDisplay(record.startTime, settings.timeFormat)}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="text-xs text-[var(--text-muted)]">{t.entry.actualFinishTime}</div>
                  <div className="mt-1 font-mono-tabular font-semibold text-sm text-[var(--text-primary)]">
                    {formatTimeDisplay(record.finishTime, settings.timeFormat)}
                    {record.crossesMidnight && (
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        {t.history.midnightBadge}
                      </span>
                    )}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="text-xs text-[var(--text-muted)]">{t.entry.totalElapsed}</div>
                  <div className="mt-1 font-mono-tabular font-semibold text-sm text-[var(--text-primary)]">
                    {formatMinutesToHoursMins(record.totalElapsedMinutes, unitLabels)}
                  </div>
                </div>
              </div>

              {/* Regular vs Overtime */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-4">
                  <div className="text-xs font-medium text-[var(--text-muted)]">
                    {t.history.colRegularHours}
                  </div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[var(--text-primary)]">
                    {formatMinutesToHoursMins(record.regularMinutes, unitLabels)}
                  </div>
                </div>
                <div
                  className="rounded-xl border p-4"
                  style={{
                    backgroundColor:
                      record.overtimeMinutes > 0 ? 'var(--regular-bg)' : 'var(--bg-canvas)',
                    borderColor:
                      record.overtimeMinutes > 0
                        ? 'var(--regular-border)'
                        : 'var(--border-color)',
                  }}
                >
                  <div
                    className="text-xs font-medium"
                    style={{
                      color:
                        record.overtimeMinutes > 0
                          ? 'var(--regular-fg)'
                          : 'var(--text-muted)',
                    }}
                  >
                    {t.history.colOvertime}
                  </div>
                  <div
                    className="mt-1 font-mono-tabular text-xl font-bold"
                    style={{
                      color:
                        record.overtimeMinutes > 0
                          ? 'var(--regular-fg)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {formatMinutesToHoursMins(record.overtimeMinutes, unitLabels)}
                  </div>
                </div>
              </div>

              {/* Exact Post Time Details */}
              <div className="border-t border-[var(--border-color)] pt-4 space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>{t.entry.postTimeSection}</span>
                </h3>
                {record.postTime.recorded ? (
                  <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3.5 text-sm flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono-tabular text-[var(--text-primary)]">
                      <span>{formatDateDDMMYYYY(record.postTime.date)}</span>
                      <span className="mx-2 text-[var(--text-muted)]">·</span>
                      <span
                        className="font-semibold"
                        style={{ color: 'var(--regular-fg)' }}
                      >
                        {formatTimeDisplay(record.postTime.startTime, settings.timeFormat)} –{' '}
                        {formatTimeDisplay(record.postTime.endTime, settings.timeFormat)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold">
                      <span className="text-[var(--text-primary)]">
                        (-{record.postTime.durationMinutes} {t.units.minutes} Unpaid)
                      </span>
                      <span className="text-[var(--text-muted)]">·</span>
                      <span
                        className="inline-flex items-center gap-1"
                        style={{
                          color: record.postTime.completed
                            ? 'var(--regular-fg)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {record.postTime.completed && <Check className="w-3.5 h-3.5" />}
                        {record.postTime.completed ? t.history.completed : t.history.pending}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    className="rounded-xl border p-3.5 text-sm font-semibold"
                    style={{
                      backgroundColor: 'var(--overtime-bg)',
                      borderColor: 'var(--overtime-border)',
                    }}
                  >
                    <span style={{ color: 'var(--overtime-fg)' }}>{t.history.notRecorded}</span>{' '}
                    <span style={{ color: 'var(--regular-fg)' }}>{t.history.notTakenOtSuffix}</span>
                  </div>
                )}
              </div>

              {/* Individual Tea Breaks */}
              <div className="border-t border-[var(--border-color)] pt-4 space-y-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
                  <Coffee className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>
                    {t.entry.teaBreaksSection} ({record.teaBreaks.length} ·{' '}
                    {settings.teaBreaksAreUnpaid
                      ? `-${record.totalTeaBreakMinutes}${t.units.m} Unpaid`
                      : `${record.totalTeaBreakMinutes}${t.units.m}`}
                    )
                  </span>
                </h3>
                {record.teaBreaks.length === 0 ? (
                  <div
                    className="rounded-xl border p-3.5 text-sm font-semibold"
                    style={{
                      backgroundColor: 'var(--overtime-bg)',
                      borderColor: 'var(--overtime-border)',
                      color: 'var(--overtime-fg)',
                    }}
                  >
                    {t.history.teaBreakNotTakenLabel}
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-color)] rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)]">
                    {record.teaBreaks.map((brk, idx) => (
                      <div
                        key={brk.id}
                        className="p-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <div className="font-mono-tabular">
                          {record.teaBreaks.length > 1 && (
                            <span className="text-[var(--text-secondary)]">#{idx + 1} · </span>
                          )}
                          <span
                            className="font-semibold"
                            style={{ color: 'var(--regular-fg)' }}
                          >
                            {formatTimeDisplay(brk.startTime, settings.timeFormat)} –{' '}
                            {formatTimeDisplay(brk.endTime, settings.timeFormat)}
                          </span>
                          {brk.notes && (
                            <span className="block text-xs text-[var(--text-secondary)] mt-0.5 font-sans">
                              {brk.notes}
                            </span>
                          )}
                        </div>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--text-primary)]">
                          {settings.teaBreaksAreUnpaid
                            ? `(-${brk.durationMinutes} ${t.units.minutes} Unpaid)`
                            : `(${brk.durationMinutes} ${t.units.minutes})`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {record.notes && (
            <div className="border-t border-[var(--border-color)] pt-4">
              <div className="text-xs font-medium text-[var(--text-muted)] mb-1">
                {t.entry.notesLabel}
              </div>
              <p className="text-sm text-[var(--text-primary)]">{record.notes}</p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-[var(--border-color)] flex items-center justify-between gap-3 bg-[var(--bg-surface)]">
          <button
            type="button"
            onClick={() => onDelete(record)}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger-fg)' }}
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.history.deleteBtn}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-color)] text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              {t.history.closeBtn}
            </button>
            <button
              type="button"
              onClick={() => onEdit(record)}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              <span>{t.history.editBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
