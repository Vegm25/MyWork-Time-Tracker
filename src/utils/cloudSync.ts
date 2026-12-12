import type { User } from 'firebase/auth';
import {
  Timestamp,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { AppSettings, TeaBreakEntry, WorkRecord } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { APP_SCHEMA_VERSION } from '../version';
import { sanitizeSettings, validateWorkRecord } from './storage';
import { computeDurationMinutes, isValidDateStr, isValidHHMM } from './timeCalc';

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const BLUEPRINT_DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
export const BLUEPRINT_TIME_PATTERN = /^[0-9]{2}:[0-9]{2}$/;

export const MAX_UID_LEN = 128;
export const MAX_RECORD_ID_LEN = 64;
export const MAX_EMAIL_LEN = 254;
export const MAX_DISPLAY_NAME_LEN = 120;
export const MAX_COMPANY_LEN = 120;
export const MAX_NOTES_LEN = 500;
export const MAX_TEA_NOTE_LEN = 200;
export const MAX_TEA_BREAKS = 10;

export function toCanonicalRecordId(workDate: string): string {
  const safeDate = BLUEPRINT_DATE_PATTERN.test(workDate) ? workDate : 'unknown';
  return `rec_${safeDate}`.slice(0, MAX_RECORD_ID_LEN);
}

function clampInt(val: unknown, min: number, max: number, fallback = 0): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
  return Math.min(max, Math.max(min, num));
}

function safeStr(val: unknown, maxLen: number): string {
  return (typeof val === 'string' ? val : '').slice(0, maxLen);
}

function safeTime(val: unknown, fallback = '00:00'): string {
  return typeof val === 'string' && BLUEPRINT_TIME_PATTERN.test(val) && isValidHHMM(val)
    ? val
    : fallback;
}

function safeDate(val: unknown, fallback: string): string {
  return typeof val === 'string' && BLUEPRINT_DATE_PATTERN.test(val) && isValidDateStr(val)
    ? val
    : fallback;
}

function timestampToIso(val: unknown, fallback?: string): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return fallback || new Date().toISOString();
}

export function serializeWorkRecordMutableFields(record: WorkRecord, ownerId: string) {
  const safeWorkDate = safeDate(record.workDate, '2026-01-01');
  const dayType =
    record.dayType === 'weekly_off' ||
    record.dayType === 'sick_leave' ||
    record.dayType === 'personal_leave'
      ? record.dayType
      : 'work';

  const teaBreaks: TeaBreakEntry[] = Array.isArray(record.teaBreaks)
    ? record.teaBreaks.slice(0, MAX_TEA_BREAKS).map((b, idx) => {
        const startTime = safeTime(b.startTime, '07:00');
        const endTime = safeTime(b.endTime, '07:15');
        const safeIdRaw = safeStr(b.id, 64).replace(/[^a-zA-Z0-9_-]/g, '_');
        return {
          id: safeIdRaw || `tb_${idx}_${safeWorkDate}`,
          startTime,
          endTime,
          durationMinutes: clampInt(
            b.durationMinutes,
            0,
            1440,
            computeDurationMinutes(startTime, endTime)
          ),
          notes: safeStr(b.notes, MAX_TEA_NOTE_LEN),
        };
      })
    : [];

  const postTime = {
    recorded: Boolean(record.postTime?.recorded),
    date: safeDate(record.postTime?.date, safeWorkDate),
    startTime: safeTime(record.postTime?.startTime, '09:00'),
    endTime: safeTime(record.postTime?.endTime, '09:30'),
    durationMinutes: clampInt(record.postTime?.durationMinutes, 0, 1440, 0),
    completed: Boolean(record.postTime?.completed),
  };

  return {
    dayType,
    companyName: safeStr(record.companyName, MAX_COMPANY_LEN),
    companyLocation: safeStr(record.companyLocation, MAX_COMPANY_LEN),
    startTime: safeTime(record.startTime, '00:00'),
    finishTime: safeTime(record.finishTime, '00:00'),
    crossesMidnight: Boolean(record.crossesMidnight),
    totalElapsedMinutes: clampInt(record.totalElapsedMinutes, 0, 2880, 0),
    postTime,
    teaBreaks,
    totalTeaBreakMinutes: clampInt(
      teaBreaks.reduce((s, b) => s + b.durationMinutes, 0),
      0,
      1440,
      0
    ),
    actualWorkingMinutes: clampInt(record.actualWorkingMinutes, 0, 2880, 0),
    regularMinutes: clampInt(record.regularMinutes, 0, 1440, 0),
    overtimeMinutes: clampInt(record.overtimeMinutes, 0, 2880, 0),
    untakenPostTimeOtMinutes: clampInt(record.untakenPostTimeOtMinutes, 0, 240, 0),
    calculationMethod: record.calculationMethod === 'scheduled_finish' ? 'scheduled_finish' : 'actual',
    notes: safeStr(record.notes, MAX_NOTES_LEN),
    ownerId: safeStr(ownerId, MAX_UID_LEN),
    workDate: safeWorkDate,
  };
}

