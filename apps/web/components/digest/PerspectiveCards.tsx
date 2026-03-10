'use client';

interface PerspectiveCardsProps {
  leftPerspective: string;
  rightPerspective: string;
}

export function PerspectiveCards({ leftPerspective, rightPerspective }: PerspectiveCardsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {/* Left / Progressive */}
      <div
        className="flex-1 rounded-xl p-4 space-y-2"
        style={{ backgroundColor: '#EEF3FB' }}
      >
        <div className="flex items-center gap-1.5">
          <svg className="w-4 h-4 opacity-50" fill="currentColor" viewBox="0 0 24 24" style={{ color: '#1A3A5C' }}>
            <path d="M3 21c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-2H3v2zm5-18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 5c-1.65 0-3 1.35-3 3h6c0-1.65-1.35-3-3-3zM3 17h18v-2c0-3.32-4.69-5-7-5-.36 0-.74.03-1.1.08C11.88 9.41 10.63 9 9.5 9c-2.76 0-5 2.24-5 5H2c-.55 0-1 .45-1 1s.45 1 1 1h1z" />
          </svg>
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#1A3A5C' }}>
            Progressive View
          </span>
        </div>
        <p className="text-sm leading-relaxed text-gray-700">{leftPerspective}</p>
      </div>

      {/* Right / Conservative */}
      <div
        className="flex-1 rounded-xl p-4 space-y-2"
        style={{ backgroundColor: '#FBF1EE' }}
      >
        <div className="flex items-center justify-end gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#1A3A5C' }}>
            Conservative View
          </span>
          <svg className="w-4 h-4 opacity-50" fill="currentColor" viewBox="0 0 24 24" style={{ color: '#1A3A5C' }}>
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </div>
        <p className="text-sm leading-relaxed text-gray-700">{rightPerspective}</p>
      </div>
    </div>
  );
}
