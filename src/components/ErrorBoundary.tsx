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
        <div className="min-h-dvh flex items-center justify-center px-6 py-16 bg-canvas text-ink-primary">
          <div className="max-w-md w-full border border-border-subtle bg-elevated rounded-xl p-8 text-center">
            <p className="font-mono text-xs tracking-widest uppercase text-ink-muted mb-3">
              CasePulse
            </p>
            <h1 className="type-h2 font-semibold mb-3 text-ink-primary">
              Something interrupted this page
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary mb-6">
              Your saved progress and bookmarks are safely stored on this
              device. Return home to continue reading.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Return to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
