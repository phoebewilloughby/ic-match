'use client';

import { useState } from 'react';

const DEFAULT_WEIGHTS: Record<string, number> = {
  strategyAlignment: 30,
  subStrategyAlignment: 10,
  ticketFit: 15,
  aumFit: 10,
  geographicFit: 10,
  lockupLiquidity: 5,
  feeCompatibility: 5,
  trackRecord: 10,
  softSignals: 5,
};

const WEIGHT_LABELS: Record<string, string> = {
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

const INTEGRATIONS = [
  { name: 'iConnections Platform', status: 'Connected', desc: 'LP & fund activity signals' },
  { name: 'Salesforce CRM', status: 'Connected', desc: 'Contact sync & relationship tracking' },
  { name: 'Microsoft Exchange', status: 'Connected', desc: 'Email logging' },
  { name: 'DocuSign', status: 'Connected', desc: 'NDA & subscription document delivery' },
];

export function SettingsClient() {
  const [weights, setWeights] = useState<Record<string, number>>(DEFAULT_WEIGHTS);
  const [saved, setSaved] = useState(false);

  const totalWeight = Object.values(weights).reduce((s, v) => s + v, 0);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS);
  };

  const handleResetDemo = () => {
    if (typeof window !== 'undefined') {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('icx-match-')) {
          localStorage.removeItem(key);
        }
      }
      window.location.reload();
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-[#0A0A0A] mb-6">Settings</h1>

      {/* Profile */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6">
        <h2 className="font-semibold text-[#0A0A0A] mb-4">Profile</h2>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#6A2B7E] flex items-center justify-center text-white font-bold">
            PW
          </div>
          <div>
            <p className="font-medium text-[#0A0A0A]">Phoebe Willoughby</p>
            <p className="text-sm text-[#6B6B6B]">pwilloughby@iconnections.io</p>
            <p className="text-xs text-[#9B9B9B]">Senior CSM</p>
          </div>
        </div>
      </div>

      {/* Integrations */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6">
        <h2 className="font-semibold text-[#0A0A0A] mb-4">Integrations</h2>
        <div className="space-y-3">
          {INTEGRATIONS.map(int => (
            <div key={int.name} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[#0A0A0A]">{int.name}</p>
                <p className="text-xs text-[#9B9B9B]">{int.desc}</p>
              </div>
              <span className="text-xs bg-[#4A7C59]/10 text-[#4A7C59] px-2.5 py-1 rounded-full font-medium">
                {int.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Algorithm tuning */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[#0A0A0A]">Algorithm Weights</h2>
          <span className={`text-xs font-medium mono ${Math.abs(totalWeight - 100) > 1 ? 'text-[#B5564E]' : 'text-[#4A7C59]'}`}>
            Total: {totalWeight}%
          </span>
        </div>
        <p className="text-xs text-[#9B9B9B] mb-4">Adjust how each dimension influences the match score. Weights should sum to 100.</p>

        <div className="space-y-4">
          {Object.entries(weights).map(([dim, val]) => (
            <div key={dim}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-medium text-[#3A3A3A]">
                  {WEIGHT_LABELS[dim] ?? dim}
                </label>
                <span className="text-sm mono text-[#6B6B6B]">{val}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={val}
                onChange={e => setWeights(w => ({ ...w, [dim]: parseInt(e.target.value) }))}
                className="w-full accent-[#6A2B7E]"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={handleSave}
            className={`px-4 py-2 text-sm rounded-lg transition-colors ${saved ? 'bg-[#4A7C59] text-white' : 'bg-[#6A2B7E] text-white hover:bg-[#5a2268]'}`}
          >
            {saved ? 'Matches recomputed ✓' : 'Save Weights'}
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 text-sm rounded-lg border border-[#E5E5E5] text-[#6B6B6B] hover:border-[#6A2B7E] transition-colors"
          >
            Reset to defaults
          </button>
        </div>
      </div>

      {/* Demo reset */}
      <div className="bg-white rounded-lg border border-[#E5E5E5] p-5">
        <h2 className="font-semibold text-[#0A0A0A] mb-2">Demo Data</h2>
        <p className="text-sm text-[#6B6B6B] mb-4">
          Reset all demo interactions (dismissed, pushed, starred matches) back to their initial state.
        </p>
        <button
          onClick={handleResetDemo}
          className="px-4 py-2 text-sm rounded-lg border border-[#B5564E] text-[#B5564E] hover:bg-[#B5564E]/5 transition-colors"
        >
          Reset demo data
        </button>
      </div>
    </div>
  );
}
