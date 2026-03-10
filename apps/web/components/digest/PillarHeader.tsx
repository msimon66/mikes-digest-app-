import type { Pillar } from '@daily-digest/lib';

interface PillarHeaderProps {
  pillar: Pillar;
  label: string;
}

export function PillarHeader({ pillar: _pillar, label }: PillarHeaderProps) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="w-1 h-6 rounded-full shrink-0" style={{ backgroundColor: '#1A3A5C' }} />
      <span
        className="text-xs font-semibold tracking-widest uppercase"
        style={{ color: '#1A3A5C', fontVariant: 'small-caps' }}
      >
        {label}
      </span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}
