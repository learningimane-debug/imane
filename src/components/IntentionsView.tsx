import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { INTENTION_SUGGESTIONS } from '../data/curriculum';
import {
  formatArabicDate,
  formatArabicMonthYear,
  LIMITS,
  parseDateKey,
  type DailyLogData,
  type IntentionOutcome,
} from '../types';
import { FloralCornerAccent, PAGE_THEMES, SmallBlossomMark } from './FloralAccents';

interface IntentionsViewProps {
  todayLog: DailyLogData;
  todayKey: string;
  logs: Record<string, DailyLogData>;
  onSaveIntention: (patch: {
    intentionText: string;
    intentionAttemptNote: string;
    intentionOutcome: IntentionOutcome;
  }) => Promise<void>;
}

const OUTCOME_LABELS: Record<IntentionOutcome, string> = {
  active: 'نية اليوم',
  achieved: 'تحققت بفضل الله',
  attempted: 'محاولة صادقة',
};

export function IntentionsView({
  todayLog,
  todayKey,
  logs,
  onSaveIntention,
}: IntentionsViewProps) {
  const theme = PAGE_THEMES.intentions;
  const [text, setText] = useState(todayLog.intentionText);
  const [attemptNote, setAttemptNote] = useState(todayLog.intentionAttemptNote);
  const [outcome, setOutcome] = useState<IntentionOutcome>(todayLog.intentionOutcome);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [filter, setFilter] = useState<'month' | 'all'>('month');
  const [suggestionOffset, setSuggestionOffset] = useState(0);

  useEffect(() => {
    setText(todayLog.intentionText);
    setAttemptNote(todayLog.intentionAttemptNote);
    setOutcome(todayLog.intentionOutcome);
  }, [todayLog.dateKey, todayLog.intentionText, todayLog.intentionAttemptNote, todayLog.intentionOutcome]);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveIntention({
        intentionText: text.trim().slice(0, LIMITS.maxNote),
        intentionAttemptNote: attemptNote.trim().slice(0, LIMITS.maxNote),
        intentionOutcome: outcome,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const visibleSuggestions = Array.from({ length: 4 }, (_, i) => {
    return INTENTION_SUGGESTIONS[(suggestionOffset + i) % INTENTION_SUGGESTIONS.length];
  });

  const todayPrefix = todayKey.slice(0, 7);
  const todayDate = parseDateKey(todayKey);

  const intentionCards = Object.values(logs)
    .filter((entry) => entry.intentionText.trim().length > 0 || entry.intentionAttemptNote.trim().length > 0)
    .filter((entry) => (filter === 'month' ? entry.dateKey.startsWith(todayPrefix) : true))
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  const achievedCount = intentionCards.filter((c) => c.intentionOutcome === 'achieved').length;
  const attemptedCount = intentionCards.filter((c) => c.intentionOutcome === 'attempted').length;

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden pb-1">
        <FloralCornerAccent
          theme={theme}
          className="absolute left-0 -top-4 w-44 h-28 opacity-90 hidden sm:block"
        />
        <div className="relative z-10">
          <p className="text-xs text-[#946474] mb-1">
            {formatArabicMonthYear(todayDate.getFullYear(), todayDate.getMonth())}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#35232A]">
            بطاقات النية
          </h1>
        </div>
      </div>

      {/* Today's Intention Composer */}
      <section
        className="bg-white/95 border rounded-2xl p-6 sm:p-8 space-y-5"
        style={{ borderColor: theme.border, boxShadow: theme.cardShadow }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SmallBlossomMark color={theme.blossomPrimary} center={theme.blossomSecondary} />
            <h2 className="text-base font-semibold text-[#35232A]">نية اليوم</h2>
          </div>
          <span className="text-xs text-[#946474]">
            {formatArabicDate(todayKey, { day: 'numeric', month: 'long' })}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="intention-text" className="block text-xs text-[#7B5260] mb-2">
              ما النية التي تريدين حملها اليوم؟
            </label>
            <textarea
              id="intention-text"
              rows={3}
              maxLength={LIMITS.maxNote}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="مثال: أن تكون صلاتي اليوم بحضور قلب وهدوء، وأن أمسك لساني بلطف..."
              className="w-full rounded-xl border border-[#ECD6DD] bg-[#FDF9FA] p-4 font-display text-lg text-[#35232A] leading-relaxed focus:outline-none focus:border-[#C94D7A] resize-none"
            />
          </div>

          {/* Gentle Intention Suggestions */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#8E6271]">إن لم تحضركِ نية، اختاري واحدة من هذه الاقتراحات:</span>
              <button
                type="button"
                onClick={() => setSuggestionOffset((prev) => (prev + 4) % INTENTION_SUGGESTIONS.length)}
                className="inline-flex items-center gap-1 text-xs text-[#C94D7A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                اقتراحات أخرى
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {visibleSuggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setText(item)}
                  className="p-3 rounded-xl border border-dashed border-[#E6C7D2] bg-[#FEF8FA] text-right text-xs text-[#5E3A47] leading-relaxed hover:border-[#C94D7A] hover:bg-[#FBEFF3] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="intention-note" className="block text-xs text-[#7B5260] mb-2">
              ملاحظة أو محاولة اليوم (اختياري)
            </label>
            <textarea
              id="intention-note"
              rows={2}
              maxLength={LIMITS.maxNote}
              value={attemptNote}
              onChange={(e) => setAttemptNote(e.target.value)}
              placeholder="ماذا جرى حين حاولتِ تطبيق هذه النية؟"
              className="w-full rounded-xl border border-[#ECD6DD] bg-[#FDF9FA] p-3.5 text-sm text-[#35232A] leading-relaxed focus:outline-none focus:border-[#C94D7A] resize-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F4E4E9] self-start">
              {(['active', 'achieved', 'attempted'] as IntentionOutcome[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setOutcome(opt)}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    outcome === opt
                      ? opt === 'achieved'
                        ? 'bg-[#FDF8E7] text-[#7A5910] shadow-xs'
                        : 'bg-white text-[#35232A] shadow-xs'
                      : 'text-[#7B5260] hover:text-[#35232A]'
                  }`}
                >
                  {OUTCOME_LABELS[opt]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {savedNotice && <span className="text-xs text-[#C94D7A]">حُفظت البطاقة</span>}
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="min-h-[44px] px-6 rounded-xl bg-[#C94D7A] text-white text-sm font-medium hover:bg-[#B03D67] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {saving ? 'جارٍ الحفظ...' : 'حفظ نية اليوم'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Monthly Harvest of Written Intention Cards */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#35232A]">محصلة النوايا والمحاولات</h2>
            <p className="text-xs text-[#946474] mt-1 tabular-nums">
              {intentionCards.length} بطاقة مكتوبة · {achievedCount} متحققة · {attemptedCount} محاولة صادقة
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F4E4E9] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFilter('month')}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium cursor-pointer ${
                filter === 'month' ? 'bg-white text-[#35232A]' : 'text-[#7B5260]'
              }`}
            >
              هذا الشهر
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium cursor-pointer ${
                filter === 'all' ? 'bg-white text-[#35232A]' : 'text-[#7B5260]'
              }`}
            >
              الكل
            </button>
          </div>
        </div>

        {intentionCards.length === 0 ? (
          <div className="bg-white border border-dashed border-[#ECD6DD] rounded-2xl p-10 text-center">
            <p className="font-display text-xl text-[#6A4150] mb-2">مساحتكِ هادئة وبانتظار أول بطاقة</p>
            <p className="text-sm text-[#946474]">
              اكتبي نية اليوم بالأعلى أو اختاري من الاقتراحات، ومع نهاية الشهر ستجدينها متراصة كبطاقات تذكّركِ بكل خطوة ومحاولة.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {intentionCards.map((card) => {
              const isAchieved = card.intentionOutcome === 'achieved';
              return (
                <article
                  key={card.dateKey}
                  className={`rounded-2xl border p-6 flex flex-col justify-between min-h-[176px] ${
                    isAchieved
                      ? 'bg-[#FFFDF5] border-[#EFE0AA]'
                      : 'bg-white border-[#F0DCE2]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#946474] mb-4">
                      <span>{formatArabicDate(card.dateKey, { day: 'numeric', month: 'long' })}</span>
                      <span aria-hidden="true">·</span>
                      <span className={isAchieved ? 'text-[#8A6512] font-medium' : 'text-[#A95672]'}>
                        {OUTCOME_LABELS[card.intentionOutcome]}
                      </span>
                    </div>
                    {card.intentionText && (
                      <p className="font-display text-xl text-[#35232A] leading-relaxed">
                        «{card.intentionText}»
                      </p>
                    )}
                  </div>

                  {card.intentionAttemptNote && (
                    <p className="mt-4 pt-3.5 border-t border-[#F4E7EB] text-xs text-[#6E4F5B] leading-relaxed">
                      {card.intentionAttemptNote}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
