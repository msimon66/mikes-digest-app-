'use client';

interface ErrorCardProps {
  message?: string;
  onRetry?: () => void;
  pillar?: string;
}

// Inline error card occupying a story slot
// PRD Section 4.4: "Partial failure — inline error card for failed story + per-card Retry"
export function ErrorCard({
  message = 'This story could not be loaded.',
  onRetry,
  pillar,
}: ErrorCardProps) {
  return (
    <div className="w-full rounded-xl border border-red-100 bg-white px-6 py-8 flex flex-col items-center gap-4 text-center">
      {/* Icon */}
      <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
        <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
          />
        </svg>
      </div>

      <div className="space-y-1">
        {pillar && (
          <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{pillar}</p>
        )}
        <p className="text-sm text-gray-600">{message}</p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 px-4 py-2 rounded-lg bg-[#1A3A5C] text-white text-sm font-medium hover:bg-[#0D2236] transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
