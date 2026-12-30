import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  calculateDailyPoints,
  createEmptyDailyLog,
  EMPTY_KHATMAH_MASK,
  type DailyLogData,
  type GheebahStatus,
  type IntentionOutcome,
  LIMITS,
  type RedemptionRecord,
  type RewardItem,
  type UserSettings,
} from '../types';

function clampInt(val: number, min: number, max: number): number {
  const n = Math.round(Number.isFinite(val) ? val : 0);
  return Math.min(max, Math.max(min, n));
}

function sanitizeTime(val: string): string {
  const trimmed = (val || '').trim().slice(0, 5);
  return /^(|[0-2][0-9]:[0-5][0-9])$/.test(trimmed) ? trimmed : '';
}

function sanitizeTargetTime(val: string): string {
  const trimmed = (val || '').trim().slice(0, 5);
  return /^[0-2][0-9]:[0-5][0-9]$/.test(trimmed) ? trimmed : '05:00';
}

function sanitizeKhatmahMask(mask: string): string {
  if (typeof mask === 'string' && /^[01]{30}$/.test(mask)) {
    return mask;
  }
  return EMPTY_KHATMAH_MASK;
}

function sanitizeOptionalDateKey(val: string): string {
  const trimmed = (val || '').trim().slice(0, 10);
  return /^(|[0-9]{4}-[0-9]{2}-[0-9]{2})$/.test(trimmed) ? trimmed : '';
}

function sanitizeDailyLog(log: DailyLogData, uid: string, dateKey: string): DailyLogData {
  const gheebahStatus: GheebahStatus =
    log.gheebahStatus === 'pure' || log.gheebahStatus === 'slipped' ? log.gheebahStatus : 'pending';
  const intentionOutcome: IntentionOutcome =
    log.intentionOutcome === 'achieved' || log.intentionOutcome === 'attempted'
      ? log.intentionOutcome
      : 'active';

  const clean: DailyLogData = {
    ownerId: uid,
    dateKey,
    wokeEarly: Boolean(log.wokeEarly),
    wakeTime: sanitizeTime(log.wakeTime),
    stayedAwake: Boolean(log.stayedAwake),
    qiyamPrayed: Boolean(log.qiyamPrayed),
    istighfarCount: clampInt(log.istighfarCount, 0, LIMITS.maxIstighfar),
    morningAdhkar: Boolean(log.morningAdhkar),
    quranWird: Boolean(log.quranWird),
    quranNote: (log.quranNote || '').slice(0, LIMITS.maxQuranNote),
    tajDhikrCount: clampInt(log.tajDhikrCount, 0, LIMITS.maxTajDhikr),
    eveningAdhkar: Boolean(log.eveningAdhkar),
    salawatCount: clampInt(log.salawatCount, 0, LIMITS.maxSalawat),
    yaqeenStudied: Boolean(log.yaqeenStudied),
    yaqeenApplied: Boolean(log.yaqeenApplied),
    yaqeenNote: (log.yaqeenNote || '').slice(0, LIMITS.maxNote),
    gheebahStatus,
    gheebahResistedCount: clampInt(log.gheebahResistedCount || 0, 0, LIMITS.maxGheebahCounter),
    gheebahSlippedCount: clampInt(log.gheebahSlippedCount || 0, 0, LIMITS.maxGheebahCounter),
    gheebahNote: (log.gheebahNote || '').slice(0, LIMITS.maxNote),
    kaffarahDone: Boolean(log.kaffarahDone),
    heartGoodCount: clampInt(log.heartGoodCount || 0, 0, LIMITS.maxHeartCounter),
    heartSinCount: clampInt(log.heartSinCount || 0, 0, LIMITS.maxHeartCounter),
    heartTawbahCount: clampInt(log.heartTawbahCount || 0, 0, LIMITS.maxHeartCounter),
    heartNote: (log.heartNote || '').slice(0, LIMITS.maxHeartNote),
    intentionText: (log.intentionText || '').slice(0, LIMITS.maxNote),
    intentionAttemptNote: (log.intentionAttemptNote || '').slice(0, LIMITS.maxNote),
    intentionOutcome,
    pointsEarned: 0,
  };
  clean.pointsEarned = calculateDailyPoints(clean);
  return clean;
}

