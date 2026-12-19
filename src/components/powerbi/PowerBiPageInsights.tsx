import React from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  ShieldCheck, 
  Lightbulb, 
  ArrowRight,
  Bot
} from 'lucide-react';
import { SlicerState } from './PowerBiFilterSlicers';
import { MOCK_POLICIES, MOCK_CLAIMS, MOCK_CUSTOMERS } from '../../data/mockInsuranceData';

interface PowerBiPageInsightsProps {
  slicers: SlicerState;
  onOpenAgentMesh: () => void;
}

export const PowerBiPageInsights: React.FC<PowerBiPageInsightsProps> = ({ slicers, onOpenAgentMesh }) => {
  // Compute contextual dynamic values based on slicer selection
  const filteredPolicies = MOCK_POLICIES.filter(pol => {
    const cust = MOCK_CUSTOMERS.find(c => c.customerID === pol.customerID);
    if (slicers.productLine !== 'All' && pol.productLine !== slicers.productLine) return false;
    if (slicers.policyStatus !== 'All' && pol.policyStatus !== slicers.policyStatus) return false;
    if (slicers.state !== 'All' && cust?.state !== slicers.state) return false;
    return true;
  });

  const activePolicyIds = new Set(filteredPolicies.map(p => p.policyID));
  const filteredClaims = MOCK_CLAIMS.filter(c => activePolicyIds.has(c.policyID));

  const totalEarned = filteredPolicies.reduce((acc, p) => acc + p.earnedPremium, 0);
  const totalIncurred = filteredClaims.reduce((acc, c) => acc + c.incurredAmount, 0);
  const lossRatio = totalEarned > 0 ? (totalIncurred / totalEarned) * 100 : 0;
  const highFraudClaims = filteredClaims.filter(c => c.fraudScore >= 0.70);

  return (
    <div className="space-y-4">
      {/* Smart Narrative Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-amber-500/30 rounded-lg p-5 text-white shadow-sm relative overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Sparkles className="w-4 h-4" />
              <span>POWER BI SMART NARRATIVE · AUTOMATED ACTUARIAL SYNTHESIS</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Portfolio Loss Ratio Evaluated at {lossRatio.toFixed(1)}% across {filteredPolicies.length} Policies
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Consolidated analysis across active dimensions ({slicers.productLine === 'All' ? 'All Product Lines' : slicers.productLine}, {slicers.state === 'All' ? 'Nationwide' : `State: ${slicers.state}`}) reflects recognized earned premium of <strong className="text-white">${totalEarned.toLocaleString()}</strong> versus <strong className="text-white">${totalIncurred.toLocaleString()}</strong> in incurred indemnity claims and case reserves.
            </p>
          </div>

          <button
            onClick={onOpenAgentMesh}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <Bot className="w-4 h-4" />
            <span>Open Agent Mesh</span>
          </button>
        </div>
      </div>

      {/* Structured Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Key Drivers */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <span>Key Performance Drivers</span>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
              <span><strong>Personal Auto Bodily Injury:</strong> Average claim severity of $64,000 on litigated files is inflating portfolio loss variance.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
              <span><strong>Cyber Liability Resilience:</strong> Maintaining low 32.5% loss ratio despite ransomware breach incidents, buffered by high enterprise deductibles.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
              <span><strong>Affluent Demographics:</strong> Insureds in the $150k+ income bracket demonstrate 93% policy renewal retention over 7+ year lifecycles.</span>
            </li>
          </ul>
        </div>

        {/* Risk & Anomaly Alerts */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <span>Actuarial Anomaly Alerts</span>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span><strong>Fraud Score Surge:</strong> {highFraudClaims.length} claims exceed the 0.70 machine learning fraud threshold, comprising ${(highFraudClaims.reduce((a, c) => a + c.incurredAmount, 0) / 1000).toFixed(0)}k in exposure.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span><strong>Litigation Lag:</strong> Attorney-represented claims experience average settlement cycles of 120-140 days compared to 22 days for standard settlements.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span><strong>Florida Convective Storm Cluster:</strong> Catastrophic windstorm and fire claims in FL have driven regional loss ratio above 85%.</span>
            </li>
          </ul>
        </div>

        {/* Rapid Decision Recommendations */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-800">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Actionable Underwriting Decisions</span>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
              <span><strong>Rate Hardening:</strong> File an immediate +5.5% tariff revision on standard personal auto policies in metropolitan California and Florida territories.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
              <span><strong>SIU Protocol Enforcement:</strong> Automate hard stops and field adjuster inspection for any claim reported after a &gt;10 day incident gap.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
              <span><strong>Bundling Discount:</strong> Introduce Home + Auto umbrella discounts for 30-45 age bracket to suppress digital price-shopping churn.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
