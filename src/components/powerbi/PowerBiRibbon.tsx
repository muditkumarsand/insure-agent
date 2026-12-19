import React, { useState } from 'react';
import { 
  RefreshCw, 
  Download, 
  Database, 
  Code2, 
  Sparkles, 
  Filter, 
  Table2, 
  FileSpreadsheet,
  Layers,
  ChevronDown
} from 'lucide-react';

interface PowerBiRibbonProps {
  onRefreshData: () => void;
  onOpenDaxModal: () => void;
  onOpenPbidsModal: () => void;
  onOpenSmartNarrative: () => void;
  onToggleFilters: () => void;
  onToggleFieldsPane: () => void;
  isFiltersOpen: boolean;
  isFieldsOpen: boolean;
  lastRefreshedAt: string;
  onOpenDataSourceManager?: () => void;
  hasAgentQuery?: boolean;
  onOpenAgentReport?: () => void;
}

export const PowerBiRibbon: React.FC<PowerBiRibbonProps> = ({
  onRefreshData,
  onOpenDaxModal,
  onOpenPbidsModal,
  onOpenSmartNarrative,
  onToggleFilters,
  onToggleFieldsPane,
  isFiltersOpen,
  isFieldsOpen,
  lastRefreshedAt,
  onOpenDataSourceManager,
  hasAgentQuery,
  onOpenAgentReport
}) => {
  const [activeTab, setActiveTab] = useState<'Home' | 'Insert' | 'Modeling' | 'View'>('Home');

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-slate-200">
      {/* Ribbon Menu Tabs */}
      <div className="flex items-center gap-1 px-4 pt-1.5 border-b border-slate-800/80 text-xs">
        <button
          onClick={() => setActiveTab('Home')}
          className={`px-3 py-1 font-medium transition-colors rounded-t ${
            activeTab === 'Home' 
              ? 'bg-slate-800 text-amber-400 border-t-2 border-amber-400 font-semibold' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => setActiveTab('Insert')}
          className={`px-3 py-1 font-medium transition-colors rounded-t ${
            activeTab === 'Insert' 
              ? 'bg-slate-800 text-amber-400 border-t-2 border-amber-400 font-semibold' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Insert & Visuals
        </button>
        <button
          onClick={() => setActiveTab('Modeling')}
          className={`px-3 py-1 font-medium transition-colors rounded-t ${
            activeTab === 'Modeling' 
              ? 'bg-slate-800 text-amber-400 border-t-2 border-amber-400 font-semibold' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Modeling (DAX)
        </button>
        <button
          onClick={() => setActiveTab('View')}
          className={`px-3 py-1 font-medium transition-colors rounded-t ${
            activeTab === 'View' 
              ? 'bg-slate-800 text-amber-400 border-t-2 border-amber-400 font-semibold' 
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          View & Panes
        </button>

        <div className="ml-auto flex items-center gap-2 text-[11px] text-slate-400 py-1">
          <span>SQL DirectQuery</span>
          <span className="text-slate-600">·</span>
          <span>Refreshed: {lastRefreshedAt}</span>
        </div>
      </div>

      {/* Ribbon Action Bar */}
      <div className="flex items-center justify-between px-4 py-2 gap-3 text-xs overflow-x-auto">
        <div className="flex items-center gap-2">
          {/* Refresh Action */}
          <button
            onClick={onRefreshData}
            title="Refresh semantic model from SQL Server"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Refresh SQL</span>
          </button>

          {/* Smart Narrative */}
          <button
            onClick={onOpenSmartNarrative}
            title="Generate automated Natural Language insights"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 border border-amber-400/30 transition-colors whitespace-nowrap font-medium"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Smart Narrative</span>
          </button>

          {/* DAX Measures */}
          <button
            onClick={onOpenDaxModal}
            title="View & Copy Power BI DAX Formulas"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5 text-blue-400" />
            <span>DAX Studio</span>
          </button>

          {/* Export PBIDS */}
          <button
            onClick={onOpenPbidsModal}
            title="Export Power BI Data Source Connection (.pbids)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export .PBIDS</span>
          </button>

          {/* Data Sources & Upload Files */}
          {onOpenDataSourceManager && (
            <button
              onClick={onOpenDataSourceManager}
              title="Change SQL Server Endpoint or Upload Custom Data Files"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>Data Sources & Files</span>
            </button>
          )}

          {/* Active Agent Query Button */}
          {hasAgentQuery && onOpenAgentReport && (
            <button
              onClick={onOpenAgentReport}
              title="View & Modify Visual for Current Agent Query"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-amber-400 text-slate-950 font-semibold transition-colors whitespace-nowrap shadow-xs animate-pulse"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Agent Visual Active</span>
            </button>
          )}
        </div>

        {/* View Toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleFilters}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded border transition-colors whitespace-nowrap ${
              isFiltersOpen 
                ? 'bg-amber-400/20 text-amber-300 border-amber-400/50' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Slicers</span>
          </button>

          <button
            onClick={onToggleFieldsPane}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded border transition-colors whitespace-nowrap ${
              isFieldsOpen 
                ? 'bg-amber-400/20 text-amber-300 border-amber-400/50' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Fields & Model</span>
          </button>
        </div>
      </div>
    </div>
  );
};
