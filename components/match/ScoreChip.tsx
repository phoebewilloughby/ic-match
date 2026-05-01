import { cn } from '@/lib/utils';

interface ScoreChipProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ScoreChip({ score, size = 'md', className }: ScoreChipProps) {
  const color =
    score >= 80
      ? 'bg-[#4A7C59] text-white'
      : score >= 60
      ? 'bg-[#C19A4A] text-white'
      : 'bg-[#B5564E] text-white';

  const sizeClass =
    size === 'sm'
      ? 'text-xs px-2 py-0.5 font-semibold'
      : size === 'lg'
      ? 'text-2xl px-5 py-2 font-bold min-w-[80px] justify-center'
      : 'text-sm px-2.5 py-1 font-semibold';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full tabular-nums',
        color,
        sizeClass,
        className
      )}
    >
      {score}
    </span>
  );
}
