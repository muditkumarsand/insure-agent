import React, { useState } from 'react';
import { X, Copy, Check, Calculator, Code2 } from 'lucide-react';
import { POWER_BI_DAX_MEASURES, DaxMeasure } from '../../engine/powerBiModel';

interface DaxCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DaxCodeModal: React.FC<DaxCodeModalProps> = ({ isOpen, onClose }) => {
  const [copiedName, setCopiedName] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (formula: string, name: string) => {
    navigator.clipboard.writeText(formula);
    setCopiedName(name);
    setTimeout(() => setCopiedName(null), 2000);
  };

  const handleCopyAll = () => {
    const allDax = POWER_BI_DAX_MEASURES.map(m => `// ${m.name} (${m.category})\n// Format: ${m.formatString}\n${m.formula}\n`).join('\n');
    navigator.clipboard.writeText(allDax);
    setCopiedName('ALL');
    setTimeout(() => setCopiedName(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Power BI DAX Measures Studio</h2>
              <p className="text-xs text-slate-400">10 production-grade actuarial formulas for DirectQuery / Import semantic models</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyAll}
              className="px-3 py-1.5 text-xs font-semibold rounded bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
            >
              {copiedName === 'ALL' ? 'All Measures Copied!' : 'Copy All DAX'}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Measures List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {POWER_BI_DAX_MEASURES.map(measure => (
            <div key={measure.name} className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-white">{measure.name}</span>
                  <span className="text-xs text-amber-400 ml-2 font-mono">[{measure.category}]</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">Format: {measure.formatString}</span>
                  <button
                    onClick={() => handleCopy(measure.formula, measure.name)}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="Copy formula"
                  >
                    {copiedName === measure.name ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {measure.description}
              </p>

              <div className="p-3 bg-slate-900 rounded font-mono text-xs text-emerald-300 overflow-x-auto border border-slate-850">
                <pre>{measure.formula}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
