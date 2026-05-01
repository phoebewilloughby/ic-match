import { Check, Target, Sparkles } from 'lucide-react';
import type { ReasonLine } from '@/types';

interface ReasonRowProps {
  reason: ReasonLine;
}

export function ReasonRow({ reason }: ReasonRowProps) {
  const icon =
    reason.icon === 'check' ? (
      <Check size={14} className="text-[#4A7C59] shrink-0 mt-0.5" />
    ) : reason.icon === 'target' ? (
      <Target size={14} className="text-[#6A2B7E] shrink-0 mt-0.5" />
    ) : (
      <Sparkles size={14} className="text-[#C19A4A] shrink-0 mt-0.5" />
    );

  return (
    <div className="flex items-start gap-2">
      {icon}
      <span className="text-sm text-[#3A3A3A] leading-relaxed">{reason.text}</span>
    </div>
  );
}
