import React from 'react';
import { Shield, TrendingUp, DollarSign, Percent, AlertCircle } from 'lucide-react';
import { SlicerState } from './PowerBiFilterSlicers';
import { MOCK_LOSS_RESERVES, MOCK_POLICIES } from '../../data/mockInsuranceData';

interface PowerBiPageReservesProps {
  slicers: SlicerState;
}

export const PowerBiPageReserves: React.FC<PowerBiPageReservesProps> = ({ slicers }) => {
  const filteredReserves = MOCK_LOSS_RESERVES.filter(r => {
    if (slicers.productLine !== 'All' && r.productLine !== slicers.productLine) return false;
    return true;
  });

  const totalCaseReserves = filteredReserves.reduce((acc, r) => acc + r.caseReserves, 0);
  const totalIbnr = filteredReserves.reduce((acc, r) => acc + r.ibnrReserve, 0);
  const totalLiabilityReserve = filteredReserves.reduce((acc, r) => acc + r.totalIndemnityReserve, 0);
  const totalReinsurance = filteredReserves.reduce((acc, r) => acc + r.reinsuranceRecoverable, 0);
  const netRetainedReserve = totalLiabilityReserve - totalReinsurance;

  const avgConfidence = filteredReserves.length > 0
    ? (filteredReserves.reduce((acc, r) => acc + r.actuarialConfidenceLevel, 0) / filteredReserves.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-4">
      {/* Reserve KPI Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Case Reserves (Open Claims)</span>
            <DollarSign className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            ${totalCaseReserves.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Adjuster earmarked liabilities
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>IBNR Actuarial Reserve</span>
            <Shield className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-purple-600 dark:text-purple-400">
            ${totalIbnr.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Incurred But Not Reported provision
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Reinsurance Recoverables</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            ${totalReinsurance.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Treaty quota-share mitigation
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Actuarial Confidence</span>
            <Percent className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {avgConfidence}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Standard reserving interval
          </div>
        </div>
      </div>

      {/* Actuarial Valuation Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Quarterly Actuarial Reserve Valuation & Reinsurance Position
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              dbo.Fact_LossReserves breakdown by product line and valuation quarter
            </p>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Quarter: 2024-Q3</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="pb-2 font-medium">Reserve Ref</th>
                <th className="pb-2 font-medium">Product Line</th>
                <th className="pb-2 font-medium text-right">Case Reserves</th>
                <th className="pb-2 font-medium text-right">IBNR Reserve</th>
                <th className="pb-2 font-medium text-right">Total Indemnity</th>
                <th className="pb-2 font-medium text-right">Reinsurance Treaty</th>
                <th className="pb-2 font-medium text-right">Net Carrier Retained</th>
                <th className="pb-2 font-medium text-center">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
              {filteredReserves.map(row => {
                const netRetained = row.totalIndemnityReserve - row.reinsuranceRecoverable;
                return (
                  <tr key={row.reserveID} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 font-sans font-medium text-slate-900 dark:text-white">
                      {row.reserveID}
                    </td>
                    <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">
                      {row.productLine}
                    </td>
                    <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                      ${row.caseReserves.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right text-purple-600 dark:text-purple-400 font-medium">
                      ${row.ibnrReserve.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                      ${row.totalIndemnityReserve.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right text-emerald-600 dark:text-emerald-400">
                      ${row.reinsuranceRecoverable.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right font-bold text-slate-900 dark:text-white">
                      ${netRetained.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-center font-sans">
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-medium text-[11px]">
                        {row.actuarialConfidenceLevel}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
