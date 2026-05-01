import { AlertTriangle } from 'lucide-react';
import type { WatchOutLine } from '@/types';

interface WatchOutRowProps {
  watchOut: WatchOutLine;
}

export function WatchOutRow({ watchOut }: WatchOutRowProps) {
  const color =
    watchOut.severity === 'medium'
      ? 'text-[#B5564E]'
      : 'text-[#C19A4A]';

  return (
    <div className="flex items-start gap-2">
      <AlertTriangle size={14} className={`${color} shrink-0 mt-0.5`} />
      <span className="text-sm text-[#3A3A3A] leading-relaxed">{watchOut.text}</span>
    </div>
  );
}
