'use client';

// Full-screen offline state per PRD Section 4.4
// Auto-detects reconnection via the useOnlineStatus hook (event-driven, no polling)
export function OfflineState() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAFAF7]">
      <div className="flex flex-col items-center gap-6 max-w-sm text-center px-6">
        {/* Offline icon */}
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
          <svg
            className="w-10 h-10 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 3l18 18M8.111 8.111A9 9 0 0120.485 15.9M1.515 8.1A9 9 0 0115.9 20.485M6.343 6.343A8 8 0 0117.657 17.657"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 18h.01"
            />
          </svg>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-[#1A3A5C]" style={{ fontFamily: 'Playfair Display, serif' }}>
            You appear to be offline
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Mike's Daily Digest requires an internet connection to fetch the latest news and generate your briefing.
            Reconnect to continue.
          </p>
        </div>

        {/* Animated waiting indicator */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-gray-400" />
          </span>
          Waiting for connection…
        </div>
      </div>
    </div>
  );
}
