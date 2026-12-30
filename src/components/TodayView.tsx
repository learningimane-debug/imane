import { useState } from 'react';
import { Check, ChevronLeft, Sun, Sunrise } from 'lucide-react';
import { getWakeEncouragement } from '../data/curriculum';
import {
  formatArabicDate,
  getCoreTasksCompleted,
  getCurrentTier,
  LIMITS,
  TOTAL_CORE_TASKS,
  type DailyLogData,
} from '../types';
import { DhikrCounterSheet } from './DhikrCounterSheet';
import { FloralCornerAccent, PAGE_THEMES } from './FloralAccents';
import { KhatmahChallengeCard } from './KhatmahChallengeCard';

type CounterTargetKey = 'istighfar' | 'taj' | 'salawat' | null;

interface TodayViewProps {
  log: DailyLogData;
  dateKey: string;
  wakeTargetTime: string;
  khatmahDoneJuz: string;
  khatmahStartDate: string;
  totalEarnedPoints: number;
  availablePoints: number;
  onUpdateTasks: (patch: Partial<DailyLogData>) => void;
  onUpdateWakeTarget: (time: string) => void;
  onUpdateKhatmah: (nextMask: string, nextStartDate: string) => void;
  onOpenIntentions: () => void;
  onOpenCharacter: () => void;
}

