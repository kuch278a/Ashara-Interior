import { Component } from 'react';
import { Home, RefreshCw } from 'lucide-react';

/**
 * ErrorBoundary - Graceful error handling with recovery UI
 * 
 * Class component that catches JavaScript errors anywhere in the child
 * component tree, logs the error, and displays a luxury-styled fallback UI
 * with recovery options.
 * 
 * @component
 * @example
 * // Wrap a page component
 * <ErrorBoundary>
 *   <ProjectsPage />
 * </ErrorBoundary>
 * 
 * // With custom recovery action
 * <ErrorBoundary onReset={() => window.location.reload()}>
 *   <AdminPortal />
 * </ErrorBoundary>
 * 
 * @class
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(_error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    } else {
      // In production, preserve console.error for monitoring
      console.error('Application error:', error.message);
    }
    
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
    
    // Call custom reset handler if provided
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleGoHome = () => {
    window.location.hash = '#home';
    this.handleReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-ashara-cream dark:bg-ashara-dark flex items-center justify-center px-4 py-16">
          <div className="max-w-2xl w-full text-center">
            {/* Error icon */}
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-ashara-terracotta/10 dark:bg-ashara-terracotta/20">
                <svg 
                  className="w-10 h-10 text-ashara-terracotta"
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={1.5} 
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                  />
                </svg>
              </div>
            </div>

            {/* Error message */}
            <h1 className="font-serif text-3xl sm:text-4xl text-ashara-teal dark:text-white mb-4">
              Something Went Wrong
            </h1>
            <p className="text-ashara-muted dark:text-ashara-taupe text-lg mb-8 max-w-lg mx-auto">
              We apologize for the inconvenience. An unexpected error has occurred. 
              Please try refreshing the page or return to the home page.
            </p>

            {/* Error details in development */}
            {import.meta.env.DEV && this.state.error && (
              <details className="mb-8 text-left bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <summary className="cursor-pointer text-sm font-medium text-red-800 dark:text-red-400 mb-2">
                  Error Details (Development Only)
                </summary>
                <pre className="text-xs text-red-700 dark:text-red-300 overflow-auto">
                  {this.state.error.toString()}
                  {this.state.errorInfo && '\n\n' + this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}

            {/* Recovery actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={this.handleReset}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-ashara-teal hover:bg-ashara-teal-hover text-white rounded-sm transition-colors duration-200 font-light tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Try Again
              </button>
              <button
                onClick={this.handleGoHome}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-ashara-charcoal text-ashara-teal dark:text-white border border-ashara-teal dark:border-ashara-taupe hover:bg-ashara-mint dark:hover:bg-ashara-muted rounded-sm transition-colors duration-200 font-light tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
