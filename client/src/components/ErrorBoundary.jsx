/**
 * Error Boundary Component
 * Catches React errors and displays fallback UI
 */

import { Component } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

const ERR_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-err {
  --edge: #141c33;
  min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem;
  font-family: 'Nunito', system-ui, sans-serif; color: #fff;
  background:
    radial-gradient(120% 80% at 50% -10%, rgba(229,72,63,.18), transparent 55%),
    linear-gradient(180deg, #2b1d0c, #1a1208 70%, #120c06);
}
.af-err-badge {
  display: inline-flex; align-items: center; justify-content: center;
  width: 108px; height: 108px; border-radius: 50%;
  background: radial-gradient(circle at 50% 35%, #e5695f, #b4352c);
  border: 5px solid #241705;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.3), 0 6px 0 #241705, 0 14px 24px rgba(0,0,0,.45);
}
.af-err-panel {
  background: linear-gradient(180deg, #3a2a12, #241705);
  border: 5px solid #241705; border-radius: 20px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 8px 0 #140d05, 0 16px 28px rgba(0,0,0,.4);
}
.af-err-title {
  font-family: 'Lilita One', 'Nunito', sans-serif; font-size: clamp(1.6rem, 5vw, 2.4rem); line-height: 1.05;
  color: #ffd23f;
  text-shadow: -2px -2px 0 var(--edge), 2px -2px 0 var(--edge), -2px 2px 0 var(--edge), 2px 2px 0 var(--edge), 0 4px 0 var(--edge);
}
.af-err-details {
  background: rgba(0,0,0,.35); border: 2px solid #241705; border-radius: 12px; padding: .9rem 1rem;
}
.af-err-details > summary {
  color: #ffc83d; font-weight: 800; cursor: pointer; list-style: none;
}
.af-err-details > summary::marker, .af-err-details > summary::-webkit-details-marker { display: none; }
.af-err-details > summary::before { content: '▸ '; }
.af-err-details[open] > summary::before { content: '▾ '; }
.af-err-trace {
  margin-top: .75rem; color: #ffb3ab; font-size: .8rem; font-family: ui-monospace, Menlo, Consolas, monospace;
  max-height: 16rem; overflow: auto;
}
.af-err-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: .45rem;
  font-family: 'Lilita One', sans-serif; font-size: 1rem; color: #fff;
  padding: .55rem 1.3rem; border: 4px solid var(--edge); border-radius: 12px;
  text-shadow: 0 2px 0 rgba(0,0,0,.45); cursor: pointer; transition: filter .15s;
}
.af-err-btn:hover { filter: brightness(1.1); }
.af-err-btn--gold { color: #3b2a0c; text-shadow: none; background: linear-gradient(180deg, #ffe07a, #e58b12); box-shadow: inset 0 3px 0 rgba(255,255,255,.5), 0 5px 0 var(--edge); }
.af-err-btn--wood { background: linear-gradient(180deg, #7a5422, #3f2a10); box-shadow: inset 0 3px 0 rgba(255,255,255,.25), 0 5px 0 var(--edge); }
@keyframes af-err-pop { from { opacity: 0; transform: translateY(14px) scale(.98); } to { opacity: 1; transform: none; } }
.af-err-pop { animation: af-err-pop .35s ease-out both; }
@media (prefers-reduced-motion: reduce) { .af-err-pop { animation: none; } }
`;

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });

    // You can also log to an error reporting service here
    // logErrorToService(error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="af-err">
          <style>{ERR_CSS}</style>
          <div className="max-w-2xl w-full af-err-pop">
            {/* Icon */}
            <div className="text-center mb-6">
              <span className="af-err-badge">
                <AlertTriangle className="w-14 h-14" style={{ color: '#fff' }} strokeWidth={2.2} aria-hidden="true" />
              </span>
            </div>

            {/* Panel */}
            <div className="af-err-panel p-6 md:p-8">
              <h1 className="af-err-title text-center mb-3">Oops! Something went wrong</h1>
              <p className="text-center font-bold mb-6" style={{ color: '#f1e6cf' }}>
                An unexpected error occurred. It&apos;s been logged and we&apos;ll look into it.
              </p>

              {/* Error Details (Development only) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="af-err-details mb-6">
                  <summary>Error details (development)</summary>
                  <div className="af-err-trace">
                    <div className="mb-2">
                      <strong>Error:</strong> {this.state.error.toString()}
                    </div>
                    {this.state.errorInfo && (
                      <div>
                        <strong>Stack trace:</strong>
                        <pre className="mt-2 whitespace-pre-wrap">
                          {this.state.errorInfo.componentStack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button onClick={this.handleReset} className="af-err-btn af-err-btn--gold">
                  <RefreshCw size={18} aria-hidden="true" />
                  <span>Try again</span>
                </button>
                <button onClick={this.handleGoHome} className="af-err-btn af-err-btn--wood">
                  <Home size={18} aria-hidden="true" />
                  <span>Go home</span>
                </button>
              </div>
            </div>

            <p className="text-center text-sm font-bold mt-5" style={{ color: 'rgba(245,241,232,.7)' }}>
              If this problem persists, please contact support.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
