'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { LP } from '@/types';

interface LPsClientProps {
  lps: LP[];
  strongCountByLp: Record<string, number>;
}

const LP_TYPES = ['All', 'PublicPension', 'CorporatePension', 'Endowment', 'Foundation', 'FamilyOffice', 'Insurance', 'FundOfFunds', 'Sovereign'];

function formatType(t: string) {
  return t.replace(/([A-Z])/g, ' $1').trim();
}

export function LPsClient({ lps, strongCountByLp }: LPsClientProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'aum' | 'name' | 'strong'>('strong');

  const filtered = useMemo(() => {
    let result = [...lps];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(lp =>
        lp.name.toLowerCase().includes(q) ||
        lp.hqCity.toLowerCase().includes(q) ||
        lp.primaryContact.lastName.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== 'All') {
      result = result.filter(lp => lp.type === typeFilter);
    }
    if (sortBy === 'aum') result.sort((a, b) => b.aum - a.aum);
    else if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    else result.sort((a, b) => (strongCountByLp[b.id] || 0) - (strongCountByLp[a.id] || 0));
    return result;
  }, [lps, search, typeFilter, sortBy, strongCountByLp]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0A0A0A]">Limited Partners</h1>
          <p className="text-[#6B6B6B] text-sm mt-1">{lps.length} LPs across your book</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="flex items-center gap-2 bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 flex-1 max-w-xs">
          <Search size={14} className="text-[#9B9B9B]" />
          <input
            type="text"
            placeholder="Search LPs…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 text-sm outline-none placeholder:text-[#9B9B9B]"
          />
        </div>

        <select
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
          className="bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm outline-none"
        >
          {LP_TYPES.map(t => <option key={t} value={t}>{t === 'All' ? 'All Types' : formatType(t)}</option>)}
        </select>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as 'aum' | 'name' | 'strong')}
          className="bg-white border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm outline-none"
        >
          <option value="strong">Sort: Strong Matches</option>
          <option value="aum">Sort: AUM</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#FAFAF9]">
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">LP</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden sm:table-cell">Type</th>
              <th className="text-right px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden md:table-cell">AUM</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden lg:table-cell">Location</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide hidden xl:table-cell">Contact</th>
              <th className="text-center px-4 py-3 text-xs font-medium text-[#6B6B6B] uppercase tracking-wide">Matches</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(lp => {
              const strongCount = strongCountByLp[lp.id] || 0;
              return (
                <tr
                  key={lp.id}
                  className="border-b border-[#E5E5E5] last:border-0 hover:bg-[#FAFAF9] transition-colors cursor-pointer"
                  onClick={() => window.location.href = `/lps/${lp.id}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: lp.brandColor }}
                      >
                        {lp.initials}
                      </div>
                      <Link href={`/lps/${lp.id}`} className="font-medium text-[#0A0A0A] hover:text-[#6A2B7E]">
                        {lp.name}
                      </Link>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs bg-[#F5F5F4] text-[#6B6B6B] px-2 py-0.5 rounded-full">
                      {formatType(lp.type)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right hidden md:table-cell mono text-[#3A3A3A]">
                    {lp.aumLabel}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-[#6B6B6B]">
                    {lp.hqCity}, {lp.hqCountry}
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell text-[#6B6B6B]">
                    {lp.primaryContact.firstName} {lp.primaryContact.lastName}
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
