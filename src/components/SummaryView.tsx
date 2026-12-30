import { useState } from 'react';
import { Gift, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_REWARDS_SUGGESTIONS } from '../data/curriculum';
import {
  formatArabicMonthYear,
  formatArabicShortDay,
  getCurrentTier,
  getCurrentWeekKeys,
  getDayCompletionPercent,
  getMonthKeys,
  LIMITS,
  parseDateKey,
  type DailyLogData,
  type RedemptionRecord,
  type RewardItem,
} from '../types';
import { FloralCornerAccent, PAGE_THEMES } from './FloralAccents';
import { KhatmahChallengeCard } from './KhatmahChallengeCard';

interface SummaryViewProps {
  logs: Record<string, DailyLogData>;
  todayKey: string;
  khatmahDoneJuz: string;
  khatmahStartDate: string;
  totalEarnedPoints: number;
  availablePoints: number;
  rewards: RewardItem[];
  redemptions: RedemptionRecord[];
  onUpdateKhatmah: (nextMask: string, nextStartDate: string) => void;
  onCreateReward: (title: string, cost: number) => Promise<void>;
  onDeleteReward: (rewardId: string) => Promise<void>;
  onRedeemReward: (reward: RewardItem) => Promise<void>;
}

export function SummaryView({
  logs,
  todayKey,
  khatmahDoneJuz,
  khatmahStartDate,
  totalEarnedPoints,
  availablePoints,
  rewards,
  redemptions,
  onUpdateKhatmah,
  onCreateReward,
  onDeleteReward,
  onRedeemReward,
}: SummaryViewProps) {
  const theme = PAGE_THEMES.summary;
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  const [addingReward, setAddingReward] = useState(false);
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardCost, setRewardCost] = useState('150');
  const [feedback, setFeedback] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const todayDate = parseDateKey(todayKey);
  const weekKeys = getCurrentWeekKeys(todayKey);
  const monthKeys = getMonthKeys(todayDate.getFullYear(), todayDate.getMonth());
  const activeKeys = period === 'week' ? weekKeys : monthKeys;

  const periodLogs = activeKeys.map((k) => logs[k]).filter((item): item is DailyLogData => Boolean(item));
  const avgCompletion =
    periodLogs.length > 0
      ? Math.round(
          periodLogs.reduce((sum, item) => sum + getDayCompletionPercent(item), 0) / activeKeys.length
        )
      : 0;
  const earlyWakeDays = periodLogs.filter((l) => l.wokeEarly).length;
  const stayedAwakeDays = periodLogs.filter((l) => l.stayedAwake).length;
  const totalResisted = periodLogs.reduce((sum, l) => sum + (l.gheebahResistedCount || 0), 0);
  const totalSlipped = periodLogs.reduce((sum, l) => sum + (l.gheebahSlippedCount || 0), 0);
  const periodPoints = periodLogs.reduce((sum, l) => sum + (l.pointsEarned || 0), 0);
  const totalIstighfar = periodLogs.reduce((sum, l) => sum + (l.istighfarCount || 0), 0);
  const totalSalawat = periodLogs.reduce((sum, l) => sum + (l.salawatCount || 0), 0);
  const totalTaj = periodLogs.reduce((sum, l) => sum + (l.tajDhikrCount || 0), 0);

  const tier = getCurrentTier(totalEarnedPoints);

  const handleAddReward = async (title: string, costNum: number) => {
    setFeedback('');
    try {
      await onCreateReward(title, costNum);
      setRewardTitle('');
      setRewardCost('150');
      setAddingReward(false);
    } catch {
      setFeedback('تعذر إضافة المكافأة.');
    }
  };

  const handleRedeem = async (reward: RewardItem) => {
    if (availablePoints < reward.cost) return;
    setBusyId(reward.id);
    setFeedback('');
    try {
      await onRedeemReward(reward);
      setFeedback(`هنيئاً لكِ: استبدلتِ «${reward.title}»`);
    } catch {
      setFeedback('تعذر استبدال المكافأة في هذه اللحظة.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Period Switch with sage floral flourish */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
        <FloralCornerAccent
          theme={theme}
          className="absolute left-0 -top-4 w-44 h-28 opacity-85 hidden sm:block"
        />
        <div className="relative z-10">
          <p className="text-xs text-[#648173] mb-1">
            {period === 'week'
              ? 'الأسبوع الحالي'
              : formatArabicMonthYear(todayDate.getFullYear(), todayDate.getMonth())}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#25352E]">
            {period === 'week' ? 'حصيلة الأسبوع' : 'حصيلة الشهر'}
          </h1>
        </div>

        <div className="relative z-10 inline-flex items-center p-1 rounded-xl bg-[#E1ECE5] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPeriod('week')}
            className={`min-h-[38px] px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              period === 'week'
                ? 'bg-white text-[#25352E] shadow-xs'
                : 'text-[#557063] hover:text-[#25352E]'
            }`}
          >
            الأسبوع
          </button>
          <button
            type="button"
            onClick={() => setPeriod('month')}
            className={`min-h-[38px] px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              period === 'month'
                ? 'bg-white text-[#25352E] shadow-xs'
                : 'text-[#557063] hover:text-[#25352E]'
            }`}
          >
            الشهر
          </button>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="متوسط الإنجاز" value={`${avgCompletion}%`} sub={`${periodPoints} نقطة`} borderColor={theme.border} />
        <MetricCard label="الاستيقاظ المبكر" value={`${earlyWakeDays}`} sub={`من ${activeKeys.length} يوم`} accent="yellow" borderColor={theme.border} />
        <MetricCard label="البقاء مستيقظاً" value={`${stayedAwakeDays}`} sub={`من ${activeKeys.length} يوم`} borderColor={theme.border} />
        <MetricCard
          label="ردّ النفس / الزلل"
          value={`${totalResisted} / ${totalSlipped}`}
          sub="مراقبة الغيبة"
          accent="sage"
          borderColor={theme.border}
        />
      </section>

      {/* Progress Visualization */}
      <section
        className="bg-white border rounded-2xl p-6 sm:p-8"
        style={{ borderColor: theme.border }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <h2 className="text-base font-semibold text-[#25352E]">
            {period === 'week' ? 'إيقاع الأسبوع اليومي' : 'خريطة الشهر'}
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#5E7469] tabular-nums">
            <span>الاستغفار: {totalIstighfar.toLocaleString('en-US')}</span>
            <span aria-hidden="true">·</span>
            <span>الصلاة على النبي: {totalSalawat.toLocaleString('en-US')}</span>
            <span aria-hidden="true">·</span>
            <span>تاج الذكر: {totalTaj.toLocaleString('en-US')}</span>
          </div>
        </div>

        {period === 'week' ? (
          <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
            {weekKeys.map((key) => {
              const entry = logs[key];
              const pct = entry ? getDayCompletionPercent(entry) : 0;
              const isToday = key === todayKey;
              return (
                <div key={key} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] text-[#648173] tabular-nums">{pct > 0 ? `${pct}%` : '—'}</span>
                  <div className="w-full max-w-[44px] h-28 rounded-xl bg-[#EDF4EF] flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-xl transition-all duration-300"
                      style={{
                        height: `${Math.max(pct, pct > 0 ? 12 : 0)}%`,
                        backgroundColor:
                          pct === 100
                            ? '#F2BE36'
                            : pct > 0
                              ? theme.accent
                              : 'transparent',
                      }}
                    />
                  </div>
                  <span className={`text-xs whitespace-nowrap ${isToday ? 'font-semibold text-[#315747]' : 'text-[#5E7469]'}`}>
                    {formatArabicShortDay(key)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-7 sm:grid-cols-10 gap-2.5">
            {monthKeys.map((key) => {
              const dayNum = Number(key.split('-')[2]);
              const entry = logs[key];
              const pct = entry ? getDayCompletionPercent(entry) : 0;
              const isToday = key === todayKey;
              const colorClass =
                pct === 100
                  ? 'bg-[#FDF4D1] border-[#E8CC74] text-[#7A5910]'
                  : pct >= 50
                    ? 'bg-[#2D9171] border-[#2D9171] text-white'
                    : pct > 0
                      ? 'bg-[#D7E6DD] border-[#C2D8CA] text-[#28483A]'
                      : 'bg-[#F8FBF9] border-[#E2ECE6] text-[#7C9286]';

              return (
                <div
                  key={key}
                  title={`${key} — ${pct}%`}
                  className={`aspect-square rounded-xl border flex flex-col items-center justify-center text-xs tabular-nums ${colorClass} ${
                    isToday ? 'ring-2 ring-[#2D9171]/40' : ''
                  }`}
                >
                  <span className="font-medium">{dayNum}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Full 10-Day Quran Khatmah Challenge */}
      <KhatmahChallengeCard
        doneMask={khatmahDoneJuz}
        startDate={khatmahStartDate}
        todayKey={todayKey}
        mode="full"
        accentColor={theme.accent}
        accentSoft={theme.accentSoft}
        accentText={theme.accentText}
        borderColor={theme.border}
        onChange={onUpdateKhatmah}
      />

      {/* Rewards Program */}
      <section
        className="bg-white border rounded-2xl p-6 sm:p-8 space-y-6"
        style={{ borderColor: theme.border }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-[#FDF8E7] text-[#C59217] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" strokeWidth={1.85} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#25352E]">برنامج الحوافز</h2>
              <p className="text-xs text-[#5E7469] tabular-nums">
                المستوى: {tier.name} · المتاح للاستبدال: <strong className="text-[#8A6512]">{availablePoints} نقطة</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddingReward(!addingReward)}
            className="min-h-[42px] px-4 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ backgroundColor: theme.accentSoft, color: theme.accentText }}
          >
            <Plus className="w-4 h-4" />
            مكافأة جديدة
          </button>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs text-[#5E7469] mb-2 tabular-nums">
            <span>إجمالي النقاط المكتسبة: {totalEarnedPoints}</span>
            <span>التالي: {tier.nextLabel} ({tier.maxPoints})</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EDF3EF] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#F2BE36] transition-all duration-300"
              style={{ width: `${tier.progress}%` }}
            />
          </div>
        </div>

        {feedback && (
          <p className="text-sm text-[#7A5910] bg-[#FDF8E7] border border-[#F0DF9F] rounded-xl px-4 py-2.5">
            {feedback}
          </p>
        )}

        {addingReward && (
          <div className="p-4 rounded-xl bg-[#F8FBF9] border border-[#DCE9E1] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="text"
                value={rewardTitle}
                onChange={(e) => setRewardTitle(e.target.value)}
                maxLength={LIMITS.maxRewardTitle}
                placeholder="مثال: جلسة قراءة هادئة أو مشروب مفضل"
                className="sm:col-span-8 min-h-[44px] px-3 rounded-xl border border-[#D4E3DA] bg-white text-sm text-[#25352E] focus:outline-none focus:border-[#2D9171]"
              />
              <input
                type="number"
                min={LIMITS.minRewardCost}
                max={LIMITS.maxRewardCost}
                value={rewardCost}
                onChange={(e) => setRewardCost(e.target.value)}
                placeholder="النقاط"
                className="sm:col-span-4 min-h-[44px] px-3 rounded-xl border border-[#D4E3DA] bg-white text-sm tabular-nums text-[#25352E] focus:outline-none focus:border-[#2D9171]"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingReward(false)}
                className="min-h-[40px] px-4 rounded-xl text-xs text-[#5E7469] hover:bg-[#E5F1EA] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => handleAddReward(rewardTitle, Number(rewardCost) || 100)}
                disabled={!rewardTitle.trim()}
                className="min-h-[40px] px-5 rounded-xl bg-[#2D9171] text-white text-xs font-medium hover:bg-[#23785C] disabled:opacity-50 cursor-pointer"
              >
                حفظ المكافأة
              </button>
            </div>
          </div>
        )}

        {rewards.length === 0 ? (
          <div className="space-y-3 pt-2">
            <p className="text-xs text-[#7C9286]">أضيفي مكافأتكِ الخاصة أو اختاري من الاقتراحات اللطيفة:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEFAULT_REWARDS_SUGGESTIONS.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => handleAddReward(item.title, item.cost)}
                  className="p-4 rounded-xl border border-dashed border-[#C7DBD0] text-right hover:bg-[#F8FBF9] hover:border-[#2D9171] transition-colors cursor-pointer"
                >
                  <p className="text-sm font-medium text-[#25352E]">{item.title}</p>
                  <p className="text-xs text-[#8A6512] tabular-nums mt-1">{item.cost} نقطة · أضيفيها</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#EBF2EE] border-t border-[#EBF2EE]">
            {rewards.map((reward) => {
              const canRedeem = availablePoints >= reward.cost;
              return (
                <div key={reward.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#25352E] truncate">{reward.title}</p>
                    <p className="text-xs text-[#8A6512] tabular-nums mt-0.5">{reward.cost} نقطة</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!canRedeem || busyId === reward.id}
                      onClick={() => handleRedeem(reward)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        canRedeem
                          ? 'bg-[#2D9171] text-white hover:bg-[#23785C]'
                          : 'bg-[#EEF4F0] text-[#8FA298] cursor-not-allowed'
                      }`}
                    >
                      {busyId === reward.id ? 'جارٍ...' : canRedeem ? 'استبدال' : `ينقصك ${reward.cost - availablePoints}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteReward(reward.id)}
                      aria-label={`حذف ${reward.title}`}
                      className="min-h-[40px] min-w-[40px] rounded-xl text-[#8FA298] hover:text-[#9E3F4B] hover:bg-[#FDF2F4] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {redemptions.length > 0 && (
          <div className="pt-4 border-t border-[#EBF2EE]">
            <h3 className="text-xs font-medium text-[#648173] mb-3">مكافآت استمتعتِ بها مؤخراً</h3>
            <div className="space-y-2">
              {redemptions.slice(0, 5).map((rec) => (
                <div key={rec.id} className="flex items-center justify-between text-sm text-[#435B50]">
                  <span>{rec.rewardTitle}</span>
                  <span className="text-xs text-[#7C9286] tabular-nums">-{rec.cost} نقطة</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  accent,
  borderColor,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: 'yellow' | 'sage';
  borderColor: string;
}) {
  return (
    <div className="bg-white border rounded-2xl p-5" style={{ borderColor }}>
      <p className="text-xs text-[#648173] mb-2">{label}</p>
      <p
        className={`text-3xl font-semibold tabular-nums leading-none ${
          accent === 'yellow'
            ? 'text-[#8A6512]'
            : accent === 'sage'
              ? 'text-[#315747]'
              : 'text-[#25352E]'
        }`}
      >
        {value}
      </p>
      <p className="text-xs text-[#7C9286] tabular-nums mt-2">{sub}</p>
    </div>
  );
}
