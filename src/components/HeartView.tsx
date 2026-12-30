import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  calculateHeartMetrics,
  formatArabicMonthYear,
  LIMITS,
  parseDateKey,
  type DailyLogData,
} from '../types';
import { FloralCornerAccent, PAGE_THEMES } from './FloralAccents';

interface HeartViewProps {
  todayLog: DailyLogData;
  todayKey: string;
  logs: Record<string, DailyLogData>;
  onSaveHeart: (patch: Partial<DailyLogData>) => Promise<void>;
}

const HEART_PATH =
  'M150 238C145 234 56 174 56 108C56 72 84 48 116 48C132 48 144 57 150 68C156 57 168 48 184 48C216 48 244 72 244 108C244 174 155 234 150 238Z';

interface SpotCoord {
  x: number;
  y: number;
  r: number;
  isFlower: boolean;
}

// Well-distributed coordinates strictly inside the heart silhouette (no overlap chaos, looks like an illustrated garden)
const GOOD_SPOT_COORDS: SpotCoord[] = [
  { x: 150, y: 128, r: 9.5, isFlower: true },
  { x: 118, y: 98, r: 8.5, isFlower: true },
  { x: 182, y: 98, r: 8.5, isFlower: true },
  { x: 150, y: 168, r: 8, isFlower: true },
  { x: 100, y: 126, r: 7.5, isFlower: false },
  { x: 200, y: 126, r: 7.5, isFlower: false },
  { x: 130, y: 148, r: 8, isFlower: true },
  { x: 170, y: 148, r: 8, isFlower: true },
  { x: 96, y: 84, r: 7.5, isFlower: true },
  { x: 204, y: 84, r: 7.5, isFlower: true },
  { x: 150, y: 94, r: 7, isFlower: false },
  { x: 126, y: 74, r: 6.5, isFlower: false },
  { x: 174, y: 74, r: 6.5, isFlower: false },
  { x: 118, y: 168, r: 6.5, isFlower: false },
  { x: 182, y: 168, r: 6.5, isFlower: false },
  { x: 150, y: 200, r: 7, isFlower: true },
  { x: 84, y: 108, r: 6.5, isFlower: false },
  { x: 216, y: 108, r: 6.5, isFlower: false },
  { x: 132, y: 118, r: 6, isFlower: false },
  { x: 168, y: 118, r: 6, isFlower: false },
  { x: 106, y: 150, r: 6.5, isFlower: true },
  { x: 194, y: 150, r: 6.5, isFlower: true },
  { x: 136, y: 184, r: 6, isFlower: false },
  { x: 164, y: 184, r: 6, isFlower: false },
  { x: 82, y: 136, r: 6, isFlower: false },
  { x: 218, y: 136, r: 6, isFlower: false },
  { x: 112, y: 68, r: 5.5, isFlower: false },
  { x: 188, y: 68, r: 5.5, isFlower: false },
  { x: 140, y: 108, r: 5.5, isFlower: true },
  { x: 160, y: 108, r: 5.5, isFlower: true },
  { x: 122, y: 134, r: 5.5, isFlower: false },
  { x: 178, y: 134, r: 5.5, isFlower: false },
  { x: 96, y: 106, r: 5.5, isFlower: true },
  { x: 204, y: 106, r: 5.5, isFlower: true },
  { x: 150, y: 148, r: 5.5, isFlower: false },
  { x: 150, y: 218, r: 5.5, isFlower: false },
  { x: 74, y: 92, r: 5.5, isFlower: false },
  { x: 226, y: 92, r: 5.5, isFlower: false },
  { x: 132, y: 88, r: 5, isFlower: false },
  { x: 168, y: 88, r: 5, isFlower: false },
];

