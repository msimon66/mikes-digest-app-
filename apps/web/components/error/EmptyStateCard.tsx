'use client';

interface EmptyStateCardProps {
  pillarName: string;
}

// Shown when a pillar has no stories after deduplication / source fetch
// PRD Section 4.4: "No major stories found for [Pillar Name] today."
// PRD Section 3.2: "Surface 1 story and show an empty state card for the second slot"
export function EmptyStateCard({ pillarName }: EmptyStateCardProps) {
  return (
    <div className="w-full rounded-xl border border-dashed border-gray-200 bg-white px-6 py-8 flex flex-col items-center gap-3 text-center">
      <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
          />
        </svg>
      </div>
      <p className="text-sm text-gray-400">
        No major stories found for <span className="font-medium text-gray-500">{pillarName}</span> today.
      </p>
    </div>
  );
}
