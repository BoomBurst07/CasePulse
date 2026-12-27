import React from "react";
import { RotateCcw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error, _info: React.ErrorInfo): void {
    // Gracefully contain rendering failures without blanking the viewport
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = "/";
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-[#fbf9f5] dark:bg-[#11100e] text-[#1c1917] dark:text-[#f5f2ec]">
          <div className="max-w-md w-full border border-[#e6dfd3] dark:border-[#2d2924] bg-white dark:bg-[#1a1815] rounded-2xl p-8 text-center">
            <p className="font-mono text-xs tracking-widest uppercase text-stone-500 dark:text-stone-400 mb-3">
              CasePulse
            </p>
            <h1 className="font-serif text-2xl font-semibold mb-3">
              Something interrupted this page
            </h1>
            <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300 mb-6">
              Your saved progress and bookmarks are safely stored on this
              device. Return home to continue reading.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#14532d] hover:bg-[#166534] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Return to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