export function TodayView({
  log,
  dateKey,
  wakeTargetTime,
  khatmahDoneJuz,
  khatmahStartDate,
  totalEarnedPoints,
  availablePoints,
  onUpdateTasks,
  onUpdateWakeTarget,
  onUpdateKhatmah,
  onOpenIntentions,
  onOpenCharacter,
}: TodayViewProps) {
  const theme = PAGE_THEMES.today;
  const [activeCounter, setActiveCounter] = useState<CounterTargetKey>(null);
  const [editingQuranNote, setEditingQuranNote] = useState(false);
  const [quranDraft, setQuranDraft] = useState(log.quranNote);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(wakeTargetTime);

  const completedCount = getCoreTasksCompleted(log);
  const completionPct = Math.round((completedCount / TOTAL_CORE_TASKS) * 100);
  const encouragement = getWakeEncouragement(dateKey);
  const tier = getCurrentTier(totalEarnedPoints);

  const handleToggleWakeEarly = () => {
    const next = !log.wokeEarly;
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    onUpdateTasks({
      wokeEarly: next,
      wakeTime: next ? log.wakeTime || currentTime : '',
    });
  };

  const handleSaveQuranNote = () => {
    onUpdateTasks({ quranNote: quranDraft.trim().slice(0, LIMITS.maxQuranNote) });
    setEditingQuranNote(false);
  };

  const handleSaveTarget = () => {
    if (/^[0-2][0-9]:[0-5][0-9]$/.test(targetDraft)) {
      onUpdateWakeTarget(targetDraft);
    }
    setEditingTarget(false);
  };

  const counterConfig =
    activeCounter === 'istighfar'
      ? {
          title: 'استغفار القيام',
          phrase: 'أستغفر الله العظيم وأتوب إليه',
          count: log.istighfarCount,
          target: LIMITS.maxIstighfar,
          onChange: (n: number) => onUpdateTasks({ istighfarCount: n }),
        }
      : activeCounter === 'taj'
        ? {
            title: 'تاج الذكر',
            phrase: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
            count: log.tajDhikrCount,
            target: LIMITS.maxTajDhikr,
            onChange: (n: number) => onUpdateTasks({ tajDhikrCount: n }),
          }
        : activeCounter === 'salawat'
          ? {
              title: 'الصلاة على النبي ﷺ',
              phrase: 'اللهم صلّ وسلم وبارك على نبينا محمد',
              count: log.salawatCount,
              target: LIMITS.maxSalawat,
              onChange: (n: number) => onUpdateTasks({ salawatCount: n }),
            }
          : null;

  return (
    <div className="space-y-6">
      {/* Top Day Header with delicate floral accent */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-1">
        <FloralCornerAccent
          theme={theme}
          className="absolute left-0 -top-4 w-44 h-28 opacity-85 hidden sm:block"
        />
        <div className="relative z-10">
          <p className="text-xs text-[#7E7694] mb-1">{formatArabicDate(dateKey)}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D2640]">
            مهام اليوم
          </h1>
        </div>
        <div className="relative z-10 flex items-center gap-4 text-sm text-[#6E6684] tabular-nums">
          <span>
            الإنجاز: <strong className="font-semibold text-[#2D2640]">{completedCount}/{TOTAL_CORE_TASKS}</strong>
          </span>
          <span aria-hidden="true" className="text-[#D4CDE4]">·</span>
          <span>
            نقاط اليوم: <strong className="font-semibold text-[#7A5BC7]">+{log.pointsEarned}</strong>
          </span>
        </div>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Primary Column: Daily Tasks List */}
        <section
          className="lg:col-span-7 bg-white/95 border rounded-2xl overflow-hidden"
          style={{ borderColor: theme.border, boxShadow: theme.cardShadow }}
        >
          <div className="px-6 pt-6 pb-4 flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-[#2D2640]">الأوراد اليومية</h2>
            <span className="text-xs text-[#6E6684] tabular-nums">{completionPct}% مكتمل</span>
          </div>
          <div className="px-6 pb-5">
            <div className="h-1.5 w-full rounded-full bg-[#F1EEF8] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  completionPct === 100 ? 'bg-[#F2BE36]' : 'bg-[#7A5BC7]'
                }`}
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="divide-y divide-[#F0ECF7] border-t border-[#F0ECF7]">
            {/* Qiyam: Rak'atayn Dua + 1000 Istighfar */}
            <div className="px-6 py-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-[#2D2640]">قيام الليل</span>
                <span className="text-xs text-[#8A82A0]">ركعتان دعاء · 1000 استغفار</span>
              </div>

              <button
                type="button"
                onClick={() => onUpdateTasks({ qiyamPrayed: !log.qiyamPrayed })}
                className="w-full min-h-[44px] flex items-center justify-between gap-3 py-1.5 text-right cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      log.qiyamPrayed
                        ? 'bg-[#7A5BC7] border-[#7A5BC7] text-white'
                        : 'border-[#CFC8DF] group-hover:border-[#7A5BC7]'
                    }`}
                  >
                    {log.qiyamPrayed && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </span>
                  <span
                    className={`text-[15px] transition-colors ${
                      log.qiyamPrayed ? 'text-[#8A82A0] line-through' : 'text-[#2D2640]'
                    }`}
                  >
                    ركعتان ودعاء
                  </span>
                </div>
                <span className="text-xs text-[#8A82A0] tabular-nums">
                  {log.qiyamPrayed ? 'تم' : '+15 نقطة'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveCounter('istighfar')}
                className="w-full min-h-[44px] flex items-center justify-between gap-3 py-1.5 text-right cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      log.istighfarCount >= LIMITS.maxIstighfar
                        ? 'bg-[#7A5BC7] border-[#7A5BC7] text-white'
                        : 'border-[#CFC8DF] group-hover:border-[#7A5BC7]'
                    }`}
                  >
                    {log.istighfarCount >= LIMITS.maxIstighfar && (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    )}
                  </span>
                  <span
                    className={`text-[15px] ${
                      log.istighfarCount >= LIMITS.maxIstighfar ? 'text-[#8A82A0] line-through' : 'text-[#2D2640]'
                    }`}
                  >
                    استغفار القيام
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#7A5BC7] tabular-nums">
                  <span>{log.istighfarCount} / 1000</span>
                  <ChevronLeft className="w-4 h-4 text-[#A9A1BD]" />
                </div>
              </button>
            </div>

            <TaskRow
              title="أذكار الصباح"
              checked={log.morningAdhkar}
              meta={log.morningAdhkar ? 'تم' : '+10 نقاط'}
              onToggle={() => onUpdateTasks({ morningAdhkar: !log.morningAdhkar })}
            />

            <div className="px-6 py-4">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onUpdateTasks({ quranWird: !log.quranWird })}
                  className="flex-1 min-h-[44px] flex items-center gap-3 text-right cursor-pointer group"
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      log.quranWird
                        ? 'bg-[#7A5BC7] border-[#7A5BC7] text-white'
                        : 'border-[#CFC8DF] group-hover:border-[#7A5BC7]'
                    }`}
                  >
                    {log.quranWird && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  </span>
                  <span
                    className={`text-[15px] ${
                      log.quranWird ? 'text-[#8A82A0] line-through' : 'text-[#2D2640]'
                    }`}
                  >
                    ورد القرآن
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuranDraft(log.quranNote);
                    setEditingQuranNote(!editingQuranNote);
                  }}
                  className="text-xs text-[#7A5BC7] hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] px-2"
                >
                  {log.quranNote ? log.quranNote : 'موضع القراءة'}
                </button>
              </div>
              {editingQuranNote && (
                <div className="mt-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={quranDraft}
                    onChange={(e) => setQuranDraft(e.target.value)}
                    maxLength={LIMITS.maxQuranNote}
                    placeholder="مثال: سورة الكهف أو ص 45"
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#DFDAEC] bg-[#FAF9FD] text-sm text-[#2D2640] focus:outline-none focus:border-[#7A5BC7]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveQuranNote}
                    className="min-h-[42px] px-4 rounded-xl bg-[#7A5BC7] text-white text-xs font-medium hover:bg-[#6647B3] cursor-pointer"
                  >
                    حفظ
                  </button>
                </div>
              )}
            </div>

            <CounterRow
              title="تاج الذكر"
              count={log.tajDhikrCount}
              target={LIMITS.maxTajDhikr}
              onOpen={() => setActiveCounter('taj')}
            />

            <TaskRow
              title="أذكار المساء"
              checked={log.eveningAdhkar}
              meta={log.eveningAdhkar ? 'تم' : '+10 نقاط'}
              onToggle={() => onUpdateTasks({ eveningAdhkar: !log.eveningAdhkar })}
            />

            <CounterRow
              title="الصلاة على النبي ﷺ"
              count={log.salawatCount}
              target={LIMITS.maxSalawat}
              onOpen={() => setActiveCounter('salawat')}
            />
          </div>
        </section>

        {/* Secondary Column */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Early Wake-up & Staying Awake */}
          <section
            className="bg-white border rounded-2xl p-6"
            style={{ borderColor: theme.border }}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${log.wokeEarly && log.stayedAwake ? 'bg-[#FDF8E7] text-[#C59217]' : 'bg-[#EFEBF7] text-[#7A5BC7]'}`}>
                  {log.wokeEarly && log.stayedAwake ? (
                    <Sun className="w-5 h-5" strokeWidth={1.9} />
                  ) : (
                    <Sunrise className="w-5 h-5" strokeWidth={1.9} />
                  )}
                </span>
                <h2 className="text-base font-semibold text-[#2D2640]">الصباح والثبات</h2>
              </div>

              {editingTarget ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={targetDraft}
                    onChange={(e) => setTargetDraft(e.target.value)}
                    className="h-8 px-2 rounded-lg border border-[#DFDAEC] text-xs tabular-nums text-[#2D2640] bg-[#FAF9FD]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveTarget}
                    className="h-8 px-2.5 rounded-lg bg-[#7A5BC7] text-white text-xs cursor-pointer"
                  >
                    حفظ
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTargetDraft(wakeTargetTime);
                    setEditingTarget(true);
                  }}
                  className="text-xs text-[#7E7694] hover:text-[#7A5BC7] tabular-nums cursor-pointer"
                >
                  الهدف {wakeTargetTime}
                </button>
              )}
            </div>

            <p className="text-sm text-[#6E6684] leading-relaxed mb-5">
              {encouragement}
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleToggleWakeEarly}
                className={`w-full min-h-[48px] px-4 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                  log.wokeEarly
                    ? 'bg-[#FDF8E7] border-[#F0DF9F] text-[#7A5910]'
                    : 'bg-[#FAF9FD] border-[#E6E2F0] text-[#2D2640] hover:border-[#CFC8DF]'
                }`}
              >
                <span className="text-sm font-medium">استيقظت مبكراً</span>
                <span className="text-xs tabular-nums">
                  {log.wokeEarly ? `${log.wakeTime || wakeTargetTime} · تم` : '+15 نقطة'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateTasks({ stayedAwake: !log.stayedAwake })}
                className={`w-full min-h-[48px] px-4 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                  log.stayedAwake
                    ? 'bg-[#FDF8E7] border-[#F0DF9F] text-[#7A5910]'
                    : 'bg-[#FAF9FD] border-[#E6E2F0] text-[#2D2640] hover:border-[#CFC8DF]'
                }`}
              >
                <span className="text-sm font-medium">بقيت مستيقظاً بعد النوم</span>
                <span className="text-xs tabular-nums">
                  {log.stayedAwake ? 'تم' : '+15 نقطة'}
                </span>
              </button>
            </div>
          </section>

          {/* 10-Day Quran Khatmah Challenge (Compact Today View) */}
          <KhatmahChallengeCard
            doneMask={khatmahDoneJuz}
            startDate={khatmahStartDate}
            todayKey={dateKey}
            mode="compact"
            accentColor={theme.accent}
            accentSoft={theme.accentSoft}
            accentText={theme.accentText}
            borderColor={theme.border}
            onChange={onUpdateKhatmah}
          />

          {/* Today's Intention Card Preview */}
          <section
            className="bg-white border rounded-2xl p-6"
            style={{ borderColor: theme.border }}
          >
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="text-base font-semibold text-[#2D2640]">نية اليوم</h2>
              <button
                type="button"
                onClick={onOpenIntentions}
                className="text-xs text-[#7A5BC7] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {log.intentionText ? 'تعديل البطاقة' : 'كتابة أو اقتراح نية'}
              </button>
            </div>
            {log.intentionText ? (
              <p className="font-display text-xl text-[#3E3556] leading-relaxed">
                «{log.intentionText}»
              </p>
            ) : (
              <p className="text-sm text-[#8A82A0] leading-relaxed">
                لم تُكتب نية اليوم بعد. أضفي جملة صادقة أو اختاري من الاقتراحات اللطيفة.
              </p>
            )}
          </section>

          {/* Character & Rewards Compact Strip */}
          <section
            className="bg-white border rounded-2xl p-6 space-y-4"
            style={{ borderColor: theme.border }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#8A82A0]">المستوى الحالي</p>
                <p className="text-sm font-semibold text-[#2D2640] mt-0.5">{tier.name}</p>
              </div>
              <div className="text-left">
                <p className="text-xs text-[#8A82A0]">رصيد المكافآت</p>
                <p className="text-sm font-semibold text-[#8A6512] tabular-nums mt-0.5">{availablePoints} نقطة</p>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#F1EEF8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F2BE36] transition-all duration-300"
                style={{ width: `${tier.progress}%` }}
              />
            </div>
            <div className="pt-2 border-t border-[#F0ECF7] flex items-center justify-between gap-3 text-xs text-[#6E6684]">
              <span className="tabular-nums">
                ردّ النفس عن الغيبة: <strong className="font-medium text-[#2D2640]">{log.gheebahResistedCount}</strong>
                {' · '}
                الزلل: <strong className="font-medium text-[#2D2640]">{log.gheebahSlippedCount}</strong>
              </span>
              <button
                type="button"
                onClick={onOpenCharacter}
                className="text-[#7A5BC7] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                التزكية
              </button>
            </div>
          </section>
        </aside>
      </div>

      <DhikrCounterSheet
        open={counterConfig !== null}
        title={counterConfig?.title ?? ''}
        phrase={counterConfig?.phrase ?? ''}
        count={counterConfig?.count ?? 0}
        target={counterConfig?.target ?? 100}
        onChange={(n) => counterConfig?.onChange(n)}
        onClose={() => setActiveCounter(null)}
      />
    </div>
  );
}

function TaskRow({
  title,
  checked,
  meta,
  onToggle,
}: {
  title: string;
  checked: boolean;
  meta: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full px-6 py-4 min-h-[60px] flex items-center justify-between gap-3 text-right hover:bg-[#FAF9FD] transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-3">
        <span
          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
            checked
              ? 'bg-[#7A5BC7] border-[#7A5BC7] text-white'
              : 'border-[#CFC8DF] group-hover:border-[#7A5BC7]'
          }`}
        >
          {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
        </span>
        <span className={`text-[15px] ${checked ? 'text-[#8A82A0] line-through' : 'text-[#2D2640]'}`}>
          {title}
        </span>
      </div>
      <span className="text-xs text-[#8A82A0] tabular-nums">{meta}</span>
    </button>
  );
}

function CounterRow({
  title,
  count,
  target,
  onOpen,
}: {
  title: string;
  count: number;
  target: number;
  onOpen: () => void;
}) {
  const done = count >= target;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full px-6 py-4 min-h-[60px] flex items-center justify-between gap-3 text-right hover:bg-[#FAF9FD] transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-3">
        <span
          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
            done
              ? 'bg-[#7A5BC7] border-[#7A5BC7] text-white'
              : 'border-[#CFC8DF] group-hover:border-[#7A5BC7]'
          }`}
        >
          {done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
        </span>
        <span className={`text-[15px] ${done ? 'text-[#8A82A0] line-through' : 'text-[#2D2640]'}`}>
          {title}
        </span>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-[#6B5B95] tabular-nums">
        <span>
          {count} / {target}
        </span>
        <ChevronLeft className="w-4 h-4 text-[#A9A1BD]" />
      </div>
    </button>
  );
}