// Black spots ("نكت سوداء") placed with organic irregularity inside the heart
const BLACK_SPOT_COORDS: Array<{ x: number; y: number; r: number }> = [
  { x: 162, y: 138, r: 7.5 },
  { x: 134, y: 108, r: 7 },
  { x: 144, y: 156, r: 6.5 },
  { x: 178, y: 118, r: 7 },
  { x: 116, y: 124, r: 6.5 },
  { x: 160, y: 86, r: 6 },
  { x: 128, y: 160, r: 7 },
  { x: 188, y: 144, r: 6.5 },
  { x: 146, y: 122, r: 8 },
  { x: 104, y: 98, r: 6.5 },
  { x: 196, y: 98, r: 6.5 },
  { x: 150, y: 182, r: 7 },
  { x: 122, y: 84, r: 6 },
  { x: 176, y: 84, r: 6 },
  { x: 96, y: 138, r: 6.5 },
  { x: 204, y: 134, r: 6 },
  { x: 138, y: 136, r: 8.5 },
  { x: 168, y: 164, r: 7.5 },
  { x: 150, y: 102, r: 7 },
  { x: 112, y: 148, r: 6.5 },
  { x: 184, y: 158, r: 6.5 },
  { x: 148, y: 206, r: 6.5 },
  { x: 84, y: 118, r: 6 },
  { x: 214, y: 114, r: 6 },
  { x: 134, y: 176, r: 7 },
  { x: 164, y: 110, r: 7.5 },
  { x: 116, y: 108, r: 7 },
  { x: 188, y: 126, r: 7.5 },
  { x: 152, y: 144, r: 9 },
  { x: 136, y: 72, r: 6.5 },
];

