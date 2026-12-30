import type { Timestamp } from 'firebase/firestore';

export type GheebahStatus = 'pending' | 'pure' | 'slipped';
export type IntentionOutcome = 'active' | 'achieved' | 'attempted';
export type ActiveTab = 'today' | 'summary' | 'intentions' | 'character' | 'heart';

export interface UserSettings {
  ownerId: string;
  wakeTargetTime: string;
  khatmahDoneJuz: string;
  khatmahStartDate: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DailyLogData {
  ownerId: string;
  dateKey: string;
  wokeEarly: boolean;
  wakeTime: string;
  stayedAwake: boolean;
  qiyamPrayed: boolean;
  istighfarCount: number;
  morningAdhkar: boolean;
  quranWird: boolean;
  quranNote: string;
  tajDhikrCount: number;
  eveningAdhkar: boolean;
  salawatCount: number;
  yaqeenStudied: boolean;
  yaqeenApplied: boolean;
  yaqeenNote: string;
  gheebahStatus: GheebahStatus;
  gheebahResistedCount: number;
  gheebahSlippedCount: number;
  gheebahNote: string;
  kaffarahDone: boolean;
  heartGoodCount: number;
  heartSinCount: number;
  heartTawbahCount: number;
  heartNote: string;
  intentionText: string;
  intentionAttemptNote: string;
  intentionOutcome: IntentionOutcome;
  pointsEarned: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RewardItem {
  id: string;
  ownerId: string;
  title: string;
  cost: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RedemptionRecord {
  id: string;
  ownerId: string;
  rewardId: string;
  rewardTitle: string;
  cost: number;
  redeemedAt?: Timestamp;
}

export const EMPTY_KHATMAH_MASK = '0'.repeat(30);

export const LIMITS = {
  maxQuranNote: 120,
  maxNote: 500,
  maxHeartNote: 300,
  maxRewardTitle: 100,
  maxIstighfar: 1000,
  maxTajDhikr: 100,
  maxSalawat: 1000,
  maxGheebahCounter: 500,
  maxHeartCounter: 200,
  minRewardCost: 10,
  maxRewardCost: 5000,
  maxPointsPerDay: 200,
} as const;

export const REWARD_POINTS = {
  wokeEarly: 15,
  stayedAwake: 15,
  qiyamPrayed: 15,
  istighfarFull: 15,
  istighfarHalf: 10,
  istighfarStart: 5,
  morningAdhkar: 10,
  quranWird: 15,
  tajDhikrFull: 10,
  eveningAdhkar: 10,
  salawatFull: 15,
  salawatHalf: 10,
  salawatStart: 5,
  yaqeenStudied: 5,
  yaqeenApplied: 10,
  gheebahPure: 15,
  gheebahResistEach: 3,
  gheebahResistCap: 15,
  intentionWritten: 5,
  intentionAchieved: 5,
  heartGoodEach: 2,
  heartGoodCap: 10,
} as const;

export function getTodayDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(startKey: string, endKey: string): number {
  if (!startKey || !endKey) return 0;
  const start = parseDateKey(startKey).getTime();
  const end = parseDateKey(endKey).getTime();
  return Math.floor((end - start) / 86400000);
}

export function formatArabicDate(dateKey: string, options?: Intl.DateTimeFormatOptions): string {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat(
    'ar-SA-u-ca-gregory-nu-latn',
    options ?? { weekday: 'long', day: 'numeric', month: 'long' }
  ).format(date);
}

export function formatArabicShortDay(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'short' }).format(date);
}

export function formatArabicMonthYear(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { month: 'long', year: 'numeric' }).format(date);
}