function buildFullFields(clean: DailyLogData) {
  return {
    wokeEarly: clean.wokeEarly,
    wakeTime: clean.wakeTime,
    stayedAwake: clean.stayedAwake,
    qiyamPrayed: clean.qiyamPrayed,
    istighfarCount: clean.istighfarCount,
    morningAdhkar: clean.morningAdhkar,
    quranWird: clean.quranWird,
    quranNote: clean.quranNote,
    tajDhikrCount: clean.tajDhikrCount,
    eveningAdhkar: clean.eveningAdhkar,
    salawatCount: clean.salawatCount,
    yaqeenStudied: clean.yaqeenStudied,
    yaqeenApplied: clean.yaqeenApplied,
    yaqeenNote: clean.yaqeenNote,
    gheebahStatus: clean.gheebahStatus,
    gheebahResistedCount: clean.gheebahResistedCount,
    gheebahSlippedCount: clean.gheebahSlippedCount,
    gheebahNote: clean.gheebahNote,
    kaffarahDone: clean.kaffarahDone,
    heartGoodCount: clean.heartGoodCount,
    heartSinCount: clean.heartSinCount,
    heartTawbahCount: clean.heartTawbahCount,
    heartNote: clean.heartNote,
    intentionText: clean.intentionText,
    intentionAttemptNote: clean.intentionAttemptNote,
    intentionOutcome: clean.intentionOutcome,
    pointsEarned: clean.pointsEarned,
  };
}

