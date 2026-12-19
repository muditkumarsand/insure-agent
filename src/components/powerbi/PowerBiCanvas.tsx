import React, { useState } from 'react';
import { PowerBiPageOverview } from './PowerBiPageOverview';
import { PowerBiPageDemographics } from './PowerBiPageDemographics';
import { PowerBiPageClaimsFraud } from './PowerBiPageClaimsFraud';
import { PowerBiPageReserves } from './PowerBiPageReserves';
import { PowerBiPageInsights } from './PowerBiPageInsights';
import { SlicerState } from './PowerBiFilterSlicers';
import { BarChart3, Users, ShieldAlert, BookOpen, Sparkles, Plus } from 'lucide-react';

import { PowerBiPageDynamicAgent } from './PowerBiPageDynamicAgent';
import { MultiAgentExecutionPlan } from '../../types/insurance';

export type ReportPage = 'overview' | 'demographics' | 'claims_fraud' | 'reserves' | 'insights' | 'agent_query';

interface PowerBiCanvasProps {
  slicers: SlicerState;
  activePage: ReportPage;
  onPageChange: (page: ReportPage) => void;
  onOpenAgentMesh: () => void;
  onDrillDownProduct?: (productLine: string) => void;
  agentPlan?: MultiAgentExecutionPlan | null;
}

export const PowerBiCanvas: React.FC<PowerBiCanvasProps> = ({
  slicers,
  activePage,
  onPageChange,
  onOpenAgentMesh,
  onDrillDownProduct,
  agentPlan
}) => {
  return (
    <div className="flex-1 flex flex-col h-full bg-slate-100 dark:bg-slate-950/70 overflow-hidden select-none">
      {/* Report Canvas Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        {activePage === 'overview' && (
          <PowerBiPageOverview slicers={slicers} onDrillDownProduct={onDrillDownProduct} />
        )}
        {activePage === 'demographics' && (
          <PowerBiPageDemographics slicers={slicers} />
        )}
        {activePage === 'claims_fraud' && (
          <PowerBiPageClaimsFraud slicers={slicers} />
        )}
        {activePage === 'reserves' && (
          <PowerBiPageReserves slicers={slicers} />
        )}
        {activePage === 'insights' && (
          <PowerBiPageInsights slicers={slicers} onOpenAgentMesh={onOpenAgentMesh} />
        )}
        {activePage === 'agent_query' && agentPlan && (
          <PowerBiPageDynamicAgent 
            plan={agentPlan} 
            onModifyInAgentMesh={onOpenAgentMesh} 
            onResetToOverview={() => onPageChange('overview')} 
          />
        )}
      </div>

      {/* Bottom Power BI Page Tab Strip */}
      <div className="h-9 bg-slate-200 dark:bg-slate-900 border-t border-slate-300 dark:border-slate-800 flex items-center px-4 gap-1 text-xs shrink-0 overflow-x-auto">
        {/* Dynamic Agent Query Tab if active plan exists */}
        {agentPlan && (
          <button
            onClick={() => onPageChange('agent_query')}
            className={`flex items-center gap-1.5 px-3 py-1 font-medium transition-colors border-t-2 rounded-t ${
              activePage === 'agent_query'
                ? 'bg-white dark:bg-slate-850 text-amber-500 dark:text-amber-400 border-amber-500 font-bold shadow-xs'
                : 'text-amber-600 dark:text-amber-400/80 hover:text-amber-500 border-transparent bg-amber-500/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span className="truncate max-w-[200px]">
              Query: {agentPlan.userPrompt.slice(0, 24)}...
            </span>
          </button>
        )}

        <button
          onClick={() => onPageChange('overview')}
          className={`flex items-center gap-1.5 px-3 py-1 font-medium transition-colors border-t-2 rounded-t ${
            activePage === 'overview'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-amber-400 border-amber-500 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Executive Overview & Loss Ratios</span>
        </button>

        <button
          onClick={() => onPageChange('demographics')}
          className={`flex items-center gap-1.5 px-3 py-1 font-medium transition-colors border-t-2 rounded-t ${
            activePage === 'demographics'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-amber-400 border-amber-500 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Customer Demographics & Churn</span>
        </button>

        <button
          onClick={() => onPageChange('claims_fraud')}
          className={`flex items-center gap-1.5 px-3 py-1 font-medium transition-colors border-t-2 rounded-t ${
            activePage === 'claims_fraud'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-amber-400 border-amber-500 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Claims, Severity & Fraud Exposure</span>
        </button>

        <button
          onClick={() => onPageChange('reserves')}
          className={`flex items-center gap-1.5 px-3 py-1 font-medium transition-colors border-t-2 rounded-t ${
            activePage === 'reserves'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-amber-400 border-amber-500 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Actuarial Reserves & IBNR</span>
        </button>

        <button
          onClick={() => onPageChange('insights')}
          className={`flex items-center gap-1.5 px-3 py-1 font-medium transition-colors border-t-2 rounded-t ${
            activePage === 'insights'
              ? 'bg-white dark:bg-slate-850 text-slate-900 dark:text-amber-400 border-amber-500 font-semibold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-transparent'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Smart Narrative Insights</span>
        </button>
      </div>
    </div>
  );
};
