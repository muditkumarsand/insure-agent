import React, { useState } from 'react';
import { X, Download, Copy, Check, FileDown, Database } from 'lucide-react';
import { generatePbidsExport, generatePowerQueryMCode } from '../../engine/powerBiModel';

interface PbidsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sqlEndpoint?: string;
  database?: string;
}

export const PbidsModal: React.FC<PbidsModalProps> = ({
  isOpen,
  onClose,
  sqlEndpoint = 'tcp:insurance-sql.prod.database.windows.net,1433',
  database = 'InsuranceEnterpriseDW'
}) => {
  const [copied, setCopied] = useState<string | null>(null);

  if (!isOpen) return null;

  const pbidsContent = generatePbidsExport(sqlEndpoint, database);
  const mQueryContent = generatePowerQueryMCode(sqlEndpoint, database);

  const handleDownloadPbids = () => {
    const blob = new Blob([pbidsContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Insurance_PowerBI_Connection.pbids`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full flex flex-col shadow-2xl text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Power BI Desktop Integration (.PBIDS)</h2>
              <p className="text-xs text-slate-400">Launch Power BI Desktop connected to SQL Server DirectQuery endpoint</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200">Option 1: Download .PBIDS File</span>
              <button
                onClick={handleDownloadPbids}
                className="flex items-center gap-1.5 px-3 py-1.5 font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .PBIDS</span>
              </button>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Double-clicking this file automatically boots Microsoft Power BI Desktop and opens the SQL Server connection prompt with server endpoint and database pre-configured.
            </p>
            <div className="p-2.5 bg-slate-900 rounded font-mono text-[11px] text-slate-300 overflow-x-auto">
              <pre>{pbidsContent}</pre>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200">Option 2: Power Query Advanced Editor M-Script</span>
              <button
                onClick={() => handleCopy(mQueryContent, 'm')}
                className="flex items-center gap-1 px-2.5 py-1 text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
              >
                {copied === 'm' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === 'm' ? 'Copied' : 'Copy M Code'}</span>
              </button>
            </div>
            <p className="text-slate-400 leading-relaxed">
              In Power BI Desktop, go to <strong>Transform Data &rarr; Advanced Editor</strong> and paste this snippet to ingest the joined tables with query folding enabled.
            </p>
            <div className="p-2.5 bg-slate-900 rounded font-mono text-[11px] text-amber-300 overflow-x-auto max-h-36">
              <pre>{mQueryContent}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
