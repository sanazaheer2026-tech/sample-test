import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5EDE8] text-[#30231F] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E9DED5] p-8 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B77C75] mb-3">SANA&apos;S</p>
            <h1 className="font-editorial text-3xl mb-3">Something went wrong</h1>
            <p className="text-sm text-[#30231F]/70 mb-6">
              We encountered an unexpected issue loading this view. Please refresh or return to the boutique home.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-6 py-3 bg-[#30231F] text-white text-xs tracking-[0.15em] uppercase hover:bg-[#B77C75] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