function buildCreatePayload(clean: DailyLogData) {
  return {
    ownerId: clean.ownerId,
    dateKey: clean.dateKey,
    ...buildFullFields(clean),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function loadUserSettings(uid: string): Promise<UserSettings | null> {
  const path = `users/${uid}/settings/main`;
  try {
    const snap = await getDoc(doc(db, path));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<UserSettings>;
    return {
      ownerId: uid,
      wakeTargetTime: sanitizeTargetTime(raw.wakeTargetTime || '05:00'),
      khatmahDoneJuz: sanitizeKhatmahMask(raw.khatmahDoneJuz || EMPTY_KHATMAH_MASK),
      khatmahStartDate: sanitizeOptionalDateKey(raw.khatmahStartDate || ''),
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSettingsFields(
  uid: string,
  settings: { wakeTargetTime: string; khatmahDoneJuz: string; khatmahStartDate: string },
  exists: boolean
): Promise<{ wakeTargetTime: string; khatmahDoneJuz: string; khatmahStartDate: string }> {
  const path = `users/${uid}/settings/main`;
  const clean = {
    wakeTargetTime: sanitizeTargetTime(settings.wakeTargetTime),
    khatmahDoneJuz: sanitizeKhatmahMask(settings.khatmahDoneJuz),
    khatmahStartDate: sanitizeOptionalDateKey(settings.khatmahStartDate),
  };
  try {
    if (exists) {
      await updateDoc(doc(db, path), {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, path), {
        ownerId: uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadRecentDailyLogs(uid: string): Promise<{
  logs: Record<string, DailyLogData>;
  legacyKeys: Set<string>;
}> {
  const path = `users/${uid}/dailyLogs`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(q);
    const logs: Record<string, DailyLogData> = {};
    const legacyKeys = new Set<string>();
    const requiredNewFields = [
      'gheebahResistedCount',
      'gheebahSlippedCount',
      'heartGoodCount',
      'heartSinCount',
      'heartTawbahCount',
      'heartNote',
    ];

    snap.forEach((docSnap) => {
      const data = docSnap.data() as Partial<DailyLogData>;
      if (requiredNewFields.some((key) => !(key in data))) {
        legacyKeys.add(docSnap.id);
      }
      logs[docSnap.id] = {
        ...createEmptyDailyLog(uid, docSnap.id),
        ...data,
      };
    });
    return { logs, legacyKeys };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTasksSection(
  uid: string,
  dateKey: string,
  nextLog: DailyLogData,
  existsInDb: boolean,
  needsLegacyBackfill: boolean
): Promise<DailyLogData> {
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  const clean = sanitizeDailyLog(nextLog, uid, dateKey);
  try {
    if (!existsInDb) {
      await setDoc(doc(db, path), buildCreatePayload(clean));
    } else if (needsLegacyBackfill) {
      await updateDoc(doc(db, path), {
        ...buildFullFields(clean),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, path), {
        wokeEarly: clean.wokeEarly,
        wakeTime: clean.wakeTime,
        stayedAwake: clean.stayedAwake,
        qiyamPrayed: clean.qiyamPrayed,
        istighfarCount: clean.istighfarCount,
        morningAdhkar: clean.morningAdhkar,
        quranWird: clean.quranWird,
        quranNote: clean.quranNote,
        tajDhikrCount: clean.tajDhikrCount,
        eveningAdhkar: clean.eveningAdhkar,
        salawatCount: clean.salawatCount,
        pointsEarned: clean.pointsEarned,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCharacterSection(
  uid: string,
  dateKey: string,
  nextLog: DailyLogData,
  existsInDb: boolean,
  needsLegacyBackfill: boolean
): Promise<DailyLogData> {
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  const clean = sanitizeDailyLog(nextLog, uid, dateKey);
  try {
    if (!existsInDb) {
      await setDoc(doc(db, path), buildCreatePayload(clean));
    } else if (needsLegacyBackfill) {
      await updateDoc(doc(db, path), {
        ...buildFullFields(clean),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, path), {
        yaqeenStudied: clean.yaqeenStudied,
        yaqeenApplied: clean.yaqeenApplied,
        yaqeenNote: clean.yaqeenNote,
        gheebahStatus: clean.gheebahStatus,
        gheebahResistedCount: clean.gheebahResistedCount,
        gheebahSlippedCount: clean.gheebahSlippedCount,
        gheebahNote: clean.gheebahNote,
        kaffarahDone: clean.kaffarahDone,
        pointsEarned: clean.pointsEarned,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveHeartSection(
  uid: string,
  dateKey: string,
  nextLog: DailyLogData,
  existsInDb: boolean,
  needsLegacyBackfill: boolean
): Promise<DailyLogData> {
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  const clean = sanitizeDailyLog(nextLog, uid, dateKey);
  try {
    if (!existsInDb) {
      await setDoc(doc(db, path), buildCreatePayload(clean));
    } else if (needsLegacyBackfill) {
      await updateDoc(doc(db, path), {
        ...buildFullFields(clean),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, path), {
        heartGoodCount: clean.heartGoodCount,
        heartSinCount: clean.heartSinCount,
        heartTawbahCount: clean.heartTawbahCount,
        heartNote: clean.heartNote,
        pointsEarned: clean.pointsEarned,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveIntentionSection(
  uid: string,
  dateKey: string,
  nextLog: DailyLogData,
  existsInDb: boolean,
  needsLegacyBackfill: boolean
): Promise<DailyLogData> {
  const path = `users/${uid}/dailyLogs/${dateKey}`;
  const clean = sanitizeDailyLog(nextLog, uid, dateKey);
  try {
    if (!existsInDb) {
      await setDoc(doc(db, path), buildCreatePayload(clean));
    } else if (needsLegacyBackfill) {
      await updateDoc(doc(db, path), {
        ...buildFullFields(clean),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, path), {
        intentionText: clean.intentionText,
        intentionAttemptNote: clean.intentionAttemptNote,
        intentionOutcome: clean.intentionOutcome,
        pointsEarned: clean.pointsEarned,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadRewards(uid: string): Promise<RewardItem[]> {
  const path = `users/${uid}/rewards`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<RewardItem, 'id'>),
      }))
      .sort((a, b) => a.cost - b.cost);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReward(uid: string, title: string, cost: number): Promise<RewardItem> {
  const path = `users/${uid}/rewards`;
  const cleanTitle = title.trim().slice(0, LIMITS.maxRewardTitle);
  const cleanCost = clampInt(cost, LIMITS.minRewardCost, LIMITS.maxRewardCost);
  if (!cleanTitle) {
    throw new Error('عنوان المكافأة مطلوب.');
  }
  try {
    const ref = await addDoc(collection(db, path), {
      ownerId: uid,
      title: cleanTitle,
      cost: cleanCost,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      ownerId: uid,
      title: cleanTitle,
      cost: cleanCost,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeReward(uid: string, rewardId: string): Promise<void> {
  const path = `users/${uid}/rewards/${rewardId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadRedemptions(uid: string): Promise<RedemptionRecord[]> {
  const path = `users/${uid}/redemptions`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<RedemptionRecord, 'id'>),
      }))
      .sort((a, b) => {
        const aSec = a.redeemedAt?.seconds ?? 0;
        const bSec = b.redeemedAt?.seconds ?? 0;
        return bSec - aSec;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function redeemReward(uid: string, reward: RewardItem): Promise<RedemptionRecord> {
  const path = `users/${uid}/redemptions`;
  const cleanTitle = reward.title.trim().slice(0, LIMITS.maxRewardTitle);
  const cleanCost = clampInt(reward.cost, LIMITS.minRewardCost, LIMITS.maxRewardCost);
  try {
    const ref = await addDoc(collection(db, path), {
      ownerId: uid,
      rewardId: reward.id,
      rewardTitle: cleanTitle,
      cost: cleanCost,
      redeemedAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      ownerId: uid,
      rewardId: reward.id,
      rewardTitle: cleanTitle,
      cost: cleanCost,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
