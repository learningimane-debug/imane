import { useEffect, useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { getDailyLesson, GHEEBAH_CURRICULUM, YAQEEN_CURRICULUM } from '../data/curriculum';
import {
  formatArabicDate,
  getCurrentWeekKeys,
  LIMITS,
  type DailyLogData,
  type GheebahStatus,
} from '../types';
import { FloralCornerAccent, PAGE_THEMES } from './FloralAccents';

interface CharacterViewProps {
  log: DailyLogData;
  logs: Record<string, DailyLogData>;
  dateKey: string;
  onSaveCharacter: (patch: Partial<DailyLogData>) => Promise<void>;
}

export function CharacterView({ log, logs, dateKey, onSaveCharacter }: CharacterViewProps) {
  const theme = PAGE_THEMES.character;
  const yaqeenLesson = getDailyLesson(YAQEEN_CURRICULUM, dateKey);
  const gheebahLesson = getDailyLesson(GHEEBAH_CURRICULUM, dateKey);

  const [yaqeenNote, setYaqeenNote] = useState(log.yaqeenNote);
  const [gheebahNote, setGheebahNote] = useState(log.gheebahNote);
  const [savedFlag, setSavedFlag] = useState<'yaqeen' | 'gheebah' | null>(null);

  useEffect(() => {
    setYaqeenNote(log.yaqeenNote);
    setGheebahNote(log.gheebahNote);
  }, [log.dateKey, log.yaqeenNote, log.gheebahNote]);

  const weekKeys = getCurrentWeekKeys(dateKey);
  const monthPrefix = dateKey.slice(0, 7);
  const weekResisted = weekKeys.reduce((sum, k) => sum + (logs[k]?.gheebahResistedCount || 0), 0);
  const weekSlipped = weekKeys.reduce((sum, k) => sum + (logs[k]?.gheebahSlippedCount || 0), 0);
  const monthLogs = Object.values(logs).filter((l) => l.dateKey.startsWith(monthPrefix));
  const monthResisted = monthLogs.reduce((sum, l) => sum + (l.gheebahResistedCount || 0), 0);
  const monthSlipped = monthLogs.reduce((sum, l) => sum + (l.gheebahSlippedCount || 0), 0);

  const handleSaveYaqeenNote = async () => {
    await onSaveCharacter({ yaqeenNote: yaqeenNote.trim().slice(0, LIMITS.maxNote) });
    setSavedFlag('yaqeen');
    setTimeout(() => setSavedFlag(null), 2000);
  };

  const handleSaveGheebahNote = async () => {
    await onSaveCharacter({ gheebahNote: gheebahNote.trim().slice(0, LIMITS.maxNote) });
    setSavedFlag('gheebah');
    setTimeout(() => setSavedFlag(null), 2000);
  };

  const setGheebah = (status: GheebahStatus) => {
    void onSaveCharacter({
      gheebahStatus: status,
      kaffarahDone: status === 'pure' ? false : log.kaffarahDone,
    });
  };

  const adjustResisted = (delta: number) => {
    const next = Math.min(LIMITS.maxGheebahCounter, Math.max(0, (log.gheebahResistedCount || 0) + delta));
    void onSaveCharacter({ gheebahResistedCount: next });
  };

  const adjustSlipped = (delta: number) => {
    const next = Math.min(LIMITS.maxGheebahCounter, Math.max(0, (log.gheebahSlippedCount || 0) + delta));
    const nextStatus: GheebahStatus = next > 0 ? 'slipped' : log.gheebahStatus === 'slipped' ? 'pending' : log.gheebahStatus;
    void onSaveCharacter({ gheebahSlippedCount: next, gheebahStatus: nextStatus });
  };

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden pb-1">
        <FloralCornerAccent
          theme={theme}
          className="absolute left-0 -top-4 w-44 h-28 opacity-85 hidden sm:block"
        />
        <div className="relative z-10">
          <p className="text-xs text-[#84628F] mb-1">
            {formatArabicDate(dateKey, { weekday: 'long', day: 'numeric', month: 'long' })} · درس اليوم {yaqeenLesson.day}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#322238]">
            اليقين وترك الغيبة
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Cultivating Yaqeen */}
        <section
          className="bg-white border rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
          style={{ borderColor: theme.border }}
        >
          <div className="space-y-4">
            <div className="text-xs text-[#9452B8] font-medium">اكتساب خلق اليقين</div>
            <h2 className="font-display text-2xl font-bold text-[#322238]">
              {yaqeenLesson.title}
            </h2>
            <p className="text-[15px] text-[#55445D] leading-relaxed">
              {yaqeenLesson.reflection}
            </p>
            <div className="pt-4 border-t border-[#F1E8F5]">
              <p className="text-xs text-[#84628F] mb-1.5">التطبيق العملي لليوم</p>
              <p className="text-sm text-[#322238] leading-relaxed">{yaqeenLesson.action}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2.5">
              <CheckToggle
                label="قرأت وتأملت درس اليقين اليوم"
                meta="+5 نقاط"
                checked={log.yaqeenStudied}
                onClick={() => void onSaveCharacter({ yaqeenStudied: !log.yaqeenStudied })}
              />
              <CheckToggle
                label="طبّقت الآلية العملية في يومي"
                meta="+10 نقاط"
                checked={log.yaqeenApplied}
                onClick={() => void onSaveCharacter({ yaqeenApplied: !log.yaqeenApplied })}
              />
            </div>

            <div className="pt-3 border-t border-[#F1E8F5] space-y-2">
              <textarea
                rows={2}
                maxLength={LIMITS.maxNote}
                value={yaqeenNote}
                onChange={(e) => setYaqeenNote(e.target.value)}
                placeholder="لحظة شعرتِ فيها باليقين أو التفويض اليوم..."
                className="w-full rounded-xl border border-[#E5D4EC] bg-[#FAF6FC] p-3 text-sm text-[#322238] focus:outline-none focus:border-[#9452B8] resize-none"
              />
              <div className="flex items-center justify-end gap-3">
                {savedFlag === 'yaqeen' && <span className="text-xs text-[#9452B8]">تم الحفظ</span>}
                <button
                  type="button"
                  onClick={handleSaveYaqeenNote}
                  className="min-h-[38px] px-4 rounded-xl bg-[#F2E8F5] text-[#5B3967] text-xs font-medium hover:bg-[#E8DAEE] cursor-pointer"
                >
                  حفظ التأمل
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Leaving Gheebah with Resist vs Slip Counters */}
        <section
          className="bg-white border rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
          style={{ borderColor: theme.border }}
        >
          <div className="space-y-4">
            <div className="text-xs text-[#8A6512] font-medium">ترك ذنب الغيبة</div>
            <h2 className="font-display text-2xl font-bold text-[#322238]">
              {gheebahLesson.title}
            </h2>
            <p className="text-[15px] text-[#55445D] leading-relaxed">
              {gheebahLesson.reflection}
            </p>
            <div className="pt-4 border-t border-[#F1E8F5]">
              <p className="text-xs text-[#84628F] mb-1.5">آلية حفظ اللسان اليوم</p>
              <p className="text-sm text-[#322238] leading-relaxed">{gheebahLesson.action}</p>
            </div>

            {/* Resist vs Slip Live Counters */}
            <div className="pt-4 border-t border-[#F1E8F5] space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F4F9F6] border border-[#D4E6DC] p-3.5 text-center space-y-2">
                  <p className="text-xs text-[#315747] font-medium">رددت نفسي</p>
                  <p className="text-2xl font-semibold text-[#315747] tabular-nums leading-none">
                    {log.gheebahResistedCount || 0}
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => adjustResisted(-1)}
                      aria-label="إنقاص مرات رد النفس"
                      className="w-8 h-8 rounded-lg bg-white border border-[#D4E6DC] flex items-center justify-center text-[#315747] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustResisted(1)}
                      aria-label="زيادة مرات رد النفس"
                      className="w-8 h-8 rounded-lg bg-[#2D9171] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FCF4F5] border border-[#EDD3D9] p-3.5 text-center space-y-2">
                  <p className="text-xs text-[#872A3E] font-medium">زللتُ</p>
                  <p className="text-2xl font-semibold text-[#872A3E] tabular-nums leading-none">
                    {log.gheebahSlippedCount || 0}
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => adjustSlipped(-1)}
                      aria-label="إنقاص مرات الزلل"
                      className="w-8 h-8 rounded-lg bg-white border border-[#EDD3D9] flex items-center justify-center text-[#872A3E] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustSlipped(1)}
                      aria-label="زيادة مرات الزلل"
                      className="w-8 h-8 rounded-lg bg-[#C94D7A] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#7C6385] tabular-nums px-1">
                <span>الأسبوع: رد {weekResisted} · زلل {weekSlipped}</span>
                <span>الشهر: رد {monthResisted} · زلل {monthSlipped}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setGheebah(log.gheebahStatus === 'pure' ? 'pending' : 'pure')}
                className={`min-h-[46px] px-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  log.gheebahStatus === 'pure'
                    ? 'bg-[#FDF8E7] border-[#F0DF9F] text-[#7A5910]'
                    : 'bg-[#FAF6FC] border-[#EADDF0] text-[#322238] hover:border-[#CFAFD9]'
                }`}
              >
                يوم نقي من الغيبة
              </button>
              <button
                type="button"
                onClick={() => setGheebah(log.gheebahStatus === 'slipped' ? 'pending' : 'slipped')}
                className={`min-h-[46px] px-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                  log.gheebahStatus === 'slipped'
                    ? 'bg-[#F2E8F5] border-[#CFAFD9] text-[#5B3967]'
                    : 'bg-[#FAF6FC] border-[#EADDF0] text-[#322238] hover:border-[#CFAFD9]'
                }`}
              >
                وقعت في زلة
              </button>
            </div>

            {(log.gheebahStatus === 'slipped' || (log.gheebahSlippedCount || 0) > 0) && (
              <CheckToggle
                label="استغفرت الله ودعوت لصاحب الشأن بظهر الغيب"
                meta="كفارة"
                checked={log.kaffarahDone}
                onClick={() => void onSaveCharacter({ kaffarahDone: !log.kaffarahDone })}
              />
            )}

            <div className="pt-3 border-t border-[#F1E8F5] space-y-2">
              <textarea
                rows={2}
                maxLength={LIMITS.maxNote}
                value={gheebahNote}
                onChange={(e) => setGheebahNote(e.target.value)}
                placeholder="موقف نجوتِ فيه بالصمت أو ما تعلمتِه اليوم..."
                className="w-full rounded-xl border border-[#E5D4EC] bg-[#FAF6FC] p-3 text-sm text-[#322238] focus:outline-none focus:border-[#9452B8] resize-none"
              />
              <div className="flex items-center justify-end gap-3">
                {savedFlag === 'gheebah' && <span className="text-xs text-[#9452B8]">تم الحفظ</span>}
                <button
                  type="button"
                  onClick={handleSaveGheebahNote}
                  className="min-h-[38px] px-4 rounded-xl bg-[#F2E8F5] text-[#5B3967] text-xs font-medium hover:bg-[#E8DAEE] cursor-pointer"
                >
                  حفظ الملاحظة
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function CheckToggle({
  label,
  meta,
  checked,
  onClick,
}: {
  label: string;
  meta: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full min-h-[46px] px-3.5 rounded-xl border flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
        checked
          ? 'bg-[#F5EEF8] border-[#D6BFE0] text-[#5B3967]'
          : 'bg-[#FAF6FC] border-[#EADDF0] text-[#322238] hover:border-[#D6BFE0]'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
            checked ? 'bg-[#9452B8] border-[#9452B8] text-white' : 'border-[#CFAFD9]'
          }`}
        >
          {checked && <Check className="w-3 h-3" strokeWidth={2.5} />}
        </span>
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-xs text-[#84628F] tabular-nums shrink-0">{meta}</span>
    </button>
  );
}
