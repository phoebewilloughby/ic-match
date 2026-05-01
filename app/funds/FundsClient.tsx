'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Fund } from '@/types';

interface FundsClientProps {
  funds: Fund[];
  strongCountByFund: Record<string, number>;
}

const STRATEGIES = ['All', 'LongShortEquity', 'GlobalMacro', 'Credit', 'DistressedDebt', 'EventDriven', 'Quant', 'VC', 'GrowthEquity', 'PrivateEquity', 'RealEstate', 'Infrastructure', 'DirectLending', 'Healthcare', 'BioTech'];

function formatStrategy(s: string) {
  return s.replace(/([A-Z])/g, ' $1').trim();
}

export function FundsClient({ funds, strongCountByFund }: FundsClientProps) {
  const [search, setSearch] = useState('');
  const [strategyFilter, setStrategyFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'aum' | 'name' | 'strong' | 'irr'>('strong');

  const filtered = useMemo(() => {
    let result = [...funds];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(f =>
        f.name.toLowerCase().includes(q) ||
        f.strategy.toLowerCase().includes(q) ||
        f.hqCity.toLowerCase().includes(q)
      );
    }
    if (strategyFilter !== 'All') {
      result = result.filter(f => f.strategy === strategyFilter);
    }
    if (sortBy === 'aum') result.sort((a, b) => b.firmAum - a.firmAum);
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === 'irr') result.sort((a, b) => (b.trackRecordIRR || 0) - (a.trackRecordIRR || 0));
    else result.sort((a, b) => (strongCountByFund[b.id] || 0) - (strongCountByFund[a.id] || 0));
    return result;
  }, [funds, search, strategyFilter, sortBy, strongCountByFund]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0A0A0A]">Funds</h1>
          <p className="text-[#6B6B6B] text-sm mt-1">{funds.length} funds in the platform</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-2 bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 flex-1 max-w-xs">
          <Search size={14} className="text-[#9B9B9B]" />
          <input
            type="text"
            placeholder="Search funds…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm outline-none placeholder:text-[#9B9B9B]"
          />
        </div>

        <select
          value={strategyFilter}
          onChange={e => setStrategyFilter(e.target.value)}
          className="bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm outline-none"
        >
          {STRATEGIES.map(s => (
            <option key={s} value={s}>{s === 'All' ? 'All Strategies' : formatStrategy(s)}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as 'aum' | 'name' | 'strong' | 'irr')}
          className="bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm outline-none"
        >
          <option value="strong">Sort: Strong Matches</option>
          <option value="aum">Sort: Firm AUM</option>
          <option value="irr">Sort: Track Record</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-[#E5E5E5] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#FAFAF9]">
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">Fund</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden sm:table-cell">Strategy</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden md:table-cell">Firm AUM</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden lg:table-cell">Status</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden xl:table-cell">IRR</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">Matches</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(fund => {
              const strongCount = strongCountByFund[fund.id] || 0;
              const statusColor = fund.status === 'Open' ? 'text-[#4A7C59]' : fund.status === 'Closing' ? 'text-[#C19A4A]' : 'text-[#B5564E]';
              return (
                <tr
                  key={fund.id}
                  className="border-b border-[#E5E5E5] last:border-0 hover:bg-[#FAFAF9] transition-colors cursor-pointer"
                  onClick={() => window.location.href = `/funds/${fund.id}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: fund.brandColor }}
                      >
                        {fund.initials}
                      </div>
                      <div>
                        <Link href={`/funds/${fund.id}`} className="font-medium text-[#0A0A0A] hover:text-[#6A2B7E]">
                          {fund.name}
                        </Link>
                        <p className="text-xs text-[#9B9B9B]">{fund.subStrategy}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs bg-[#F5F5F4] text-[#6B6B6B] px-2 py-0.5 rounded-full">
                      {formatStrategy(fund.strategy)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell mono text-[#3A3A3A]">
                    {fund.firmAumLabel}
                  </td>
                  <td className="px-4 py-3 text-center hidden lg:table-cell">
                    <span className={`text-xs font-medium ${statusColor}`}>{fund.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden xl:table-cell mono text-[#3A3A3A]">
                    {fund.trackRecordIRR != null ? `${fund.trackRecordIRR}%` : '—'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {strongCount > 0 ? (
                      <span className="inline-flex items-center gap-1 bg-[#4A7C59]/10 text-[#4A7C59] text-xs font-semibold px-2 py-0.5 rounded-full">
                        {strongCount} strong
                      </span>
                    ) : (
                      <span className="text-xs text-[#9B9B9B]">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
