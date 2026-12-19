import React from 'react';
import { Filter, RotateCcw, X, Check } from 'lucide-react';
import { PolicyType, PolicyStatus } from '../../types/insurance';

export interface SlicerState {
  productLine: PolicyType | 'All';
  policyStatus: PolicyStatus | 'All';
  fraudTier: 'All' | 'Low (<0.40)' | 'Medium (0.40-0.69)' | 'High (>=0.70)';
  state: string;
}

interface PowerBiFilterSlicersProps {
  slicers: SlicerState;
  onChange: (slicers: SlicerState) => void;
  onReset: () => void;
  onClose?: () => void;
}

export const PowerBiFilterSlicers: React.FC<PowerBiFilterSlicersProps> = ({
  slicers,
  onChange,
  onReset,
  onClose
}) => {
  const productLines: (PolicyType | 'All')[] = [
    'All',
    'Personal Auto',
    'Homeowners',
    'Commercial Property',
    'Commercial Casualty',
    'Cyber Liability',
    'Workers Compensation'
  ];

  const statuses: (PolicyStatus | 'All')[] = ['All', 'Active', 'Renewed', 'Lapsed', 'Cancelled'];

  const fraudTiers: ('All' | 'Low (<0.40)' | 'Medium (0.40-0.69)' | 'High (>=0.70)')[] = [
    'All',
    'Low (<0.40)',
    'Medium (0.40-0.69)',
    'High (>=0.70)'
  ];

  const states = ['All', 'CA', 'FL', 'NY', 'TX', 'IL', 'OH', 'WA', 'GA', 'CO'];

  const hasActiveFilters = 
    slicers.productLine !== 'All' || 
    slicers.policyStatus !== 'All' || 
    slicers.fraudTier !== 'All' || 
    slicers.state !== 'All';

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col h-full text-xs shrink-0 select-none">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
        <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
          <Filter className="w-3.5 h-3.5 text-amber-500" />
          <span>Report Slicers</span>
        </div>
        <div className="flex items-center gap-1">
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 rounded transition-colors"
              title="Reset all slicers"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        {/* Product Line Slicer */}
        <div>
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Product Line
          </label>
          <div className="space-y-1">
            {productLines.map(line => (
              <button
                key={line}
                onClick={() => onChange({ ...slicers, productLine: line })}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-colors text-left ${
                  slicers.productLine === line
                    ? 'bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 font-medium'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="truncate">{line}</span>
                {slicers.productLine === line && <Check className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Policy Status Slicer */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Policy Status
          </label>
          <div className="grid grid-cols-2 gap-1">
            {statuses.map(st => (
              <button
                key={st}
                onClick={() => onChange({ ...slicers, policyStatus: st })}
                className={`px-2 py-1 rounded text-center transition-colors truncate ${
                  slicers.policyStatus === st
                    ? 'bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 font-medium'
                    : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Fraud Risk Tier */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            ML Fraud Score Tier
          </label>
          <div className="space-y-1">
            {fraudTiers.map(tier => (
              <button
                key={tier}
                onClick={() => onChange({ ...slicers, fraudTier: tier })}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded transition-colors text-left ${
                  slicers.fraudTier === tier
                    ? 'bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 font-medium'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="truncate">{tier}</span>
                {slicers.fraudTier === tier && <Check className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* State Geography Slicer */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Risk State
          </label>
          <select
            value={slicers.state}
            onChange={(e) => onChange({ ...slicers, state: e.target.value })}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1.5 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
          >
            {states.map(st => (
              <option key={st} value={st}>{st === 'All' ? 'All States (US)' : `State: ${st}`}</option>
            ))}
          </select>
        </div>
      </div>
    </aside>
  );
};