export function serializeSettingsMutableFields(settings: AppSettings) {
  const s = sanitizeSettings(settings, APP_SCHEMA_VERSION);
  const workDays = Array.from(
    new Set(s.workDaysOfWeek.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))
  ).slice(0, 7);

  return {
    schemaVersion: clampInt(APP_SCHEMA_VERSION, 1, 20, 4),
    companyName: safeStr(s.companyName, MAX_COMPANY_LEN),
    companyLocation: safeStr(s.companyLocation, MAX_COMPANY_LEN),
    regularStartTime: safeTime(s.regularStartTime, '04:00'),
    regularFinishTime: safeTime(s.regularFinishTime, '11:30'),
    regularWorkingMinutes: clampInt(s.regularWorkingMinutes, 60, 1440, 420),
    regularPostStartTime: safeTime(s.regularPostStartTime, '09:00'),
    regularPostFinishTime: safeTime(s.regularPostFinishTime, '09:30'),
    defaultPostTimeMinutes: clampInt(s.defaultPostTimeMinutes, 0, 240, 30),
    regularTeaBreakStartTime: safeTime(s.regularTeaBreakStartTime, '07:00'),
    regularTeaBreakFinishTime: safeTime(s.regularTeaBreakFinishTime, '07:15'),
    overtimeMethod: s.overtimeMethod === 'scheduled_finish' ? 'scheduled_finish' : 'actual',
    postTimeIsUnpaid: Boolean(s.postTimeIsUnpaid),
    teaBreaksAreUnpaid: Boolean(s.teaBreaksAreUnpaid),
    theme: s.theme,
    language: s.language,
    timeFormat: s.timeFormat,
    workDaysOfWeek: workDays,
  };
}

export function parseCloudWorkRecord(raw: Record<string, unknown>, docId: string): WorkRecord | null {
  const candidate = {
    ...raw,
    id: typeof raw.id === 'string' && raw.id ? raw.id : docId,
    createdAt: timestampToIso(raw.createdAt),
    updatedAt: timestampToIso(raw.updatedAt),
  };
  return validateWorkRecord(candidate);
}

export function parseCloudSettings(raw: Record<string, unknown>): AppSettings {
  const sv = typeof raw.schemaVersion === 'number' ? raw.schemaVersion : APP_SCHEMA_VERSION;
  return sanitizeSettings(raw, sv);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const docRef = doc(db, 'users', user.uid);
  let exists = false;
  let existingEmail = '';
  let existingName = '';

  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      exists = true;
      const data = snap.data();
      existingEmail = typeof data.email === 'string' ? data.email : '';
      existingName = typeof data.displayName === 'string' ? data.displayName : '';
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const email = safeStr(user.email || `${user.uid}@user.local`, MAX_EMAIL_LEN);
  const displayName = safeStr(user.displayName || '', MAX_DISPLAY_NAME_LEN);

  if (!exists) {
    try {
      await setDoc(docRef, {
        uid: safeStr(user.uid, MAX_UID_LEN),
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else if (existingEmail !== email || existingName !== displayName) {
    try {
      await updateDoc(docRef, {
        email,
        displayName,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function saveWorkRecordToCloud(
  uid: string,
  record: WorkRecord,
  knownRecordIds?: Set<string>
): Promise<void> {
  const recordId = toCanonicalRecordId(record.workDate);
  const path = `users/${uid}/records/${recordId}`;
  const docRef = doc(db, 'users', uid, 'records', recordId);

  let alreadyExists = knownRecordIds ? knownRecordIds.has(recordId) : false;
  if (!alreadyExists) {
    try {
      const snap = await getDoc(docRef);
      alreadyExists = snap.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  const mutable = serializeWorkRecordMutableFields(record, uid);

  if (alreadyExists) {
    const { ownerId: _o, workDate: _w, ...updateFields } = mutable;
    try {
      await updateDoc(docRef, {
        ...updateFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(docRef, {
        id: recordId,
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownRecordIds?.add(recordId);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteWorkRecordFromCloud(
  uid: string,
  workDate: string,
  rawId?: string
): Promise<void> {
  const canonicalId = toCanonicalRecordId(workDate);
  const canonicalPath = `users/${uid}/records/${canonicalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'records', canonicalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, canonicalPath);
  }

  if (
    rawId &&
    rawId !== canonicalId &&
    rawId.length <= MAX_RECORD_ID_LEN &&
    BLUEPRINT_ID_PATTERN.test(rawId)
  ) {
    const legacyPath = `users/${uid}/records/${rawId}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'records', rawId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, legacyPath);
    }
  }
}

export async function saveSettingsToCloud(uid: string, settings: AppSettings): Promise<void> {
  const path = `users/${uid}/config/preferences`;
  const docRef = doc(db, 'users', uid, 'config', 'preferences');
  let exists = false;

  try {
    const snap = await getDoc(docRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const mutable = serializeSettingsMutableFields(settings);

  if (exists) {
    try {
      await updateDoc(docRef, {
        ...mutable,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(docRef, {
        ownerId: safeStr(uid, MAX_UID_LEN),
        ...mutable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function syncLocalRecordsToCloudBatch(
  uid: string,
  recordsToUpload: WorkRecord[],
  knownCloudIds: Set<string>
): Promise<number> {
  if (recordsToUpload.length === 0) return 0;

  let uploaded = 0;
  const CHUNK_SIZE = 300;
  for (let i = 0; i < recordsToUpload.length; i += CHUNK_SIZE) {
    const chunk = recordsToUpload.slice(i, i + CHUNK_SIZE);
    const batch = writeBatch(db);
    for (const rec of chunk) {
      const recordId = toCanonicalRecordId(rec.workDate);
      const docRef = doc(db, 'users', uid, 'records', recordId);
      const mutable = serializeWorkRecordMutableFields(rec, uid);
      if (knownCloudIds.has(recordId)) {
        const { ownerId: _o, workDate: _w, ...updateFields } = mutable;
        batch.update(docRef, {
          ...updateFields,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(docRef, {
          id: recordId,
          ...mutable,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        knownCloudIds.add(recordId);
      }
      uploaded++;
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/records`);
    }
  }
  return uploaded;
}