export function createEmptyDailyLog(ownerId: string, dateKey: string): DailyLogData {
  return {
    ownerId,
    dateKey,
    wokeEarly: false,
    wakeTime: '',
    stayedAwake: false,
    qiyamPrayed: false,
    istighfarCount: 0,
    morningAdhkar: false,
    quranWird: false,
    quranNote: '',
    tajDhikrCount: 0,
    eveningAdhkar: false,
    salawatCount: 0,
    yaqeenStudied: false,
    yaqeenApplied: false,
    yaqeenNote: '',
    gheebahStatus: 'pending',
    gheebahResistedCount: 0,
    gheebahSlippedCount: 0,
    gheebahNote: '',
    kaffarahDone: false,
    heartGoodCount: 0,
    heartSinCount: 0,
    heartTawbahCount: 0,
    heartNote: '',
    intentionText: '',
    intentionAttemptNote: '',
    intentionOutcome: 'active',
    pointsEarned: 0,
  };
}

export function calculateDailyPoints(log: DailyLogData): number {
  let pts = 0;
  if (log.wokeEarly) pts += REWARD_POINTS.wokeEarly;
  if (log.stayedAwake) pts += REWARD_POINTS.stayedAwake;
  if (log.qiyamPrayed) pts += REWARD_POINTS.qiyamPrayed;

  if (log.istighfarCount >= LIMITS.maxIstighfar) pts += REWARD_POINTS.istighfarFull;
  else if (log.istighfarCount >= 500) pts += REWARD_POINTS.istighfarHalf;
  else if (log.istighfarCount >= 100) pts += REWARD_POINTS.istighfarStart;

  if (log.morningAdhkar) pts += REWARD_POINTS.morningAdhkar;
  if (log.quranWird) pts += REWARD_POINTS.quranWird;
  if (log.tajDhikrCount >= LIMITS.maxTajDhikr) pts += REWARD_POINTS.tajDhikrFull;
  if (log.eveningAdhkar) pts += REWARD_POINTS.eveningAdhkar;

  if (log.salawatCount >= LIMITS.maxSalawat) pts += REWARD_POINTS.salawatFull;
  else if (log.salawatCount >= 500) pts += REWARD_POINTS.salawatHalf;
  else if (log.salawatCount >= 100) pts += REWARD_POINTS.salawatStart;

  if (log.yaqeenStudied) pts += REWARD_POINTS.yaqeenStudied;
  if (log.yaqeenApplied) pts += REWARD_POINTS.yaqeenApplied;
  if (log.gheebahStatus === 'pure') pts += REWARD_POINTS.gheebahPure;
  pts += Math.min(REWARD_POINTS.gheebahResistCap, (log.gheebahResistedCount || 0) * REWARD_POINTS.gheebahResistEach);
  pts += Math.min(REWARD_POINTS.heartGoodCap, (log.heartGoodCount || 0) * REWARD_POINTS.heartGoodEach);
  if (log.intentionText.trim().length > 0) pts += REWARD_POINTS.intentionWritten;
  if (log.intentionOutcome === 'achieved' && log.intentionText.trim().length > 0) pts += REWARD_POINTS.intentionAchieved;

  return Math.min(LIMITS.maxPointsPerDay, Math.max(0, pts));
}

export function getCoreTasksCompleted(log: DailyLogData): number {
  let done = 0;
  if (log.qiyamPrayed) done += 1;
  if (log.istighfarCount >= LIMITS.maxIstighfar) done += 1;
  if (log.morningAdhkar) done += 1;
  if (log.quranWird) done += 1;
  if (log.tajDhikrCount >= LIMITS.maxTajDhikr) done += 1;
  if (log.eveningAdhkar) done += 1;
  if (log.salawatCount >= LIMITS.maxSalawat) done += 1;
  return done;
}

