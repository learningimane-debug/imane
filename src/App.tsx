import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { BarChart3, CheckCircle2, Heart, HeartHandshake, NotebookPen } from 'lucide-react';
import { AuthGate } from './components/AuthGate';
import { CharacterView } from './components/CharacterView';
import { PAGE_THEMES, SmallBlossomMark } from './components/FloralAccents';
import { HeartView } from './components/HeartView';
import { IntentionsView } from './components/IntentionsView';
import { SummaryView } from './components/SummaryView';
import { TodayView } from './components/TodayView';
import { auth, signOutUser } from './firebase';
import {
  createReward,
  loadRecentDailyLogs,
  loadRedemptions,
  loadRewards,
  loadUserSettings,
  redeemReward,
  removeReward,
  saveCharacterSection,
  saveHeartSection,
  saveIntentionSection,
  saveSettingsFields,
  saveTasksSection,
} from './services/sakinaService';
import {
  calculateDailyPoints,
  createEmptyDailyLog,
  EMPTY_KHATMAH_MASK,
  getTodayDateKey,
  type ActiveTab,
  type DailyLogData,
  type IntentionOutcome,
  type RedemptionRecord,
  type RewardItem,
} from './types';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string; icon: typeof CheckCircle2 }> = [
  { id: 'today', label: 'اليوم', icon: CheckCircle2 },
  { id: 'summary', label: 'الحصيلة', icon: BarChart3 },
  { id: 'intentions', label: 'النوايا', icon: NotebookPen },
  { id: 'character', label: 'التزكية', icon: HeartHandshake },
  { id: 'heart', label: 'القلب', icon: Heart },
];

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');

  const todayKey = useMemo(() => getTodayDateKey(), []);
  const [logs, setLogs] = useState<Record<string, DailyLogData>>({});
  const [existingLogKeys, setExistingLogKeys] = useState<Set<string>>(new Set());
  const [wakeTargetTime, setWakeTargetTime] = useState('05:00');
  const [khatmahDoneJuz, setKhatmahDoneJuz] = useState(EMPTY_KHATMAH_MASK);
  const [khatmahStartDate, setKhatmahStartDate] = useState('');
  const [settingsExist, setSettingsExist] = useState(false);
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>([]);

  const existingKeysRef = useRef<Set<string>>(new Set());
  const legacyKeysRef = useRef<Set<string>>(new Set());
  const latestLogsRef = useRef<Record<string, DailyLogData>>({});
  const writeChainRef = useRef<Promise<void>>(Promise.resolve());
  const taskDebounceRef = useRef<number | null>(null);
  const pendingTaskFlushRef = useRef(false);

  useEffect(() => {
    existingKeysRef.current = existingLogKeys;
  }, [existingLogKeys]);

  useEffect(() => {
    latestLogsRef.current = logs;
  }, [logs]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) {
      setLogs({});
      setExistingLogKeys(new Set());
      legacyKeysRef.current = new Set();
      setRewards([]);
      setRedemptions([]);
      setSettingsExist(false);
      setWakeTargetTime('05:00');
      setKhatmahDoneJuz(EMPTY_KHATMAH_MASK);
      setKhatmahStartDate('');
      setLoadError('');
      return;
    }

    let cancelled = false;
    setLoadingData(true);
    setLoadError('');

    Promise.all([
      loadUserSettings(uid),
      loadRecentDailyLogs(uid),
      loadRewards(uid),
      loadRedemptions(uid),
    ])
      .then(([settings, loadedDaily, loadedRewards, loadedRedemptions]) => {
        if (cancelled) return;
        if (settings) {
          setWakeTargetTime(settings.wakeTargetTime);
          setKhatmahDoneJuz(settings.khatmahDoneJuz);
          setKhatmahStartDate(settings.khatmahStartDate);
          setSettingsExist(true);
        }
        const keySet = new Set(Object.keys(loadedDaily.logs));
        setExistingLogKeys(keySet);
        existingKeysRef.current = keySet;
        legacyKeysRef.current = loadedDaily.legacyKeys;
        setLogs(loadedDaily.logs);
        latestLogsRef.current = loadedDaily.logs;
        setRewards(loadedRewards);
        setRedemptions(loadedRedemptions);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('تعذر تحميل بياناتكِ حالياً. يرجى تحديث الصفحة والمحاولة مجدداً.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingData(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid]);

  const enqueueWrite = useCallback((work: () => Promise<void>) => {
    writeChainRef.current = writeChainRef.current
      .then(work)
      .catch((err) => {
        console.error('Queued write error:', err);
      });
    return writeChainRef.current;
  }, []);

  const markSavedKey = useCallback((dateKey: string) => {
    if (!existingKeysRef.current.has(dateKey)) {
      const nextSet = new Set(existingKeysRef.current);
      nextSet.add(dateKey);
      existingKeysRef.current = nextSet;
      setExistingLogKeys(nextSet);
    }
    if (legacyKeysRef.current.has(dateKey)) {
      const nextLegacy = new Set(legacyKeysRef.current);
      nextLegacy.delete(dateKey);
      legacyKeysRef.current = nextLegacy;
    }
  }, []);

  const flushPendingTasks = useCallback(() => {
    if (!uid || !pendingTaskFlushRef.current) return;
    pendingTaskFlushRef.current = false;
    if (taskDebounceRef.current !== null) {
      window.clearTimeout(taskDebounceRef.current);
      taskDebounceRef.current = null;
    }
    const snapshot = latestLogsRef.current[todayKey];
    if (!snapshot) return;

    void enqueueWrite(async () => {
      const exists = existingKeysRef.current.has(todayKey);
      const needsBackfill = legacyKeysRef.current.has(todayKey);
      const saved = await saveTasksSection(uid, todayKey, snapshot, exists, needsBackfill);
      markSavedKey(todayKey);
      latestLogsRef.current = { ...latestLogsRef.current, [todayKey]: saved };
    });
  }, [enqueueWrite, markSavedKey, todayKey, uid]);

  useEffect(() => {
    return () => {
      flushPendingTasks();
    };
  }, [flushPendingTasks]);

  const todayLog: DailyLogData = useMemo(() => {
    if (!uid) return createEmptyDailyLog('anon', todayKey);
    return logs[todayKey] ?? createEmptyDailyLog(uid, todayKey);
  }, [logs, todayKey, uid]);

  const handleUpdateTasks = useCallback(
    (patch: Partial<DailyLogData>) => {
      if (!uid) return;
      const base = latestLogsRef.current[todayKey] ?? createEmptyDailyLog(uid, todayKey);
      const merged: DailyLogData = { ...base, ...patch };
      merged.pointsEarned = calculateDailyPoints(merged);

      const nextLogs = { ...latestLogsRef.current, [todayKey]: merged };
      latestLogsRef.current = nextLogs;
      setLogs(nextLogs);

      pendingTaskFlushRef.current = true;
      if (taskDebounceRef.current !== null) {
        window.clearTimeout(taskDebounceRef.current);
      }
      taskDebounceRef.current = window.setTimeout(() => {
        flushPendingTasks();
      }, 650);
    },
    [flushPendingTasks, todayKey, uid]
  );

  const handleSaveCharacter = useCallback(
    async (patch: Partial<DailyLogData>) => {
      if (!uid) return;
      flushPendingTasks();
      const base = latestLogsRef.current[todayKey] ?? createEmptyDailyLog(uid, todayKey);
      const merged: DailyLogData = { ...base, ...patch };
      merged.pointsEarned = calculateDailyPoints(merged);

      const nextLogs = { ...latestLogsRef.current, [todayKey]: merged };
      latestLogsRef.current = nextLogs;
      setLogs(nextLogs);

      await enqueueWrite(async () => {
        const exists = existingKeysRef.current.has(todayKey);
        const needsBackfill = legacyKeysRef.current.has(todayKey);
        const saved = await saveCharacterSection(uid, todayKey, merged, exists, needsBackfill);
        markSavedKey(todayKey);
        latestLogsRef.current = { ...latestLogsRef.current, [todayKey]: saved };
      });
    },
    [enqueueWrite, flushPendingTasks, markSavedKey, todayKey, uid]
  );

  const handleSaveHeart = useCallback(
    async (patch: Partial<DailyLogData>) => {
      if (!uid) return;
      flushPendingTasks();
      const base = latestLogsRef.current[todayKey] ?? createEmptyDailyLog(uid, todayKey);
      const merged: DailyLogData = { ...base, ...patch };
      merged.pointsEarned = calculateDailyPoints(merged);

      const nextLogs = { ...latestLogsRef.current, [todayKey]: merged };
      latestLogsRef.current = nextLogs;
      setLogs(nextLogs);

      await enqueueWrite(async () => {
        const exists = existingKeysRef.current.has(todayKey);
        const needsBackfill = legacyKeysRef.current.has(todayKey);
        const saved = await saveHeartSection(uid, todayKey, merged, exists, needsBackfill);
        markSavedKey(todayKey);
        latestLogsRef.current = { ...latestLogsRef.current, [todayKey]: saved };
      });
    },
    [enqueueWrite, flushPendingTasks, markSavedKey, todayKey, uid]
  );

  const handleSaveIntention = useCallback(
    async (patch: {
      intentionText: string;
      intentionAttemptNote: string;
      intentionOutcome: IntentionOutcome;
    }) => {
      if (!uid) return;
      flushPendingTasks();
      const base = latestLogsRef.current[todayKey] ?? createEmptyDailyLog(uid, todayKey);
      const merged: DailyLogData = { ...base, ...patch };
      merged.pointsEarned = calculateDailyPoints(merged);

      const nextLogs = { ...latestLogsRef.current, [todayKey]: merged };
      latestLogsRef.current = nextLogs;
      setLogs(nextLogs);

      await enqueueWrite(async () => {
        const exists = existingKeysRef.current.has(todayKey);
        const needsBackfill = legacyKeysRef.current.has(todayKey);
        const saved = await saveIntentionSection(uid, todayKey, merged, exists, needsBackfill);
        markSavedKey(todayKey);
        latestLogsRef.current = { ...latestLogsRef.current, [todayKey]: saved };
      });
    },
    [enqueueWrite, flushPendingTasks, markSavedKey, todayKey, uid]
  );

  const handleUpdateWakeTarget = useCallback(
    (time: string) => {
      if (!uid) return;
      setWakeTargetTime(time);
      void enqueueWrite(async () => {
        const saved = await saveSettingsFields(
          uid,
          { wakeTargetTime: time, khatmahDoneJuz, khatmahStartDate },
          settingsExist
        );
        setWakeTargetTime(saved.wakeTargetTime);
        setKhatmahDoneJuz(saved.khatmahDoneJuz);
        setKhatmahStartDate(saved.khatmahStartDate);
        setSettingsExist(true);
      });
    },
    [enqueueWrite, khatmahDoneJuz, khatmahStartDate, settingsExist, uid]
  );

  const handleUpdateKhatmah = useCallback(
    (nextMask: string, nextStartDate: string) => {
      if (!uid) return;
      setKhatmahDoneJuz(nextMask);
      setKhatmahStartDate(nextStartDate);
      void enqueueWrite(async () => {
        const saved = await saveSettingsFields(
          uid,
          { wakeTargetTime, khatmahDoneJuz: nextMask, khatmahStartDate: nextStartDate },
          settingsExist
        );
        setWakeTargetTime(saved.wakeTargetTime);
        setKhatmahDoneJuz(saved.khatmahDoneJuz);
        setKhatmahStartDate(saved.khatmahStartDate);
        setSettingsExist(true);
      });
    },
    [enqueueWrite, settingsExist, uid, wakeTargetTime]
  );

  const handleCreateReward = useCallback(
    async (title: string, cost: number) => {
      if (!uid) return;
      const item = await createReward(uid, title, cost);
      setRewards((prev) => [...prev, item].sort((a, b) => a.cost - b.cost));
    },
    [uid]
  );

  const handleDeleteReward = useCallback(
    async (rewardId: string) => {
      if (!uid) return;
      await removeReward(uid, rewardId);
      setRewards((prev) => prev.filter((item) => item.id !== rewardId));
    },
    [uid]
  );

  const handleRedeemReward = useCallback(
    async (reward: RewardItem) => {
      if (!uid) return;
      const rec = await redeemReward(uid, reward);
      setRedemptions((prev) => [rec, ...prev]);
    },
    [uid]
  );

  const totalEarnedPoints = useMemo(() => {
    return Object.values(logs).reduce((sum, entry) => sum + (entry.pointsEarned || 0), 0);
  }, [logs]);

  const totalRedeemedPoints = useMemo(() => {
    return redemptions.reduce((sum, rec) => sum + (rec.cost || 0), 0);
  }, [redemptions]);

  const availablePoints = Math.max(0, totalEarnedPoints - totalRedeemedPoints);

  const switchTab = (next: ActiveTab) => {
    flushPendingTasks();
    setActiveTab(next);
  };

  const currentTheme = PAGE_THEMES[activeTab];

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F5FC] flex items-center justify-center">
        <p className="text-sm text-[#6E6684]">جارٍ التحميل...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  return (
    <div
      className="min-h-screen text-[#2D2640] pb-20 md:pb-12 transition-all duration-500"
      style={{ background: currentTheme.canvasGradient }}
    >
      {/* Clean 3-Zone Top Bar */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md border-b transition-colors duration-300"
        style={{ backgroundColor: currentTheme.headerBg, borderColor: currentTheme.border }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => switchTab('today')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SmallBlossomMark
              color={currentTheme.blossomPrimary}
              center={currentTheme.blossomSecondary}
            />
            <span className="font-display text-2xl font-bold text-[#2D2640]">إيمان</span>
          </button>

          <nav className="hidden md:flex items-center gap-6" aria-label="التنقل الرئيسي">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className="py-1 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2"
                  style={{
                    color: active ? currentTheme.accent : '#6E6684',
                    fontWeight: active ? 600 : 400,
                    borderBottomColor: active ? currentTheme.accent : 'transparent',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              flushPendingTasks();
              void signOutUser();
            }}
            className="px-4 py-2 text-xs font-medium text-[#5D5475] border bg-white rounded-xl hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            style={{ borderColor: currentTheme.border }}
          >
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {loadError && (
          <div className="mb-6 rounded-2xl border border-[#ECCAD0] bg-[#FDF2F4] px-5 py-4 text-sm text-[#8F3440]">
            {loadError}
          </div>
        )}

        {loadingData ? (
          <div className="py-20 text-center">
            <p className="text-sm text-[#6E6684]">جارٍ استعادة سجلّكِ الهادئ...</p>
          </div>
        ) : (
          <>
            {activeTab === 'today' && (
              <TodayView
                log={todayLog}
                dateKey={todayKey}
                wakeTargetTime={wakeTargetTime}
                khatmahDoneJuz={khatmahDoneJuz}
                khatmahStartDate={khatmahStartDate}
                totalEarnedPoints={totalEarnedPoints}
                availablePoints={availablePoints}
                onUpdateTasks={handleUpdateTasks}
                onUpdateWakeTarget={handleUpdateWakeTarget}
                onUpdateKhatmah={handleUpdateKhatmah}
                onOpenIntentions={() => switchTab('intentions')}
                onOpenCharacter={() => switchTab('character')}
              />
            )}

            {activeTab === 'summary' && (
              <SummaryView
                logs={logs}
                todayKey={todayKey}
                khatmahDoneJuz={khatmahDoneJuz}
                khatmahStartDate={khatmahStartDate}
                totalEarnedPoints={totalEarnedPoints}
                availablePoints={availablePoints}
                rewards={rewards}
                redemptions={redemptions}
                onUpdateKhatmah={handleUpdateKhatmah}
                onCreateReward={handleCreateReward}
                onDeleteReward={handleDeleteReward}
                onRedeemReward={handleRedeemReward}
              />
            )}

            {activeTab === 'intentions' && (
              <IntentionsView
                todayLog={todayLog}
                todayKey={todayKey}
                logs={logs}
                onSaveIntention={handleSaveIntention}
              />
            )}

            {activeTab === 'character' && (
              <CharacterView
                log={todayLog}
                logs={logs}
                dateKey={todayKey}
                onSaveCharacter={handleSaveCharacter}
              />
            )}

            {activeTab === 'heart' && (
              <HeartView
                todayLog={todayLog}
                todayKey={todayKey}
                logs={logs}
                onSaveHeart={handleSaveHeart}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        aria-label="تنقل الجوال"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t transition-colors duration-300"
        style={{ borderColor: currentTheme.border }}
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className="flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                style={{ color: active ? currentTheme.accent : '#8A82A0' }}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
