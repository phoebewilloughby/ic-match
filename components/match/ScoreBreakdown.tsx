import type { ScoreDimension } from '@/types';

const DIMENSION_LABELS: Record<string, string> = {
  strategyAlignment: 'Strategy Alignment',
  subStrategyAlignment: 'Sub-Strategy / Themes',
  ticketFit: 'Ticket Size Fit',
  aumFit: 'AUM Fit',
  geographicFit: 'Geographic Fit',
  lockupLiquidity: 'Lockup / Liquidity',
  feeCompatibility: 'Fee Compatibility',
  trackRecord: 'Track Record',
  softSignals: 'Platform Signals',
};

interface ScoreBreakdownProps {
  breakdown: ScoreDimension[];
}

export function ScoreBreakdown({ breakdown }: ScoreBreakdownProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#E5E5E5]">
            <th className="text-left py-2 pr-4 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">Dimension</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide w-16">Weight</th>
            <th className="text-right py-2 px-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide w-16">Score</th>
            <th className="py-2 pl-4 pr-2 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide w-40">Contribution</th>
            <th className="text-right py-2 pl-2 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide w-12">Pts</th>
          </tr>
        </thead>
        <tbody>
          {breakdown.map(dim => {
            const barWidth = Math.min(100, dim.subscore);
            const barColor =
              dim.subscore >= 80
                ? 'bg-[#4A7C59]'
                : dim.subscore >= 60
                ? 'bg-[#C19A4A]'
                : 'bg-[#B5564E]';

            return (
              <tr key={dim.dimension} className="border-b border-[#E5E5E5] last:border-0 hover:bg-[#FAFAF9]">
                <td className="py-2 pr-4 text-[#3A3A3A]">
                  {DIMENSION_LABELS[dim.dimension] ?? dim.dimension}
                </td>
                <td className="py-2 px-3 text-right text-[#6B6B6B] mono">{dim.weight}%</td>
                <td className="py-2 px-3 text-right mono font-medium">{dim.subscore}</td>
                <td className="py-2 pl-4 pr-2">
                  <div className="h-2 bg-[#E5E5E5] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                </td>
                <td className="py-2 pl-2 text-right mono font-semibold text-[#3A3A3A]">
                  {dim.weighted.toFixed(1)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
