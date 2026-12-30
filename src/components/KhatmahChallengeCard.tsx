import { BookOpen, Check, RotateCcw } from 'lucide-react';
import {
  countKhatmahDone,
  daysBetween,
  EMPTY_KHATMAH_MASK,
  toggleKhatmahJuz,
} from '../types';

interface KhatmahChallengeCardProps {
  doneMask: string;
  startDate: string;
  todayKey: string;
  mode: 'compact' | 'full';
  accentColor: string;
  accentSoft: string;
  accentText: string;
  borderColor: string;
  onChange: (nextMask: string, nextStartDate: string) => void;
}

export function KhatmahChallengeCard({
  doneMask,
  startDate,
  todayKey,
  mode,
  accentColor,
  accentSoft,
  accentText,
  borderColor,
  onChange,
}: KhatmahChallengeCardProps) {
  const safeMask = doneMask && doneMask.length === 30 ? doneMask : EMPTY_KHATMAH_MASK;
  const doneCount = countKhatmahDone(safeMask);
  const progressPct = Math.round((doneCount / 30) * 100);
  const isFinished = doneCount === 30;

  const currentDay = startDate
    ? Math.min(10, Math.max(1, daysBetween(startDate, todayKey) + 1))
    : 1;

  const handleToggleJuz = (juzIndex0: number) => {
    const nextMask = toggleKhatmahJuz(safeMask, juzIndex0);
    const nextStart = startDate || todayKey;
    onChange(nextMask, nextStart);
  };

  const handleReset = () => {
    onChange(EMPTY_KHATMAH_MASK, todayKey);
  };

  if (mode === 'compact') {
    const startIdx = (currentDay - 1) * 3;
    const todayJuzIndices = [startIdx, startIdx + 1, startIdx + 2];

    return (
      <section
        className="bg-white rounded-2xl p-6 space-y-4 border"
        style={{ borderColor }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: accentSoft, color: accentColor }}
            >
              <BookOpen className="w-4 h-4" strokeWidth={1.9} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[#2D2640]">تحدي الختمة (10 أيام)</h2>
              <p className="text-xs text-[#7E7694] tabular-nums">
                {isFinished
                  ? 'مبارك! أتممتِ الختمة بفضل الله'
                  : `اليوم ${currentDay} من 10 · 3 أجزاء يومياً`}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold tabular-nums" style={{ color: accentText }}>
            {doneCount}/30
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#F1EEF8] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: isFinished ? '#E5B84B' : accentColor,
            }}
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {todayJuzIndices.map((idx) => {
            const done = safeMask[idx] === '1';
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleToggleJuz(idx)}
                className="min-h-[44px] px-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer tabular-nums"
                style={{
                  backgroundColor: done ? accentSoft : '#FAF9FD',
                  borderColor: done ? accentColor : borderColor,
                  color: done ? accentText : '#4E4663',
                }}
              >
                {done && <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />}
                <span>الجزء {idx + 1}</span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  // Full 10-day × 3 Juz grid
  return (
    <section
      className="bg-white rounded-2xl p-6 sm:p-8 space-y-6 border"
      style={{ borderColor }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: accentSoft, color: accentColor }}
          >
            <BookOpen className="w-5 h-5" strokeWidth={1.85} />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#2D2640]">تحدي الختمة في 10 أيام</h2>
            <p className="text-xs text-[#6E6684] tabular-nums">
              {isFinished
                ? 'هنيئاً لكِ إتمام كتاب الله كاملاً'
                : `${doneCount} من 30 جزءاً · ${progressPct}% مكتمل`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[38px] px-3.5 rounded-xl border text-xs text-[#6E6684] hover:bg-[#FAF9FD] inline-flex items-center justify-center gap-1.5 self-start sm:self-auto cursor-pointer"
          style={{ borderColor }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          بدء ختمة جديدة
        </button>
      </div>

      <div className="h-2 w-full rounded-full bg-[#EDF3EF] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progressPct}%`,
            backgroundColor: isFinished ? '#E5B84B' : accentColor,
          }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {Array.from({ length: 10 }, (_, dayIdx) => {
          const dayNum = dayIdx + 1;
          const jStart = dayIdx * 3;
          const indices = [jStart, jStart + 1, jStart + 2];
          const dayDoneCount = indices.filter((i) => safeMask[i] === '1').length;
          const isCurrent = dayNum === currentDay && !isFinished;

          return (
            <div
              key={dayNum}
              className="rounded-xl border p-3.5 space-y-2.5"
              style={{
                borderColor: dayDoneCount === 3 ? '#E6CE7D' : isCurrent ? accentColor : borderColor,
                backgroundColor: dayDoneCount === 3 ? '#FFFDF4' : '#FCFDFC',
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#2D2640]">اليوم {dayNum}</span>
                <span className="text-[#7E7694] tabular-nums">{dayDoneCount}/3</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {indices.map((idx) => {
                  const done = safeMask[idx] === '1';
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleToggleJuz(idx)}
                      aria-label={`الجزء ${idx + 1}`}
                      className="min-h-[36px] rounded-lg border text-xs font-medium tabular-nums transition-colors cursor-pointer"
                      style={{
                        backgroundColor: done ? accentColor : '#FFFFFF',
                        borderColor: done ? accentColor : borderColor,
                        color: done ? '#FFFFFF' : '#4E4663',
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
