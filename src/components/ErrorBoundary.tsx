import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F5FB] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white border border-[#E6E2F0] rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-bold text-[#2D2640] mb-3">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-sm text-[#6E6684] leading-relaxed mb-6">
              تعذر تحميل البيانات في هذه اللحظة. يمكنك إعادة المحاولة لتعود الأمور إلى هدوئها.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-6 py-2.5 text-sm font-medium rounded-xl bg-[#6B5B95] text-white hover:bg-[#5A4A82] transition-colors cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
