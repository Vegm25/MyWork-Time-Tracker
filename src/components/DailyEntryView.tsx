import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Moon,
  Coffee,
  Clock,
  Building2,
  CalendarOff,
} from 'lucide-react';
import type { AppSettings, DayType, PostTimeEntry, TeaBreakEntry, WorkRecord } from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  addDaysToDateStr,
  buildWorkRecord,
  calculateWorkMetrics,
  computeDurationMinutes,
  createId,
  formatCompanyDisplay,
  formatDateDDMMYYYY,
  formatMinutesToHoursMins,
  formatTimeDisplay,
  getTodayDateStr,
  isValidDateStr,
  isValidHHMM,
  parseTimeToMinutes,
} from '../utils/timeCalc';
import { DateInputField } from './DateInputField';

interface DailyEntryViewProps {
  settings: AppSettings;
  records: WorkRecord[];
  editingRecord: WorkRecord | null;
  initialDate?: string | null;
  t: TranslationDict;
  onSave: (record: WorkRecord, isEdit: boolean) => void;
  onCancel: () => void;
  onSelectExistingForEdit: (record: WorkRecord) => void;
}

function getDefaultPostTimes(settings: AppSettings): { start: string; end: string } {
  return {
    start: settings.regularPostStartTime,
    end: settings.regularPostFinishTime,
  };
}

function createDefaultTeaBreak(settings: AppSettings): TeaBreakEntry {
  return {
    id: createId(),
    startTime: settings.regularTeaBreakStartTime,
    endTime: settings.regularTeaBreakFinishTime,
    durationMinutes: computeDurationMinutes(
      settings.regularTeaBreakStartTime,
      settings.regularTeaBreakFinishTime
    ),
    notes: '',
  };
}

