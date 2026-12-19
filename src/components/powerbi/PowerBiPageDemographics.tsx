import React from 'react';
import { Users, DollarSign, Award, Clock, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { SlicerState } from './PowerBiFilterSlicers';
import { MOCK_CUSTOMERS, MOCK_POLICIES, MOCK_CLAIMS } from '../../data/mockInsuranceData';

interface PowerBiPageDemographicsProps {
  slicers: SlicerState;
}

export const PowerBiPageDemographics: React.FC<PowerBiPageDemographicsProps> = ({ slicers }) => {
  const filteredCustomers = MOCK_CUSTOMERS.filter(cust => {
    if (slicers.state !== 'All' && cust.state !== slicers.state) return false;
    return true;
  });

  // Calculate demographics aggregated metrics
  const avgAge = filteredCustomers.length > 0 
    ? (filteredCustomers.reduce((acc, c) => acc + c.age, 0) / filteredCustomers.length).toFixed(1)
    : '0';

  const avgTenure = filteredCustomers.length > 0
    ? (filteredCustomers.reduce((acc, c) => acc + c.tenureYears, 0) / filteredCustomers.length).toFixed(1)
    : '0';

  const avgCreditScore = filteredCustomers.length > 0
    ? Math.round(filteredCustomers.reduce((acc, c) => acc + c.creditScore, 0) / filteredCustomers.length)
    : 0;

  const avgChurnRisk = filteredCustomers.length > 0
    ? ((filteredCustomers.reduce((acc, c) => acc + c.churnRiskScore, 0) / filteredCustomers.length) * 100).toFixed(1)
    : '0';

  // Group by Income Bracket
  const incomeGroups: Record<string, {
    count: number;
    avgAge: number;
    avgTenure: number;
    avgChurn: number;
    totalPremium: number;
  }> = {};

  filteredCustomers.forEach(cust => {
    const key = cust.incomeBracket;
    if (!incomeGroups[key]) {
      incomeGroups[key] = { count: 0, avgAge: 0, avgTenure: 0, avgChurn: 0, totalPremium: 0 };
    }
    incomeGroups[key].count += 1;
    incomeGroups[key].avgAge += cust.age;
    incomeGroups[key].avgTenure += cust.tenureYears;
    incomeGroups[key].avgChurn += cust.churnRiskScore;

    const policies = MOCK_POLICIES.filter(p => p.customerID === cust.customerID);
    incomeGroups[key].totalPremium += policies.reduce((acc, p) => acc + p.annualWrittenPremium, 0);
  });

  const incomeSummary = Object.entries(incomeGroups).map(([bracket, g]) => ({
    bracket,
    count: g.count,
    avgAge: (g.avgAge / g.count).toFixed(1),
    avgTenure: (g.avgTenure / g.count).toFixed(1),
    avgChurnPct: ((g.avgChurn / g.count) * 100).toFixed(1),
    totalPremium: g.totalPremium
  })).sort((a, b) => b.totalPremium - a.totalPremium);

  // Group by Credit Tier
  const creditTierMap: Record<string, { count: number; claimsCount: number; incurredLosses: number }> = {};
  filteredCustomers.forEach(cust => {
    const tier = cust.creditTier;
    if (!creditTierMap[tier]) {
      creditTierMap[tier] = { count: 0, claimsCount: 0, incurredLosses: 0 };
    }
    creditTierMap[tier].count += 1;

    const claims = MOCK_CLAIMS.filter(c => c.customerID === cust.customerID);
    creditTierMap[tier].claimsCount += claims.length;
    creditTierMap[tier].incurredLosses += claims.reduce((acc, c) => acc + c.incurredAmount, 0);
  });

  const creditSummary = Object.entries(creditTierMap).map(([tier, val]) => ({
    tier,
    customerCount: val.count,
    claimsCount: val.claimsCount,
    incurredLosses: val.incurredLosses,
    severityPerClaim: val.claimsCount > 0 ? val.incurredLosses / val.claimsCount : 0
  }));

  return (
    <div className="space-y-4">
      {/* Demographics KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Customer Base</span>
            <Users className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {filteredCustomers.length} Insureds
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Avg Age: {avgAge} years
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Average FICO Score</span>
            <Award className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {avgCreditScore}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Tier: Very Good (715+)
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Average Policy Tenure</span>
            <Clock className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums">
            {avgTenure} Years
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Carrier relationship lifecycle
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Portfolio Churn Risk</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {avgChurnRisk}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Predicted annual non-renewal rate
          </div>
        </div>
      </div>

      {/* Main Breakdown Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Table 1: Income Bracket vs Premium & Churn */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Income Stratification vs. Written Premium
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Economic segmentation, policy tenure, and retention elasticity
              </p>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">DAX [Demographics]</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="pb-2 font-medium">Income Bracket</th>
                  <th className="pb-2 font-medium text-right">Insureds</th>
                  <th className="pb-2 font-medium text-right">Avg Tenure</th>
                  <th className="pb-2 font-medium text-right">Churn Risk</th>
                  <th className="pb-2 font-medium text-right">Written Premium</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
                {incomeSummary.map(row => (
                  <tr key={row.bracket} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 font-sans font-medium text-slate-800 dark:text-slate-200">
                      {row.bracket}
                    </td>
                    <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                      {row.count}
                    </td>
                    <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                      {row.avgTenure} yrs
                    </td>
                    <td className="py-2.5 text-right">
                      <span className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        Number(row.avgChurnPct) > 40
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                          : Number(row.avgChurnPct) > 20
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      }`}>
                        {row.avgChurnPct}%
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                      ${row.totalPremium.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Credit Score Tier vs Loss Severity */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Credit Score Tier vs. Claims Severity
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Underwriting risk tiering and loss severity cross-tabulation
              </p>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">Actuarial Rating</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="pb-2 font-medium">Credit Tier</th>
                  <th className="pb-2 font-medium text-right">Customers</th>
                  <th className="pb-2 font-medium text-right">Claims</th>
                  <th className="pb-2 font-medium text-right">Incurred Losses</th>
                  <th className="pb-2 font-medium text-right">Avg Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
                {creditSummary.map(row => (
                  <tr key={row.tier} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 font-sans font-medium text-slate-800 dark:text-slate-200">
                      {row.tier}
                    </td>
                    <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                      {row.customerCount}
                    </td>
                    <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                      {row.claimsCount}
                    </td>
                    <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                      ${row.incurredLosses.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                      ${Math.round(row.severityPerClaim).toLocaleString()}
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
