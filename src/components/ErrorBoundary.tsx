import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled visibly via fallback UI; avoid noisy unhandled throws.
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full w-full items-center justify-center bg-[var(--bg-void)] p-6 text-center"
        >
          <div className="max-w-md space-y-3 rounded-xl border border-[var(--border-grid)] bg-[var(--bg-panel)] p-6">
            <AlertTriangle className="mx-auto h-7 w-7 text-[var(--status-warn-text)]" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              View failed to load
            </h2>
            <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
              A newer ShipTree version may have deployed while this tab was open, or cached data could not be loaded.
            </p>
            <p className="font-mono text-[10.5px] text-[var(--text-muted)] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12px] font-semibold text-[var(--cta-text)] hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Reload ShipTree
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
