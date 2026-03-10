'use client';

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

// Full-width error banner for top-level failures (news fetch, full digest failure)
// PRD Section 4.4: "Red error banner + Retry button"
export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-4 flex items-start gap-3">
      {/* Error icon */}
      <div className="flex-shrink-0 mt-0.5">
        <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
          />
        </svg>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm text-red-700 leading-relaxed">{message}</p>
      </div>

      <button
        onClick={onRetry}
        className="flex-shrink-0 text-sm font-medium text-red-700 underline underline-offset-2 hover:text-red-900 transition-colors"
      >
        Retry
      </button>
    </div>
  );
}
