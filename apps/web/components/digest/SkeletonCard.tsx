import { Skeleton } from '@/components/ui/skeleton';

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
      {/* Pillar badge + story number */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-4 w-8" />
      </div>

      {/* Headline */}
      <div className="space-y-2">
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-3/4" />
      </div>

      {/* Sources row */}
      <div className="flex gap-3">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-14" />
      </div>

      {/* Key bullets */}
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-4/5" />
      </div>

      {/* Summary paragraph */}
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>

      {/* Perspective blocks */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl p-4 space-y-2" style={{ backgroundColor: '#EEF3FB' }}>
          <Skeleton className="h-4 w-24" style={{ backgroundColor: '#d1def5' }} />
          <Skeleton className="h-3 w-full" style={{ backgroundColor: '#d1def5' }} />
          <Skeleton className="h-3 w-full" style={{ backgroundColor: '#d1def5' }} />
          <Skeleton className="h-3 w-2/3" style={{ backgroundColor: '#d1def5' }} />
        </div>
        <div className="rounded-xl p-4 space-y-2" style={{ backgroundColor: '#FBF1EE' }}>
          <Skeleton className="h-4 w-28" style={{ backgroundColor: '#f0d9d3' }} />
          <Skeleton className="h-3 w-full" style={{ backgroundColor: '#f0d9d3' }} />
          <Skeleton className="h-3 w-full" style={{ backgroundColor: '#f0d9d3' }} />
          <Skeleton className="h-3 w-2/3" style={{ backgroundColor: '#f0d9d3' }} />
        </div>
      </div>
    </div>
  );
}
