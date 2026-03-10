'use client';

type RunStatus = 'idle' | 'fetching' | 'analyzing' | 'writing' | 'done' | 'error';

interface ProgressBarProps {
  progress: number;
  message: string;
  stage: RunStatus;
}

const STAGE_LABELS: Record<RunStatus, string> = {
  idle: '',
  fetching: 'Fetching News',
  analyzing: 'Analyzing',
  writing: 'Writing',
  done: 'Done',
  error: 'Error',
};

export function ProgressBar({ progress, message, stage }: ProgressBarProps) {
  if (stage === 'idle') return null;

  const stageLabel = STAGE_LABELS[stage];

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide uppercase" style={{ color: '#1A3A5C' }}>
          {stageLabel}
        </span>
        <span className="text-xs text-gray-500">{progress}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%`, backgroundColor: '#1A3A5C' }}
        />
      </div>
      {message && (
        <p className="text-xs text-gray-500">{message}</p>
      )}
    </div>
  );
}