export function calculateHeartMetrics(log: DailyLogData) {
  let obediences = 0;
  if (log.wokeEarly) obediences += 1;
  if (log.stayedAwake) obediences += 1;
  if (log.qiyamPrayed) obediences += 1;
  if (log.istighfarCount >= 100) obediences += Math.min(2, Math.floor(log.istighfarCount / 500) + 1);
  if (log.morningAdhkar) obediences += 1;
  if (log.quranWird) obediences += 1;
  if (log.tajDhikrCount >= LIMITS.maxTajDhikr) obediences += 1;
  if (log.eveningAdhkar) obediences += 1;
  if (log.salawatCount >= 100) obediences += Math.min(2, Math.floor(log.salawatCount / 500) + 1);
  if (log.yaqeenApplied) obediences += 1;
  if (log.gheebahStatus === 'pure') obediences += 2;
  obediences += log.gheebahResistedCount || 0;
  obediences += log.heartGoodCount || 0;

  let sins = 0;
  sins += log.gheebahSlippedCount || 0;
  sins += log.heartSinCount || 0;
  if (log.gheebahStatus === 'slipped' && (log.gheebahSlippedCount || 0) === 0) {
    sins += 1;
  }

  const tawbah = log.heartTawbahCount || 0;
  // Each sincere repentance polishes one black spot from the heart
  const effectiveSins = Math.max(0, sins - tawbah);

  const total = obediences + effectiveSins;
  const rawRatio = total === 0 ? 0.5 : obediences / total;
  const weightedScore =
    total === 0 ? 0 : Math.round(((obediences - effectiveSins * 1.4) / Math.max(1, total)) * 100);
  const clampedScore = Math.max(-100, Math.min(100, weightedScore));

  return {
    obediences,
    sins,
    tawbah,
    effectiveSins,
    ratio: rawRatio,
    score: clampedScore,
  };
}

export function countKhatmahDone(mask: string): number {
  let count = 0;
  const safe = mask || EMPTY_KHATMAH_MASK;
  for (let i = 0; i < Math.min(30, safe.length); i++) {
    if (safe[i] === '1') count += 1;
  }
  return count;
}

export function toggleKhatmahJuz(mask: string, juzIndex0: number): string {
  const safe = (mask && mask.length === 30 ? mask : EMPTY_KHATMAH_MASK).split('');
  if (juzIndex0 < 0 || juzIndex0 >= 30) return safe.join('');
  safe[juzIndex0] = safe[juzIndex0] === '1' ? '0' : '1';
  return safe.join('');
}

export const TOTAL_CORE_TASKS = 7;

export function getDayCompletionPercent(log: DailyLogData): number {
  return Math.round((getCoreTasksCompleted(log) / TOTAL_CORE_TASKS) * 100);
}

export interface RewardTier {
  name: string;
  minPoints: number;
  maxPoints: number;
  nextLabel: string;
}

export const REWARD_TIERS: RewardTier[] = [
  { name: 'بداية الفجر', minPoints: 0, maxPoints: 250, nextLabel: 'طمأنينة الأسبوع' },
  { name: 'طمأنينة الأسبوع', minPoints: 250, maxPoints: 800, nextLabel: 'ثبات الشهر' },
  { name: 'ثبات الشهر', minPoints: 800, maxPoints: 2000, nextLabel: 'صاحب الهمة' },
  { name: 'صاحب الهمة', minPoints: 2000, maxPoints: 5000, nextLabel: 'رسوخ السكينة' },
];

export function getCurrentTier(totalEarnedPoints: number) {
  let current = REWARD_TIERS[0];
  for (const tier of REWARD_TIERS) {
    if (totalEarnedPoints >= tier.minPoints) {
      current = tier;
    }
  }
  const span = Math.max(1, current.maxPoints - current.minPoints);
  const progress = Math.min(100, Math.max(0, Math.round(((totalEarnedPoints - current.minPoints) / span) * 100)));
  return { ...current, progress };
}

export function getCurrentWeekKeys(referenceDateKey: string): string[] {
  const ref = parseDateKey(referenceDateKey);
  const dayOfWeek = ref.getDay();
  const offsetFromSaturday = (dayOfWeek + 1) % 7;
  const start = new Date(ref);
  start.setDate(ref.getDate() - offsetFromSaturday);
  const keys: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    keys.push(getTodayDateKey(d));
  }
  return keys;
}

export function getMonthKeys(year: number, monthIndex: number): string[] {
  const keys: string[] = [];
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    keys.push(getTodayDateKey(new Date(year, monthIndex, day)));
  }
  return keys;
}
