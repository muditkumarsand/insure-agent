import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Scale, 
  AlertCircle, 
  FileCheck, 
  Clock, 
  Search, 
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { SlicerState } from './PowerBiFilterSlicers';
import { MOCK_CLAIMS, MOCK_CUSTOMERS, MOCK_POLICIES, MOCK_PRODUCTS } from '../../data/mockInsuranceData';

interface PowerBiPageClaimsFraudProps {
  slicers: SlicerState;
}

export const PowerBiPageClaimsFraud: React.FC<PowerBiPageClaimsFraudProps> = ({ slicers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);

  // Filter claims
  const filteredClaims = MOCK_CLAIMS.filter(clm => {
    const cust = MOCK_CUSTOMERS.find(c => c.customerID === clm.customerID);
    const pol = MOCK_POLICIES.find(p => p.policyID === clm.policyID);

    if (slicers.productLine !== 'All' && pol?.productLine !== slicers.productLine) return false;
    if (slicers.policyStatus !== 'All' && pol?.policyStatus !== slicers.policyStatus) return false;
    if (slicers.state !== 'All' && cust?.state !== slicers.state) return false;

    if (slicers.fraudTier === 'Low (<0.40)' && clm.fraudScore >= 0.40) return false;
    if (slicers.fraudTier === 'Medium (0.40-0.69)' && (clm.fraudScore < 0.40 || clm.fraudScore >= 0.70)) return false;
    if (slicers.fraudTier === 'High (>=0.70)' && clm.fraudScore < 0.70) return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchNumber = clm.claimNumber.toLowerCase().includes(q);
      const matchType = clm.claimType.toLowerCase().includes(q);
      const matchName = cust?.fullName.toLowerCase().includes(q);
      if (!matchNumber && !matchType && !matchName) return false;
    }

    return true;
  });

  const highFraudClaims = filteredClaims.filter(c => c.fraudScore >= 0.70);
  const litigatedClaims = filteredClaims.filter(c => c.litigationFlag);
  const totalLitigatedLoss = litigatedClaims.reduce((acc, c) => acc + c.incurredAmount, 0);
  const totalFraudExposure = highFraudClaims.reduce((acc, c) => acc + c.incurredAmount, 0);
  const avgSettlementCycle = filteredClaims.length > 0 
    ? Math.round(filteredClaims.reduce((acc, c) => acc + c.settlementDays, 0) / filteredClaims.length)
    : 0;

  const activeClaimDetail = MOCK_CLAIMS.find(c => c.claimID === selectedClaimId) || filteredClaims[0] || null;
  const activeCustomer = activeClaimDetail ? MOCK_CUSTOMERS.find(c => c.customerID === activeClaimDetail.customerID) : null;
  const activePolicy = activeClaimDetail ? MOCK_POLICIES.find(p => p.policyID === activeClaimDetail.policyID) : null;

  return (
    <div className="space-y-4">
      {/* Risk & Fraud Header KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>High Fraud Risk Files</span>
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400">
            {highFraudClaims.length} Claims
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Score &ge; 0.70 ML trigger
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Fraud Exposure Volume</span>
            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            ${totalFraudExposure.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Suspicious indemnity exposure
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Active Litigated Files</span>
            <Scale className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {litigatedClaims.length} Files (${(totalLitigatedLoss / 1000).toFixed(0)}k)
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Attorney represented exposure
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Avg Settlement Lag</span>
            <Clock className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {avgSettlementCycle} Days
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            First notice to final resolution
          </div>
        </div>
      </div>

      {/* Main Layout: Claims Table + Drill-Through Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Claims Data Grid */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Claims Detail & Underwriting Exposure Matrix
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any row to drill into claimant FICO, policy limits, and reserve adequacy
              </p>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search claim, type, insured..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48 pl-7 pr-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1.5" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="pb-2 font-medium">Claim Ref</th>
                  <th className="pb-2 font-medium">Peril Type</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Incurred</th>
                  <th className="pb-2 font-medium text-right">Reserve</th>
                  <th className="pb-2 font-medium text-right">Fraud Index</th>
                  <th className="pb-2 font-medium text-center">Litigated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-mono tabular-nums">
                {filteredClaims.map(clm => {
                  const isSelected = activeClaimDetail?.claimID === clm.claimID;
                  const isHighFraud = clm.fraudScore >= 0.70;

                  return (
                    <tr
                      key={clm.claimID}
                      onClick={() => setSelectedClaimId(clm.claimID)}
                      className={`cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-amber-50 dark:bg-amber-950/40 border-l-2 border-amber-400 font-medium' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2.5 font-sans font-medium text-slate-900 dark:text-white">
                        {clm.claimNumber}
                      </td>
                      <td className="py-2.5 font-sans text-slate-700 dark:text-slate-300">
                        {clm.claimType}
                      </td>
                      <td className="py-2.5 font-sans">
                        <span className="text-[11px] text-slate-600 dark:text-slate-400">
                          {clm.claimStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-semibold text-slate-900 dark:text-white">
                        ${clm.incurredAmount.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right text-slate-600 dark:text-slate-400">
                        ${clm.caseReserveAmount.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                          isHighFraud
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                            : clm.fraudScore >= 0.40
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}>
                          {clm.fraudScore.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2.5 text-center font-sans">
                        {clm.litigationFlag ? (
                          <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                            YES
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">
                            No
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Drill-Through Inspector Panel */}
        {activeClaimDetail && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-mono text-amber-500 uppercase tracking-wider block">
                Claim Inspection Drill-Through
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {activeClaimDetail.claimNumber}
              </h3>
              <p className="text-xs text-slate-500">
                {activeClaimDetail.claimType} · Reported {activeClaimDetail.reportedDate}
              </p>
            </div>

            {/* Financial Ledger */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded border border-slate-200 dark:border-slate-700 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Incurred Total:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  ${activeClaimDetail.incurredAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Indemnity Paid:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  ${activeClaimDetail.paidAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Case Reserve Remaining:</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 font-semibold">
                  ${activeClaimDetail.caseReserveAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Insured Profile Card */}
            {activeCustomer && (
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Policyholder Demographics
                </span>
                <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Insured:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{activeCustomer.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Age / Gender:</span>
                    <span className="text-slate-700 dark:text-slate-300">{activeCustomer.age} yrs · {activeCustomer.gender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">FICO Rating:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">{activeCustomer.creditScore} ({activeCustomer.creditTier})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">State / ZIP:</span>
                    <span className="text-slate-700 dark:text-slate-300">{activeCustomer.state} - {activeCustomer.postalCode}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Actuarial Action Alert */}
            {activeClaimDetail.fraudScore >= 0.70 && (
              <div className="p-2.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-300">
                <div className="font-semibold flex items-center gap-1.5 mb-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  <span>Special Investigation Unit Triggered</span>
                </div>
                Fraud probability ({activeClaimDetail.fraudScore}) exceeds the threshold. Adjuster {activeClaimDetail.adjusterCode} has flagged subrogation & legal verification.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
