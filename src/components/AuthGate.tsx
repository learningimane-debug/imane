import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { signInWithGoogle } from '../firebase';
import { FloralCornerAccent, PAGE_THEMES } from './FloralAccents';

export function AuthGate() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const theme = PAGE_THEMES.today;

  const handleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch {
      setError('تعذر تسجيل الدخول في هذه اللحظة. يرجى المحاولة مجدداً.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6 py-12 relative overflow-hidden"
      style={{ background: theme.canvasGradient }}
    >
      <FloralCornerAccent
        theme={theme}
        className="fixed top-2 left-2 w-56 h-36 opacity-80 hidden sm:block"
      />
      <FloralCornerAccent
        theme={PAGE_THEMES.intentions}
        className="fixed bottom-4 right-4 w-52 h-32 opacity-75 rotate-180 hidden sm:block"
      />

      <div
        className="relative z-10 w-full max-w-lg bg-white/95 backdrop-blur-sm border border-[#E1D5F7] rounded-3xl p-8 sm:p-12 text-center"
        style={{ boxShadow: '0 20px 55px -28px rgba(105, 72, 184, 0.35)' }}
      >
        <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-[#EFE8FF] flex items-center justify-center">
          <div className="relative flex items-center justify-center">
            <Moon className="w-7 h-7 text-[#7A5BC7]" strokeWidth={1.8} />
            <Sun className="w-4 h-4 text-[#F2BE36] -mr-2 -mt-4" strokeWidth={2.25} />
          </div>
        </div>

        <h1 className="font-display text-4xl font-bold text-[#2D2246] tracking-tight mb-3">
          إيمان
        </h1>
        <p className="text-[15px] text-[#665984] leading-relaxed max-w-sm mx-auto mb-8">
          مساحتكِ اليومية المشرقة للقيام والأذكار، تحدي الختمة، بطاقات النية، وبناء خلق اليقين وترك الغيبة.
        </p>

        <button
          type="button"
          onClick={handleSignIn}
          disabled={loading}
          className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#7A5BC7] text-white text-sm font-medium hover:bg-[#6647B3] active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
        >
          {loading ? 'جارٍ تسجيل الدخول...' : 'الدخول بحساب Google'}
        </button>

        {error && (
          <p className="mt-4 text-xs text-[#B52D4D]" role="alert">
            {error}
          </p>
        )}

        <div className="mt-8 pt-6 border-t border-[#EFE8FA] flex items-center justify-center gap-3 text-xs text-[#8A7EAA]">
          <span>مهام اليوم</span>
          <span aria-hidden="true">·</span>
          <span>بطاقات النية</span>
          <span aria-hidden="true">·</span>
          <span>روضة القلب</span>
        </div>
      </div>
    </div>
  );
}