export function HeartView({ todayLog, todayKey, logs, onSaveHeart }: HeartViewProps) {
  const theme = PAGE_THEMES.heart;
  const [scope, setScope] = useState<'today' | 'month'>('today');
  const [note, setNote] = useState(todayLog.heartNote);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNote(todayLog.heartNote);
  }, [todayLog.dateKey, todayLog.heartNote]);

  const monthPrefix = todayKey.slice(0, 7);
  const todayDate = parseDateKey(todayKey);

  const metrics = useMemo(() => {
    if (scope === 'today') {
      return calculateHeartMetrics(todayLog);
    }
    const monthLogs = Object.values(logs).filter((l) => l.dateKey.startsWith(monthPrefix));
    let obediences = 0;
    let sins = 0;
    let tawbah = 0;
    for (const entry of monthLogs) {
      const m = calculateHeartMetrics(entry);
      obediences += m.obediences;
      sins += m.sins;
      tawbah += m.tawbah;
    }
    const effectiveSins = Math.max(0, sins - tawbah);
    const total = obediences + effectiveSins;
    const score =
      total === 0
        ? 0
        : Math.max(-100, Math.min(100, Math.round(((obediences - effectiveSins * 1.4) / total) * 100)));
    return {
      obediences,
      sins,
      tawbah,
      effectiveSins,
      ratio: total === 0 ? 0.5 : obediences / total,
      score,
    };
  }, [logs, monthPrefix, scope, todayLog]);

  const visibleGoodSpots = GOOD_SPOT_COORDS.slice(0, Math.min(GOOD_SPOT_COORDS.length, metrics.obediences));
  const visibleBlackSpots = BLACK_SPOT_COORDS.slice(
    0,
    Math.min(BLACK_SPOT_COORDS.length, metrics.effectiveSins)
  );
  const extraGoodCount = Math.max(0, metrics.obediences - GOOD_SPOT_COORDS.length);
  const extraBlackCount = Math.max(0, metrics.effectiveSins - BLACK_SPOT_COORDS.length);

  // Subtle base tint stays light pearl-blush so every single red blossom and black spot stands out unmistakably
  const blackTintStrength = Math.min(0.42, metrics.effectiveSins * 0.035);
  const heartBaseFill =
    metrics.effectiveSins > metrics.obediences
      ? '#EDE7EA'
      : metrics.obediences > 0
        ? '#FDF1F4'
        : '#FAF4F6';

  const isPureGarden = metrics.obediences > 0 && metrics.effectiveSins === 0;

  const stateTitle =
    metrics.obediences === 0 && metrics.sins === 0
      ? 'قلبٌ نقيّ بانتظار أزهاركِ'
      : isPureGarden
        ? 'قلبٌ نقيّ مزهر بالورود الحمراء'
        : metrics.effectiveSins === 0 && metrics.sins > 0
          ? 'جلت التوبة نكت القلب وعاد صفاؤه'
          : metrics.obediences >= metrics.effectiveSins
            ? 'أزهار الطاعات تغلب النكت السوداء'
            : 'انتبهي: النكت السوداء تتكاثر في القلب';

  const stateMessage =
    metrics.obediences === 0 && metrics.sins === 0
      ? 'كل طاعة تضع نقطة حمراء أو زهرة داخل قلبكِ، وكل معصية تنكت فيه نكتة سوداء.'
      : isPureGarden
        ? 'ما شاء الله، أزهاركِ الحمراء تملأ القلب اليوم دون نكتة سوداء واحدة.'
        : metrics.effectiveSins === 0 && metrics.sins > 0
          ? 'استغفاركِ وتوبتكِ محَت أثر الزلات وأعادت للقلب صفاءه ونوره.'
          : metrics.obediences >= metrics.effectiveSins
            ? 'كل استغفار وتوبة صادقة يجلو نكتة سوداء، وكل طاعة تنبت زهرة حمراء جديدة.'
            : 'لا تيأسي؛ توبة واحدة واستغفار صادق يبدأ بجلاء السواد وإعادة الورد لقلبكِ.';

  const handleSaveNote = async () => {
    await onSaveHeart({ heartNote: note.trim().slice(0, LIMITS.maxHeartNote) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Header with floral accent */}
      <div className="relative overflow-hidden flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <FloralCornerAccent
          theme={theme}
          className="absolute left-0 -top-4 w-44 h-28 opacity-85 hidden sm:block"
        />
        <div className="relative z-10">
          <p className="text-xs text-[#8E5B69] mb-1">
            {scope === 'today'
              ? 'نظام النكت والأزهار اليومية'
              : formatArabicMonthYear(todayDate.getFullYear(), todayDate.getMonth())}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2D2128]">
            قلب الطاعات والمعاصي
          </h1>
        </div>

        <div className="relative z-10 inline-flex items-center p-1 rounded-xl bg-[#F3E1E5] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setScope('today')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              scope === 'today' ? 'bg-white text-[#2D2128] shadow-xs' : 'text-[#7A515E]'
            }`}
          >
            قلب اليوم
          </button>
          <button
            type="button"
            onClick={() => setScope('month')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              scope === 'month' ? 'bg-white text-[#2D2128] shadow-xs' : 'text-[#7A515E]'
            }`}
          >
            قلب الشهر
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Spot-Based Heart Canvas */}
        <section
          className="lg:col-span-7 bg-white/95 rounded-3xl border p-6 sm:p-10 flex flex-col items-center justify-center text-center"
          style={{ borderColor: theme.border, boxShadow: theme.cardShadow }}
        >
          <div className="relative w-72 h-68 sm:w-88 sm:h-80 flex items-center justify-center mb-3">
            <svg
              viewBox="0 0 300 265"
              className="w-full h-full overflow-visible"
              aria-label={stateTitle}
            >
              <defs>
                <clipPath id="heartInteriorClip">
                  <path d={HEART_PATH} />
                </clipPath>
                <radialGradient id="pureHeartGlow" cx="50%" cy="48%" r="55%">
                  <stop offset="0%" stopColor="#E64A66" stopOpacity={isPureGarden ? '0.18' : '0.06'} />
                  <stop offset="100%" stopColor="#E64A66" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Soft glow halo when pure */}
              <circle cx="150" cy="138" r="118" fill="url(#pureHeartGlow)" />

              {/* Subtle outer delicate leaves when obediences exist */}
              {metrics.obediences >= 2 && (
                <g opacity={Math.min(0.95, 0.35 + metrics.obediences * 0.08)}>
                  <path d="M64 162C46 154 44 166 52 174C60 174 64 168 64 162Z" fill="#9BBAA4" />
                  <path d="M236 162C254 154 256 166 248 174C240 174 236 168 236 162Z" fill="#9BBAA4" />
                  <path d="M74 66C66 52 54 56 56 68C64 72 70 70 74 66Z" fill="#A6C4AF" />
                  <path d="M226 66C234 52 246 56 244 68C236 72 230 70 226 66Z" fill="#A6C4AF" />
                </g>
              )}

              {/* Base Heart */}
              <g className={isPureGarden ? 'animate-gentle-bloom' : ''}>
                <path
                  d={HEART_PATH}
                  fill={heartBaseFill}
                  stroke={metrics.effectiveSins > metrics.obediences ? '#736570' : '#D9899C'}
                  strokeWidth="2.4"
                  style={{ transition: 'fill 400ms ease, stroke 400ms ease' }}
                />

                {/* Clipped interior containing every red blossom/dot and black spot */}
                <g clipPath="url(#heartInteriorClip)">
                  {/* Light wash of darkness only as black dots accumulate */}
                  {blackTintStrength > 0 && (
                    <rect
                      x="40"
                      y="40"
                      width="220"
                      height="210"
                      fill="#1B161D"
                      fillOpacity={blackTintStrength}
                      style={{ transition: 'fill-opacity 400ms ease' }}
                    />
                  )}

                  {/* Red flowers & ruby dots for every obedience */}
                  {visibleGoodSpots.map((spot, idx) =>
                    spot.isFlower ? (
                      <g
                        key={`g-${idx}`}
                        transform={`translate(${spot.x} ${spot.y})`}
                        className="transition-opacity duration-300"
                      >
                        <circle cx="0" cy={-spot.r * 0.62} r={spot.r * 0.56} fill="#DC3B58" />
                        <circle
                          cx={spot.r * 0.58}
                          cy={-spot.r * 0.2}
                          r={spot.r * 0.56}
                          fill="#C72C48"
                        />
                        <circle
                          cx={spot.r * 0.36}
                          cy={spot.r * 0.5}
                          r={spot.r * 0.56}
                          fill="#E6536E"
                        />
                        <circle
                          cx={-spot.r * 0.36}
                          cy={spot.r * 0.5}
                          r={spot.r * 0.56}
                          fill="#C72C48"
                        />
                        <circle
                          cx={-spot.r * 0.58}
                          cy={-spot.r * 0.2}
                          r={spot.r * 0.56}
                          fill="#DC3B58"
                        />
                        <circle cx="0" cy="0" r={spot.r * 0.36} fill="#F5D376" />
                      </g>
                    ) : (
                      <circle
                        key={`g-${idx}`}
                        cx={spot.x}
                        cy={spot.y}
                        r={spot.r}
                        fill={idx % 2 === 0 ? '#D42E4C' : '#E55A74'}
                        fillOpacity="0.92"
                      />
                    )
                  )}

                  {/* Black spots ("نكت سوداء") for every unrepented sin/slip */}
                  {visibleBlackSpots.map((spot, idx) => (
                    <g key={`b-${idx}`} transform={`translate(${spot.x} ${spot.y})`}>
                      <circle r={spot.r + 1.8} fill="#18131A" fillOpacity="0.22" />
                      <circle r={spot.r} fill="#1E1821" />
                      <circle cx={-spot.r * 0.22} cy={-spot.r * 0.22} r={spot.r * 0.22} fill="#3A313E" />
                    </g>
                  ))}
                </g>
              </g>
            </svg>
          </div>

          {/* Visual Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#6E5660] mb-5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D42E4C]" aria-hidden="true" />
              زهرة/نقطة حمراء = طاعة
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1E1821]" aria-hidden="true" />
              نكتة سوداء = معصية أو زلة
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F2BE36]" aria-hidden="true" />
              التوبة تجلو نكتة سوداء
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2D2128] mb-2">
            {stateTitle}
          </h2>
          <p className="text-sm text-[#6E5660] leading-relaxed max-w-md mb-6">
            {stateMessage}
          </p>

          <div className="w-full max-w-md grid grid-cols-3 gap-3 pt-4 border-t border-[#F2E4E8]">
            <div>
              <p className="text-xs text-[#D13B5E]">أزهار الطاعات</p>
              <p className="text-2xl font-semibold text-[#D13B5E] tabular-nums mt-0.5">
                {metrics.obediences}
              </p>
              {extraGoodCount > 0 && (
                <p className="text-[11px] text-[#8E5B69] tabular-nums">+{extraGoodCount} إضافية</p>
              )}
            </div>
            <div>
              <p className="text-xs text-[#3B3340]">النكت السوداء</p>
              <p className="text-2xl font-semibold text-[#231D26] tabular-nums mt-0.5">
                {metrics.effectiveSins}
              </p>
              {extraBlackCount > 0 && (
                <p className="text-[11px] text-[#6B626D] tabular-nums">+{extraBlackCount} إضافية</p>
              )}
            </div>
            <div>
              <p className="text-xs text-[#8A6512]">نكت جلتها التوبة</p>
              <p className="text-2xl font-semibold text-[#8A6512] tabular-nums mt-0.5">
                {Math.min(metrics.sins, metrics.tawbah)}
              </p>
            </div>
          </div>
        </section>

        {/* Controls Panel */}
        <section
          className="lg:col-span-5 bg-white rounded-3xl border p-6 sm:p-8 flex flex-col justify-between space-y-6"
          style={{ borderColor: theme.border }}
        >
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-[#2D2128]">تسجيل نقاط اليوم</h2>
              <p className="text-xs text-[#8E5B69] mt-1 leading-relaxed">
                تُضاف نقاط الأوراد اليومية وكفّ اللسان تلقائياً، ويمكنكِ هنا إضافة أي طاعة أو زلة أو توبة لترين أثرها داخل القلب فوراً.
              </p>
            </div>

            <div className="space-y-3">
              <HeartCounterRow
                label="طاعة (تضع زهرة أو نقطة حمراء)"
                value={todayLog.heartGoodCount}
                tint="rose"
                onInc={() =>
                  void onSaveHeart({
                    heartGoodCount: Math.min(LIMITS.maxHeartCounter, todayLog.heartGoodCount + 1),
                  })
                }
                onDec={() =>
                  void onSaveHeart({
                    heartGoodCount: Math.max(0, todayLog.heartGoodCount - 1),
                  })
                }
              />

              <HeartCounterRow
                label="معصية أو زلة (تنكت نكتة سوداء)"
                value={todayLog.heartSinCount}
                tint="dark"
                onInc={() =>
                  void onSaveHeart({
                    heartSinCount: Math.min(LIMITS.maxHeartCounter, todayLog.heartSinCount + 1),
                  })
                }
                onDec={() =>
                  void onSaveHeart({
                    heartSinCount: Math.max(0, todayLog.heartSinCount - 1),
                  })
                }
              />

              <HeartCounterRow
                label="توبة واستغفار (تجلو نكتة سوداء)"
                value={todayLog.heartTawbahCount}
                tint="gold"
                onInc={() =>
                  void onSaveHeart({
                    heartTawbahCount: Math.min(LIMITS.maxHeartCounter, todayLog.heartTawbahCount + 1),
                  })
                }
                onDec={() =>
                  void onSaveHeart({
                    heartTawbahCount: Math.max(0, todayLog.heartTawbahCount - 1),
                  })
                }
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#F2E4E8] space-y-2.5">
            <label htmlFor="heart-note" className="block text-xs text-[#7A515E]">
              همسة للقلب اليوم
            </label>
            <textarea
              id="heart-note"
              rows={2}
              maxLength={LIMITS.maxHeartNote}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="اكتبي شعور قلبكِ أو دعاءً تتمنينه له..."
              className="w-full rounded-xl border border-[#EAD6DC] bg-[#FCF7F8] p-3 text-sm text-[#2D2128] focus:outline-none focus:border-[#D13B5E] resize-none"
            />
            <div className="flex items-center justify-end gap-3">
              {saved && <span className="text-xs text-[#D13B5E]">حُفظت الهمسة</span>}
              <button
                type="button"
                onClick={handleSaveNote}
                className="min-h-[40px] px-5 rounded-xl bg-[#D13B5E] text-white text-xs font-medium hover:bg-[#B52D4D] transition-colors cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function HeartCounterRow({
  label,
  value,
  tint,
  onInc,
  onDec,
}: {
  label: string;
  value: number;
  tint: 'rose' | 'dark' | 'gold';
  onInc: () => void;
  onDec: () => void;
}) {
  const styles =
    tint === 'rose'
      ? { bg: '#FCF3F5', border: '#F0D5DC', countColor: '#D13B5E' }
      : tint === 'gold'
        ? { bg: '#FDF8E9', border: '#EFE0AC', countColor: '#8A6512' }
        : { bg: '#F4F2F5', border: '#DDD8DF', countColor: '#231D26' };

  return (
    <div
      className="rounded-2xl border p-3.5 flex items-center justify-between gap-3"
      style={{ backgroundColor: styles.bg, borderColor: styles.border }}
    >
      <span className="text-sm text-[#2D2128] leading-snug">{label}</span>
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onDec}
          aria-label={`إنقاص ${label}`}
          className="w-9 h-9 rounded-xl bg-white border border-[#E6DFE3] flex items-center justify-center text-[#5D5460] hover:bg-[#FAF8F9] cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span
          className="min-w-[28px] text-center text-base font-semibold tabular-nums"
          style={{ color: styles.countColor }}
        >
          {value}
        </span>
        <button
          type="button"
          onClick={onInc}
          aria-label={`زيادة ${label}`}
          className="w-9 h-9 rounded-xl bg-white border border-[#E6DFE3] flex items-center justify-center text-[#2D2128] hover:bg-[#FAF8F9] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
