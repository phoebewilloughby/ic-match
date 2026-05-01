'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import lpsData from '@/data/lps.json';
import fundsData from '@/data/funds.json';

interface Result {
  id: string;
  label: string;
  type: 'lp' | 'fund';
  href: string;
}

const allResults: Result[] = [
  ...(lpsData as { id: string; name: string }[]).map(lp => ({
    id: lp.id,
    label: lp.name,
    type: 'lp' as const,
    href: `/lps/${lp.id}`,
  })),
  ...(fundsData as { id: string; name: string }[]).map(f => ({
    id: f.id,
    label: f.name,
    type: 'fund' as const,
    href: `/funds/${f.id}`,
  })),
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = query.trim()
    ? allResults.filter(r => r.label.toLowerCase().includes(query.toLowerCase()))
    : allResults.slice(0, 8);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected(s => Math.min(s + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected(s => Math.max(s - 1, 0));
    } else if (e.key === 'Enter') {
      const item = filtered[selected];
      if (item) {
        router.push(item.href);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden border border-[#E5E5E5]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-4 py-3 border-b border-[#E5E5E5]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6B6B6B" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Search LPs, funds…"
            className="flex-1 outline-none text-sm text-[#0A0A0A] placeholder:text-[#9B9B9B]"
          />
          <kbd className="text-xs text-[#9B9B9B] border border-[#E5E5E5] rounded px-1.5 py-0.5">Esc</kbd>
        </div>

        <ul className="max-h-80 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-[#9B9B9B]">No results found</li>
          ) : (
            filtered.map((r, i) => (
              <li key={r.id}>
                <button
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === selected ? 'bg-[#6A2B7E]/8' : 'hover:bg-[#F5F5F4]'
                  }`}
                  onClick={() => { router.push(r.href); onClose(); }}
                  onMouseEnter={() => setSelected(i)}
                >
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium uppercase tracking-wide ${
                    r.type === 'lp' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                    {r.type}
                  </span>
                  <span className="text-sm text-[#0A0A0A]">{r.label}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