export const DailyEntryView: React.FC<DailyEntryViewProps> = ({
  settings,
  records,
  editingRecord,
  initialDate,
  t,
  onSave,
  onCancel,
  onSelectExistingForEdit,
}) => {
  const defaultPost = getDefaultPostTimes(settings);
  const unitLabels = { h: t.units.h, m: t.units.m };
  const companyDisplay = formatCompanyDisplay(settings.companyName, settings.companyLocation);

  const [workDate, setWorkDate] = useState<string>(
    editingRecord?.workDate || initialDate || getTodayDateStr()
  );
  const [dayType, setDayType] = useState<DayType>(editingRecord?.dayType || 'work');
  const [startTime, setStartTime] = useState<string>(
    editingRecord && editingRecord.dayType === 'work'
      ? editingRecord.startTime
      : settings.regularStartTime
  );
  const [finishTime, setFinishTime] = useState<string>(
    editingRecord && editingRecord.dayType === 'work'
      ? editingRecord.finishTime
      : settings.regularFinishTime
  );
  const [crossesMidnight, setCrossesMidnight] = useState<boolean>(
    editingRecord?.crossesMidnight ?? false
  );

  const [postRecorded, setPostRecorded] = useState<boolean>(
    editingRecord ? editingRecord.postTime.recorded : false
  );
  const [postDate, setPostDate] = useState<string>(
    editingRecord?.postTime.date || editingRecord?.workDate || initialDate || getTodayDateStr()
  );
  const [postStart, setPostStart] = useState<string>(
    editingRecord?.postTime.startTime || defaultPost.start
  );
  const [postEnd, setPostEnd] = useState<string>(
    editingRecord?.postTime.endTime || defaultPost.end
  );
  const [postCompleted, setPostCompleted] = useState<boolean>(
    editingRecord ? editingRecord.postTime.completed : false
  );

  const [teaBreaks, setTeaBreaks] = useState<TeaBreakEntry[]>(() =>
    editingRecord ? editingRecord.teaBreaks : []
  );
  const [notes, setNotes] = useState<string>(editingRecord?.notes || '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingRecord) {
      setWorkDate(editingRecord.workDate);
      setDayType(editingRecord.dayType || 'work');
      setStartTime(
        editingRecord.dayType === 'work' ? editingRecord.startTime : settings.regularStartTime
      );
      setFinishTime(
        editingRecord.dayType === 'work' ? editingRecord.finishTime : settings.regularFinishTime
      );
      setCrossesMidnight(editingRecord.crossesMidnight);
      setPostRecorded(editingRecord.postTime.recorded);
      setPostDate(editingRecord.postTime.date);
      setPostStart(editingRecord.postTime.startTime);
      setPostEnd(editingRecord.postTime.endTime);
      setPostCompleted(editingRecord.postTime.completed);
      setTeaBreaks(editingRecord.teaBreaks.map((b) => ({ ...b })));
      setNotes(editingRecord.notes);
      setErrorMsg(null);
    } else if (initialDate) {
      const dp = getDefaultPostTimes(settings);
      setWorkDate(initialDate);
      setDayType('work');
      setStartTime(settings.regularStartTime);
      setFinishTime(settings.regularFinishTime);
      setCrossesMidnight(
        parseTimeToMinutes(settings.regularFinishTime) <
          parseTimeToMinutes(settings.regularStartTime)
      );
      setPostRecorded(false);
      setPostDate(initialDate);
      setPostStart(dp.start);
      setPostEnd(dp.end);
      setPostCompleted(false);
      setTeaBreaks([]);
      setNotes('');
      setErrorMsg(null);
    }
  }, [editingRecord, initialDate, settings]);

  const handleTimeChange = (newStart: string, newFinish: string) => {
    setStartTime(newStart);
    setFinishTime(newFinish);
    if (isValidHHMM(newStart) && isValidHHMM(newFinish)) {
      const s = parseTimeToMinutes(newStart);
      const e = parseTimeToMinutes(newFinish);
      if (e < s) {
        setCrossesMidnight(true);
      } else if (e > s) {
        setCrossesMidnight(false);
      }
    }
  };

  const duplicateRecord = useMemo(() => {
    if (editingRecord) return null;
    return records.find((r) => r.workDate === workDate) || null;
  }, [editingRecord, records, workDate]);

  const currentPostEntry: PostTimeEntry = useMemo(
    () => ({
      recorded: postRecorded,
      date: postDate || workDate,
      startTime: postStart,
      endTime: postEnd,
      durationMinutes: postRecorded ? computeDurationMinutes(postStart, postEnd) : 0,
      completed: postCompleted,
    }),
    [postRecorded, postDate, workDate, postStart, postEnd, postCompleted]
  );

  const liveMetrics = useMemo(
    () =>
      calculateWorkMetrics(
        {
          dayType,
          startTime,
          finishTime,
          crossesMidnight,
          postTime: currentPostEntry,
          teaBreaks,
        },
        settings
      ),
    [dayType, startTime, finishTime, crossesMidnight, currentPostEntry, teaBreaks, settings]
  );

  const handleAddTeaBreak = () => {
    const breakStart = settings.regularTeaBreakStartTime;
    const breakEnd = settings.regularTeaBreakFinishTime;
    const newBreak: TeaBreakEntry = {
      id: createId(),
      startTime: breakStart,
      endTime: breakEnd,
      durationMinutes: computeDurationMinutes(breakStart, breakEnd),
      notes: '',
    };
    setTeaBreaks((prev) => [...prev, newBreak]);
  };

  const handleUpdateBreak = (
    id: string,
    field: 'startTime' | 'endTime' | 'notes',
    value: string
  ) => {
    setTeaBreaks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const updated = { ...b, [field]: value };
        updated.durationMinutes = computeDurationMinutes(updated.startTime, updated.endTime);
        return updated;
      })
    );
  };

  const handleRemoveBreak = (id: string) => {
    setTeaBreaks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleTogglePostCompleted = (checked: boolean) => {
    setPostRecorded(checked);
    setPostCompleted(checked);
  };

  const handleUseDefaultSchedule = () => {
    const dp = getDefaultPostTimes(settings);
    setDayType('work');
    setStartTime(settings.regularStartTime);
    setFinishTime(settings.regularFinishTime);
    setCrossesMidnight(
      parseTimeToMinutes(settings.regularFinishTime) <
        parseTimeToMinutes(settings.regularStartTime)
    );
    setPostDate(workDate);
    setPostStart(dp.start);
    setPostEnd(dp.end);
    setErrorMsg(null);
  };

  const handleUseDefaultTeaBreak = () => {
    setTeaBreaks([createDefaultTeaBreak(settings)]);
  };

  const handleUseDefaultPostTime = () => {
    const dp = getDefaultPostTimes(settings);
    setPostRecorded(true);
    setPostCompleted(true);
    setPostDate(
      crossesMidnight && parseTimeToMinutes(dp.end) < parseTimeToMinutes(startTime)
        ? addDaysToDateStr(workDate, 1)
        : workDate
    );
    setPostStart(dp.start);
    setPostEnd(dp.end);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValidDateStr(workDate)) {
      setErrorMsg(t.entry.validationDateRequired);
      return;
    }

    if (dayType === 'work') {
      if (!isValidHHMM(startTime) || !isValidHHMM(finishTime)) {
        setErrorMsg(t.entry.validationTimesRequired);
        return;
      }
      const elapsed = computeDurationMinutes(startTime, finishTime, crossesMidnight);
      if (elapsed <= 0) {
        setErrorMsg(t.entry.validationZeroDuration);
        return;
      }
      if (postRecorded) {
        if (!isValidDateStr(postDate) || !isValidHHMM(postStart) || !isValidHHMM(postEnd)) {
          setErrorMsg(t.entry.validationPostTimeInvalid);
          return;
        }
      }
      for (const b of teaBreaks) {
        if (!isValidHHMM(b.startTime) || !isValidHHMM(b.endTime)) {
          setErrorMsg(t.entry.validationBreakInvalid);
          return;
        }
      }
    }

    const record = buildWorkRecord(
      {
        id: editingRecord?.id || createId(),
        workDate,
        dayType,
        companyName: settings.companyName,
        companyLocation: settings.companyLocation,
        startTime,
        finishTime,
        crossesMidnight,
        postTime: currentPostEntry,
        teaBreaks,
        notes,
        createdAt: editingRecord?.createdAt,
      },
      settings
    );

    onSave(record, Boolean(editingRecord));
  };

  const isWorkDay = dayType === 'work';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border-color)] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {editingRecord ? t.entry.editTitle : t.entry.newTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{t.entry.subtitle}</p>
          {companyDisplay && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <Building2 className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {t.company.workplacePrefix}: {companyDisplay}
              </span>
            </div>
          )}
        </div>

        {isWorkDay && (
          <button
            type="button"
            onClick={handleUseDefaultSchedule}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-sm font-medium text-[var(--text-primary)] transition-colors inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <Clock className="w-4 h-4" />
            <span>{t.entry.useDefaultTimes}</span>
          </button>
        )}
      </div>

      {/* Validation Error */}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border p-4 flex items-center gap-3 text-sm font-medium"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-fg)',
          }}
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Duplicate Date Prevention Notice */}
      {duplicateRecord && (
        <div
          className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{
            backgroundColor: 'var(--overtime-bg)',
            borderColor: 'var(--overtime-border)',
          }}
        >
          <div className="text-sm font-medium text-[var(--text-primary)]">
            {t.entry.duplicateDateNotice}{' '}
            <span className="font-mono-tabular">
              ({formatDateDDMMYYYY(duplicateRecord.workDate)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectExistingForEdit(duplicateRecord)}
            className="min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold bg-[var(--accent)] text-[var(--accent-text)] hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            {t.entry.loadExistingRecord}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Date & Day Type Selector */}
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label
                  htmlFor="work-date"
                  className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                >
                  {t.entry.workDate}
                </label>
                <DateInputField
                  id="work-date"
                  value={workDate}
                  onChange={(nextDate) => {
                    setWorkDate(nextDate);
                    if (!editingRecord) setPostDate(nextDate);
                  }}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <span className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                  {t.dayTypes.label}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      ['work', t.dayTypes.work],
                      ['weekly_off', t.dayTypes.weekly_off],
                      ['sick_leave', t.dayTypes.sick_leave],
                      ['personal_leave', t.dayTypes.personal_leave],
                    ] as [DayType, string][]
                  ).map(([dt, label]) => {
                    const active = dayType === dt;
                    return (
                      <button
                        key={dt}
                        type="button"
                        onClick={() => setDayType(dt)}
                        className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                            : 'border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {!isWorkDay ? (
              <div
                className="rounded-xl border border-[var(--border-color)] p-4 flex items-center gap-3 text-sm"
                style={{ backgroundColor: 'var(--accent-soft)' }}
              >
                <CalendarOff className="w-5 h-5 text-[var(--accent)] shrink-0" />
                <span className="text-[var(--text-primary)] font-medium">
                  {t.dayTypes.leaveSummaryNotice}
                </span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-color)]">
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="start-time"
                        className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                      >
                        {t.entry.actualStartTime}
                      </label>
                      <input
                        id="start-time"
                        type="time"
                        value={startTime}
                        onChange={(e) => handleTimeChange(e.target.value, finishTime)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        required
                      />
                    </div>

                    {/* Post Time Completed Radio Toggle directly below Actual Start Time */}
                    <div
                      className="rounded-xl border p-3 space-y-1 transition-colors"
                      style={{
                        backgroundColor: postRecorded
                          ? 'var(--regular-bg)'
                          : 'var(--overtime-bg)',
                        borderColor: postRecorded
                          ? 'var(--regular-border)'
                          : 'var(--overtime-border)',
                      }}
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={postRecorded}
                          onChange={(e) => handleTogglePostCompleted(e.target.checked)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            borderColor: postRecorded
                              ? 'var(--regular-fg)'
                              : 'var(--overtime-fg)',
                            backgroundColor: 'var(--bg-surface)',
                          }}
                        >
                          {postRecorded && (
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: 'var(--regular-fg)' }}
                            />
                          )}
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
                          {postRecorded && (
                            <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--regular-fg)' }} />
                          )}
                          <span>{t.entry.postTimeCompleted}</span>
                        </span>
                      </label>
                      <div
                        className="text-xs font-semibold pl-7"
                        style={{
                          color: postRecorded ? 'var(--regular-fg)' : 'var(--overtime-fg)',
                        }}
                      >
                        {postRecorded
                          ? `${t.entry.postTimeSection} · ${t.entry.deductedAsUnpaid}`
                          : t.entry.postTimeNotTakenBtn}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="finish-time"
                        className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5"
                      >
                        {t.entry.actualFinishTime}
                      </label>
                      <input
                        id="finish-time"
                        type="time"
                        value={finishTime}
                        onChange={(e) => handleTimeChange(startTime, e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        required
                      />
                    </div>

                    <div className="pt-1">
                      <label className="inline-flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={crossesMidnight}
                          onChange={(e) => setCrossesMidnight(e.target.checked)}
                          className="mt-0.5 w-5 h-5 rounded accent-[var(--accent)] cursor-pointer"
                        />
                        <span>
                          <span className="text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5">
                            <Moon className="w-4 h-4 text-[var(--text-muted)]" />
                            {t.entry.crossesMidnight}
                          </span>
                          <span className="block text-xs text-[var(--text-muted)] mt-0.5">
                            {t.entry.crossesMidnightHint}
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {isWorkDay && (
            <>
              {/* Dedicated Post Time (30 mins) Box — shown only when Post Time Completed is ticked */}
              {postRecorded && (
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-[var(--text-primary)]">
                        {t.entry.postTimeSection}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {t.entry.postTimeDesc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleUseDefaultPostTime}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                    >
                      {t.entry.useDefaultPostTime} ({settings.defaultPostTimeMinutes}
                      {t.units.m})
                    </button>
                  </div>

                  <div className="pt-2 space-y-4 border-t border-[var(--border-color)]">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                      <div>
                        <label
                          htmlFor="post-date"
                          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                        >
                          {t.entry.postTimeDate}
                        </label>
                        <DateInputField
                          id="post-date"
                          value={postDate}
                          onChange={(nextDate) => setPostDate(nextDate)}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="post-start"
                          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                        >
                          {t.entry.postTimeStart}
                        </label>
                        <input
                          id="post-start"
                          type="time"
                          value={postStart}
                          onChange={(e) => setPostStart(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="post-end"
                          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                        >
                          {t.entry.postTimeEnd}
                        </label>
                        <input
                          id="post-end"
                          type="time"
                          value={postEnd}
                          onChange={(e) => setPostEnd(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        />
                      </div>
                      <div className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-muted)] flex flex-col justify-center">
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {t.entry.postTimeDuration}
                        </span>
                        <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                          {currentPostEntry.durationMinutes} {t.units.minutes}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tea Breaks (Paid — Optional Completed Toggle) */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--text-primary)] inline-flex items-center gap-2">
                      <Coffee className="w-4 h-4 text-[var(--text-muted)]" />
                      <span>{t.entry.teaBreaksSection}</span>
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {t.entry.teaBreaksDesc}
                    </p>
                  </div>

                  {teaBreaks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={handleUseDefaultTeaBreak}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {t.entry.useDefaultTeaBreak} (
                        {computeDurationMinutes(
                          settings.regularTeaBreakStartTime,
                          settings.regularTeaBreakFinishTime
                        )}
                        {t.units.m})
                      </button>
                      <button
                        type="button"
                        onClick={handleAddTeaBreak}
                        className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[var(--accent-soft)] hover:opacity-90 text-xs font-semibold text-[var(--accent)] transition-opacity inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{t.entry.addTeaBreak}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Optional Completed Radio Toggle for Tea Breaks (Paid) */}
                <div
                  className="rounded-xl border p-3 transition-colors"
                  style={{
                    backgroundColor:
                      teaBreaks.length > 0 ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor:
                      teaBreaks.length > 0 ? 'var(--accent)' : 'var(--border-color)',
                  }}
                >
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={teaBreaks.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          if (teaBreaks.length === 0) {
                            setTeaBreaks([createDefaultTeaBreak(settings)]);
                          }
                        } else {
                          setTeaBreaks([]);
                        }
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                      style={{
                        borderColor:
                          teaBreaks.length > 0 ? 'var(--regular-fg)' : 'var(--border-color)',
                        backgroundColor: 'var(--bg-surface)',
                      }}
                    >
                      {teaBreaks.length > 0 && (
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: 'var(--regular-fg)' }}
                        />
                      )}
                    </span>
                    <span className="text-sm font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5">
                      {teaBreaks.length > 0 && (
                        <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--regular-fg)' }} />
                      )}
                      <span>{t.entry.teaBreakCompleted}</span>
                    </span>
                  </label>
                </div>

                {teaBreaks.length === 0 ? (
                  <div
                    className="rounded-xl border p-3.5 text-xs font-medium"
                    style={{
                      backgroundColor: 'var(--regular-bg)',
                      borderColor: 'var(--regular-border)',
                      color: 'var(--regular-fg)',
                    }}
                  >
                    {t.entry.teaBreakNotTakenNote}
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-color)] border-t border-[var(--border-color)]">
                    {teaBreaks.map((brk, index) => {
                      const dur = computeDurationMinutes(brk.startTime, brk.endTime);
                      return (
                        <div key={brk.id} className="py-4 space-y-3">
                          <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
                            <span className="font-mono-tabular">
                              {teaBreaks.length > 1 ? `#${index + 1} · ` : ''}
                              {formatTimeDisplay(brk.startTime, settings.timeFormat)} –{' '}
                              {formatTimeDisplay(brk.endTime, settings.timeFormat)} ({dur}{' '}
                              {t.units.m})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveBreak(brk.id)}
                              className="min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium hover:bg-[var(--danger-bg)] transition-colors inline-flex items-center gap-1 cursor-pointer"
                              style={{ color: 'var(--danger-fg)' }}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.entry.removeBreak}</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                            <div className="sm:col-span-3">
                              <label className="block text-xs text-[var(--text-muted)] mb-1">
                                {t.entry.breakStart}
                              </label>
                              <input
                                type="time"
                                value={brk.startTime}
                                onChange={(e) =>
                                  handleUpdateBreak(brk.id, 'startTime', e.target.value)
                                }
                                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <label className="block text-xs text-[var(--text-muted)] mb-1">
                                {t.entry.breakEnd}
                              </label>
                              <input
                                type="time"
                                value={brk.endTime}
                                onChange={(e) =>
                                  handleUpdateBreak(brk.id, 'endTime', e.target.value)
                                }
                                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                              />
                            </div>
                            <div className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-muted)] flex flex-col justify-center">
                              <span className="text-[10px] text-[var(--text-muted)]">
                                {t.entry.breakDuration}
                              </span>
                              <span className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                                {dur} {t.units.m}
                              </span>
                            </div>
                            <div className="sm:col-span-4">
                              <label className="block text-xs text-[var(--text-muted)] mb-1">
                                {t.entry.breakNotes}
                              </label>
                              <input
                                type="text"
                                value={brk.notes}
                                onChange={(e) =>
                                  handleUpdateBreak(brk.id, 'notes', e.target.value)
                                }
                                placeholder={t.entry.breakNotesPlaceholder}
                                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Notes */}
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <label
              htmlFor="shift-notes"
              className="block text-sm font-medium text-[var(--text-secondary)] mb-2"
            >
              {t.entry.notesLabel}
            </label>
            <textarea
              id="shift-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.entry.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
        </div>

        {/* Right Column: Live Calculation Summary & Save */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
            <div className="border-b border-[var(--border-color)] pb-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {t.entry.liveCalculationTitle}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isWorkDay
                  ? settings.overtimeMethod === 'actual'
                    ? t.dashboard.methodActualShort
                    : t.dashboard.methodFinishShort
                  : t.dayTypes[dayType]}
              </p>
            </div>

            {isWorkDay ? (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">{t.entry.totalElapsed}</span>
                  <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {formatMinutesToHoursMins(liveMetrics.totalElapsedMinutes, unitLabels)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[var(--text-secondary)]">{t.entry.postTimeLabel}</span>
                    <span className="block text-[11px] text-[var(--text-muted)]">
                      {postRecorded
                        ? settings.postTimeIsUnpaid
                          ? t.entry.deductedAsUnpaid
                          : t.entry.recordedSeparately
                        : t.entry.addedToOvertime}
                    </span>
                  </div>
                  <span
                    className="font-mono-tabular font-medium"
                    style={{
                      color: !postRecorded ? 'var(--overtime-fg)' : 'var(--text-primary)',
                    }}
                  >
                    {postRecorded
                      ? `-${liveMetrics.postTimeDurationMinutes} ${t.units.m}`
                      : `+${liveMetrics.untakenPostTimeOtMinutes} ${t.units.m} OT`}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[var(--text-secondary)]">{t.entry.teaBreaksTotal}</span>
                    <span className="block text-[11px] text-[var(--text-muted)]">
                      {settings.teaBreaksAreUnpaid
                        ? t.entry.deductedAsUnpaid
                        : liveMetrics.totalTeaBreakMinutes === 0
                        ? t.history.teaBreakNotTakenLabel
                        : t.entry.paidNoDeduction}
                    </span>
                  </div>
                  <span
                    className="font-mono-tabular font-medium"
                    style={{
                      color:
                        liveMetrics.totalTeaBreakMinutes === 0
                          ? 'var(--overtime-fg)'
                          : settings.teaBreaksAreUnpaid
                          ? 'var(--text-primary)'
                          : 'var(--regular-fg)',
                    }}
                  >
                    {liveMetrics.totalTeaBreakMinutes === 0
                      ? t.history.teaBreakNotTakenLabel
                      : settings.teaBreaksAreUnpaid
                      ? `-${liveMetrics.totalTeaBreakMinutes} ${t.units.m}`
                      : `${liveMetrics.totalTeaBreakMinutes} ${t.units.m}`}
                  </span>
                </div>

                <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between">
                  <span className="font-medium text-[var(--text-primary)]">
                    {t.entry.actualWorkingTime}
                  </span>
                  <span
                    className="font-mono-tabular font-bold text-base"
                    style={{
                      color:
                        liveMetrics.actualWorkingMinutes > 0
                          ? 'var(--overtime-fg)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {formatMinutesToHoursMins(liveMetrics.actualWorkingMinutes, unitLabels)}
                  </span>
                </div>

                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface-muted)] p-3.5 flex items-center justify-between">
                  <span className="font-semibold text-sm text-[var(--text-secondary)]">
                    {t.entry.regularWorkingHours}
                  </span>
                  <span className="font-mono-tabular font-bold text-lg text-[var(--text-primary)]">
                    {formatMinutesToHoursMins(liveMetrics.regularMinutes, unitLabels)}
                  </span>
                </div>

                <div
                  className="rounded-xl border p-3.5 flex items-center justify-between"
                  style={{
                    backgroundColor:
                      liveMetrics.overtimeMinutes > 0
                        ? 'var(--regular-bg)'
                        : 'var(--bg-surface-muted)',
                    borderColor:
                      liveMetrics.overtimeMinutes > 0
                        ? 'var(--regular-border)'
                        : 'var(--border-color)',
                  }}
                >
                  <span
                    className="font-semibold text-sm"
                    style={{
                      color:
                        liveMetrics.overtimeMinutes > 0
                          ? 'var(--regular-fg)'
                          : 'var(--text-secondary)',
                    }}
                  >
                    {t.entry.overtimeHours}
                  </span>
                  <span
                    className="font-mono-tabular font-bold text-lg"
                    style={{
                      color:
                        liveMetrics.overtimeMinutes > 0
                          ? 'var(--regular-fg)'
                          : 'var(--text-primary)',
                    }}
                  >
                    {formatMinutesToHoursMins(liveMetrics.overtimeMinutes, unitLabels)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-sm text-[var(--text-secondary)]">
                {t.dayTypes.leaveSummaryNotice}
              </div>
            )}

            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 min-h-[48px] px-5 py-3 rounded-xl font-semibold text-sm bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-text)] transition-colors cursor-pointer"
              >
                {editingRecord ? t.entry.updateRecord : t.entry.saveRecord}
              </button>
              {editingRecord && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="min-h-[48px] px-5 py-3 rounded-xl font-semibold text-sm border border-[var(--border-color)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {t.entry.cancelEdit}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};
