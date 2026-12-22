import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Last-resort error boundary: if the app throws during render, dismiss the
// HTML preloader (its removal effect lives inside App and never runs) and
// show a recoverable error screen instead of a blank page.
class RootErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error with context in production for monitoring
    console.error('Application crashed:', error);
    if (import.meta.env.DEV && errorInfo) {
      console.error('Component stack:', errorInfo.componentStack);
    }
    
    // Remove the loading spinner on crash
    const loader = document.getElementById('ashara-loader');
    if (loader) loader.remove();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-16 space-y-6 bg-ashara-cream dark:bg-ashara-dark text-ashara-teal dark:text-white">
          {/* Error icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-ashara-terracotta/10 dark:bg-ashara-terracotta/20 mb-4">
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
          
          <p className="text-[11px] uppercase tracking-[0.35em] font-semibold">Critical Error</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-light max-w-lg">The Studio Could Not Be Loaded</h1>
          <p className="text-ashara-muted dark:text-ashara-taupe text-base max-w-md font-light">
            A critical error prevented the application from loading. Please reload the page to try again.
          </p>
          
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-8 py-3 bg-ashara-teal hover:bg-ashara-teal-hover text-white text-xs tracking-[0.2em] uppercase rounded-sm transition-colors duration-200 font-light focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold"
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </React.StrictMode>,
);
