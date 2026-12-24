import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#050507] px-6 text-center text-white">
          <div className="w-full max-w-md border border-white/15 bg-[#09090D] p-8">
            <h1 className="font-display text-3xl font-extrabold uppercase">Something Went Wrong</h1>
            <p className="mt-3 text-sm text-zinc-400">
              We hit an issue loading the page. Please reload to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 cursor-pointer bg-[#D91E2A] px-6 py-2.5 font-display text-base font-bold tracking-wider text-white uppercase hover:bg-[#B81621]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
