'use client';

type RunStatus = 'idle' | 'fetching' | 'analyzing' | 'writing' | 'done' | 'error';

interface RunButtonProps {
  status: RunStatus;
  onRun: () => void;
  onCancel: () => void;
}

export function RunButton({ status, onRun, onCancel }: RunButtonProps) {
  const isRunning = status === 'fetching' || status === 'analyzing' || status === 'writing';

  if (isRunning) {
    return (
      <button
        onClick={onCancel}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-colors"
        style={{ backgroundColor: '#DC2626' }}
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <rect x="4" y="4" width="12" height="12" rx="2" />
        </svg>
        Cancel
      </button>
    );
  }

  return (
    <button
      onClick={onRun}
      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
      style={{ backgroundColor: '#1A3A5C' }}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
      Run Today&#39;s Digest
    </button>
  );
}
