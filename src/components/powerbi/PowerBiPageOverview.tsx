import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  ShieldCheck, 
  Users, 
  FileText,
  Building2,
  ArrowUpRight
} from 'lucide-react';
import { SlicerState } from './PowerBiFilterSlicers';
import { MOCK_POLICIES, MOCK_CLAIMS, MOCK_CUSTOMERS, MOCK_PRODUCTS } from '../../data/mockInsuranceData';

interface PowerBiPageOverviewProps {
  slicers: SlicerState;
  onDrillDownProduct?: (productLine: string) => void;
}

export const PowerBiPageOverview: React.FC<PowerBiPageOverviewProps> = ({ slicers, onDrillDownProduct }) => {
  // Filter policies based on active slicers
  const filteredPolicies = MOCK_POLICIES.filter(pol => {
    const cust = MOCK_CUSTOMERS.find(c => c.customerID === pol.customerID);
    const claims = MOCK_CLAIMS.filter(c => c.policyID === pol.policyID);
    const maxFraud = claims.length > 0 ? Math.max(...claims.map(c => c.fraudScore)) : 0;

    if (slicers.productLine !== 'All' && pol.productLine !== slicers.productLine) return false;
    if (slicers.policyStatus !== 'All' && pol.policyStatus !== slicers.policyStatus) return false;
    if (slicers.state !== 'All' && cust?.state !== slicers.state) return false;

    if (slicers.fraudTier === 'Low (<0.40)' && maxFraud >= 0.40) return false;
    if (slicers.fraudTier === 'Medium (0.40-0.69)' && (maxFraud < 0.40 || maxFraud >= 0.70)) return false;
    if (slicers.fraudTier === 'High (>=0.70)' && maxFraud < 0.70) return false;

    return true;
  });

  const activePolicyIds = new Set(filteredPolicies.map(p => p.policyID));
  const filteredClaims = MOCK_CLAIMS.filter(c => activePolicyIds.has(c.policyID));

  const totalWrittenPremium = filteredPolicies.reduce((acc, p) => acc + p.annualWrittenPremium, 0);
  const totalEarnedPremium = filteredPolicies.reduce((acc, p) => acc + p.earnedPremium, 0);
  const totalIncurredClaims = filteredClaims.reduce((acc, c) => acc + c.incurredAmount, 0);
  const totalPaidClaims = filteredClaims.reduce((acc, c) => acc + c.paidAmount, 0);
  const totalCaseReserves = filteredClaims.reduce((acc, c) => acc + c.caseReserveAmount, 0);

  const lossRatioPct = totalEarnedPremium > 0 ? (totalIncurredClaims / totalEarnedPremium) * 100 : 0;
  const targetLossRatioBenchmark = 65.0;
  const isLossRatioHigh = lossRatioPct > targetLossRatioBenchmark;

  // Aggregate by Product Line
  const productLineMap: Record<string, { earned: number; incurred: number; policies: number; claims: number }> = {};
  filteredPolicies.forEach(pol => {
    if (!productLineMap[pol.productLine]) {
      productLineMap[pol.productLine] = { earned: 0, incurred: 0, policies: 0, claims: 0 };
    }
    productLineMap[pol.productLine].earned += pol.earnedPremium;
    productLineMap[pol.productLine].policies += 1;
  });
  filteredClaims.forEach(clm => {
    const prod = MOCK_PRODUCTS.find(p => p.productID === clm.productID);
    const line = prod ? prod.productLine : 'Other';
    if (productLineMap[line]) {
      productLineMap[line].incurred += clm.incurredAmount;
      productLineMap[line].claims += 1;
    }
  });

  const productBreakdown = Object.entries(productLineMap).map(([line, val]) => {
    const lr = val.earned > 0 ? (val.incurred / val.earned) * 100 : 0;
    return {
      line,
      earned: val.earned,
      incurred: val.incurred,
      policies: val.policies,
      claims: val.claims,
      lossRatio: lr
    };
  }).sort((a, b) => b.lossRatio - a.lossRatio);

  // Aggregate by State
  const stateMap: Record<string, { earned: number; incurred: number; count: number }> = {};
  filteredPolicies.forEach(pol => {
    const cust = MOCK_CUSTOMERS.find(c => c.customerID === pol.customerID);
    const st = cust ? cust.state : 'Unknown';
    if (!stateMap[st]) stateMap[st] = { earned: 0, incurred: 0, count: 0 };
    stateMap[st].earned += pol.earnedPremium;
    stateMap[st].count += 1;
  });
  filteredClaims.forEach(clm => {
    const cust = MOCK_CUSTOMERS.find(c => c.customerID === clm.customerID);
    const st = cust ? cust.state : 'Unknown';
    if (stateMap[st]) {
      stateMap[st].incurred += clm.incurredAmount;
    }
  });

  const stateBreakdown = Object.entries(stateMap).map(([st, val]) => ({
    state: st,
    earned: val.earned,
    incurred: val.incurred,
    policies: val.count,
    lossRatio: val.earned > 0 ? (val.incurred / val.earned) * 100 : 0
  })).sort((a, b) => b.incurred - a.incurred);

  return (
    <div className="space-y-4">
      {/* Power BI KPI Visual Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Gross Written Premium */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Written Premium</span>
            <FileText className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            ${totalWrittenPremium.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Contracted annual book
          </div>
        </div>

        {/* Card 2: Earned Premium */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Earned Premium</span>
            <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            ${totalEarnedPremium.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Recognized GAAP revenue
          </div>
        </div>

        {/* Card 3: Incurred Losses */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Incurred Losses</span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            ${totalIncurredClaims.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Paid + Case Reserves
          </div>
        </div>

        {/* Card 4: Loss Ratio % */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Loss Ratio %</span>
            {isLossRatioHigh ? (
              <TrendingUp className="w-3.5 h-3.5 text-rose-500" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
            )}
          </div>
          <div className={`text-lg font-bold font-mono tabular-nums ${
            isLossRatioHigh ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
          }`}>
            {lossRatioPct.toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Target: 65.0%</span>
            <span className={isLossRatioHigh ? 'text-rose-600 dark:text-rose-400 font-medium' : 'text-emerald-600 dark:text-emerald-400 font-medium'}>
              {isLossRatioHigh ? `+${(lossRatioPct - 65).toFixed(1)}%` : `${(lossRatioPct - 65).toFixed(1)}%`}
            </span>
          </div>
        </div>

        {/* Card 5: Active Policies */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Policies Count</span>
            <Users className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {filteredPolicies.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {filteredPolicies.filter(p => p.policyStatus === 'Active').length} active policies
          </div>
        </div>

        {/* Card 6: Claims Reported */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs mb-1">
            <span>Reported Claims</span>
            <ShieldCheck className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {filteredClaims.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {filteredClaims.filter(c => c.claimStatus === 'Open').length} open liabilities
          </div>
        </div>
      </div>

      {/* Main Visuals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Visual 1: Product Line Performance (Clustered Visual) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Earned Premium vs. Incurred Losses by Product Line
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Underwriting loss ratio benchmarking across commercial & personal lines
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500"></span>
                <span>Earned Premium</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>
                <span>Incurred Losses</span>
              </span>
            </div>
          </div>

          <div className="space-y-3.5">
            {productBreakdown.map(item => {
              const maxVal = Math.max(...productBreakdown.map(p => Math.max(p.earned, p.incurred)), 1);
              const earnedPct = Math.min(100, Math.round((item.earned / maxVal) * 100));
              const incurredPct = Math.min(100, Math.round((item.incurred / maxVal) * 100));
              const isOverTarget = item.lossRatio > 65;

              return (
                <div key={item.line} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      onClick={() => onDrillDownProduct && onDrillDownProduct(item.line)}
                      className="font-medium text-slate-800 dark:text-slate-200 hover:text-amber-500 transition-colors flex items-center gap-1"
                    >
                      <span>{item.line}</span>
                      <ArrowUpRight className="w-3 h-3 text-slate-400" />
                    </button>
                    <div className="flex items-center gap-3 font-mono tabular-nums">
                      <span className="text-slate-600 dark:text-slate-400">
                        ${item.earned.toLocaleString()}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        ${item.incurred.toLocaleString()}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        isOverTarget 
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300' 
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {item.lossRatio.toFixed(1)}% LR
                      </span>
                    </div>
                  </div>

                  {/* Dual Bar Representation */}
                  <div className="space-y-1">
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${earnedPct}%` }}
                      ></div>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${isOverTarget ? 'bg-rose-500' : 'bg-amber-500'}`}
                        style={{ width: `${incurredPct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Visual 2: Geographic Exposure Matrix */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Geographic Risk Concentration
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Loss metrics by policy risk territory
              </p>
            </div>
            <span className="text-[11px] text-slate-400">DirectQuery</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="pb-2 font-medium">State</th>
                  <th className="pb-2 font-medium text-right">Earned</th>
                  <th className="pb-2 font-medium text-right">Incurred</th>
                  <th className="pb-2 font-medium text-right">Loss Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
                {stateBreakdown.map(row => (
                  <tr key={row.state} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2 font-sans font-medium text-slate-800 dark:text-slate-200">
                      {row.state}
                    </td>
                    <td className="py-2 text-right text-slate-600 dark:text-slate-400">
                      ${row.earned.toLocaleString()}
                    </td>
                    <td className="py-2 text-right text-slate-600 dark:text-slate-400">
                      ${row.incurred.toLocaleString()}
                    </td>
                    <td className="py-2 text-right">
                      <span className={`font-semibold ${
                        row.lossRatio > 70 
                          ? 'text-rose-600 dark:text-rose-400' 
                          : row.lossRatio > 60 
                          ? 'text-amber-600 dark:text-amber-400' 
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {row.lossRatio.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
