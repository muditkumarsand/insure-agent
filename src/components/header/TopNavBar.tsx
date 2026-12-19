import React from 'react';
import { Database, BarChart3, Bot, FileCode, Cloud } from 'lucide-react';

export type AppView = 'powerbi' | 'agents' | 'sql' | 'glossary' | 'architecture';

interface TopNavBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onOpenNewQuery: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activeView,
  onSelectView,
  onOpenNewQuery
}) => {
  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 bg-slate-900 border-b border-slate-800 text-white select-none">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-bold text-slate-950 shadow-sm">
          <BarChart3 className="w-5 h-5" />
        </div>
        <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">
          InsurAgentic BI
        </span>
      </div>

      {/* Zone 2: 5 clean single-line text navigation links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
        <button
          onClick={() => onSelectView('powerbi')}
          className={`flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 hover:text-white ${
            activeView === 'powerbi' ? 'text-amber-400 font-semibold border-b-2 border-amber-400 pb-0.5' : 'text-slate-300'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Power BI Report</span>
        </button>

        <button
          onClick={() => onSelectView('agents')}
          className={`flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 hover:text-white ${
            activeView === 'agents' ? 'text-amber-400 font-semibold border-b-2 border-amber-400 pb-0.5' : 'text-slate-300'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>Multi-Agent Mesh</span>
        </button>

        <button
          onClick={() => onSelectView('sql')}
          className={`flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 hover:text-white ${
            activeView === 'sql' ? 'text-amber-400 font-semibold border-b-2 border-amber-400 pb-0.5' : 'text-slate-300'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>SQL Server Studio</span>
        </button>

        <button
          onClick={() => onSelectView('glossary')}
          className={`flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 hover:text-white ${
            activeView === 'glossary' ? 'text-amber-400 font-semibold border-b-2 border-amber-400 pb-0.5' : 'text-slate-300'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>Semantic DAX</span>
        </button>

        <button
          onClick={() => onSelectView('architecture')}
          className={`flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 hover:text-white ${
            activeView === 'architecture' ? 'text-amber-400 font-semibold border-b-2 border-amber-400 pb-0.5' : 'text-slate-300'
          }`}
        >
          <Cloud className="w-4 h-4" />
          <span>AWS Architecture</span>
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onOpenNewQuery}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 shadow-sm"
        >
          <Bot className="w-3.5 h-3.5" />
          <span>Ask Agent Mesh</span>
        </button>
      </div>
    </header>
  );
};
