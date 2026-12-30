import { RotateCcw, X } from 'lucide-react';

interface DhikrCounterSheetProps {
  open: boolean;
  title: string;
  phrase: string;
  count: number;
  target: number;
  onChange: (nextCount: number) => void;
  onClose: () => void;
}

export function DhikrCounterSheet({
  open,
  title,
  phrase,
  count,
  target,
  onChange,
  onClose,
}: DhikrCounterSheetProps) {
  if (!open) return null;

  const progress = Math.min(100, Math.round((count / target) * 100));
  const isDone = count >= target;
  const steps = target >= 500 ? [1, 10, 100] : [1, 10, 25];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2640]/35 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#E6E2F0] p-6 pb-8 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#E6E2F0] rounded-full mx-auto mb-5 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-[#2D2640]">{title}</h2>
            <p className="font-display text-lg text-[#6E6684] mt-1 leading-relaxed">{phrase}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] -ml-2 -mt-2 rounded-xl flex items-center justify-center text-[#6E6684] hover:bg-[#F6F5FB] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onChange(Math.min(target, count + 1))}
          className={`w-full rounded-2xl border py-9 px-4 flex flex-col items-center justify-center transition-all active:scale-[0.99] cursor-pointer mb-5 ${
            isDone
              ? 'bg-[#FDF8E7] border-[#F0DF9F] text-[#7A5910]'
              : 'bg-[#F6F5FB] border-[#E6E2F0] text-[#2D2640] hover:border-[#C9BFE0]'
          }`}
        >
          <span className="text-5xl font-semibold tabular-nums leading-none">
            {count}
          </span>
          <span className="text-xs text-[#6E6684] mt-3 tabular-nums">
            من {target} {isDone ? '· اكتمل بحمد الله' : '· اضغط للتسبيح'}
          </span>
          <div className="w-full max-w-[220px] h-1.5 rounded-full bg-white/90 overflow-hidden mt-5">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                isDone ? 'bg-[#F2BE36]' : 'bg-[#7A5BC7]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </button>

        <div className="grid grid-cols-3 gap-2 mb-3">
          {steps.map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => onChange(Math.min(target, count + step))}
              className="min-h-[44px] rounded-xl bg-[#EFEBF7] text-[#4F3F7A] text-sm font-medium tabular-nums hover:bg-[#E4DDF2] active:scale-[0.98] transition-all cursor-pointer"
            >
              +{step}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange(target)}
            className="flex-1 min-h-[44px] rounded-xl bg-[#7A5BC7] text-white text-sm font-medium hover:bg-[#6647B3] transition-colors cursor-pointer"
          >
            إتمام العدد ({target})
          </button>
          <button
            type="button"
            onClick={() => onChange(0)}
            aria-label="تصفير العداد"
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#E6E2F0] text-[#6E6684] hover:bg-[#F6F5FB] transition-colors flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
