import React, { useState } from 'react';
import { BookOpen, Search, Table, Calculator, ShieldCheck } from 'lucide-react';
import { SQL_TABLE_SCHEMAS } from '../../data/mockInsuranceData';
import { POWER_BI_DAX_MEASURES } from '../../engine/powerBiModel';

export const GlossaryView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const terms = [
    {
      term: 'Loss Ratio (LR)',
      category: 'Actuarial Metrics',
      definition: 'The percentage of earned premiums paid out or reserved in claims. Loss Ratio = (Incurred Losses / Earned Premium) * 100. Benchmarks typically target 60% - 68%.',
      formula: 'DIVIDE([Total Incurred Claims], [Total Earned Premium], 0) * 100'
    },
    {
      term: 'Combined Ratio (CR)',
      category: 'Actuarial Metrics',
      definition: 'The comprehensive measure of underwriting profitability. Calculated as Loss Ratio + Expense Ratio (typically 28.5%). A combined ratio below 100% indicates an underwriting profit.',
      formula: '[Loss Ratio %] + 28.5'
    },
    {
      term: 'Incurred But Not Reported (IBNR)',
      category: 'Reserves & Solvency',
      definition: 'Actuarial reserve liability established for claims events that have occurred but have not yet been reported to the insurance carrier. Essential for long-tail casualty lines.',
      formula: 'SUM(dbo.Fact_LossReserves[IBNR_Reserve])'
    },
    {
      term: 'Case Reserves',
      category: 'Claims Administration',
      definition: 'The estimated dollar amount established by a claims adjuster on an individual open claim file to cover all anticipated future indemnity disbursements.',
      formula: 'SUM(dbo.Fact_Claims[CaseReserveAmount])'
    },
    {
      term: 'Gross Written Premium (GWP)',
      category: 'Policy Accounting',
      definition: 'The total contractual premium written by an insurer over a fixed policy term before deductions for reinsurance or ceding commissions.',
      formula: 'SUM(dbo.Fact_Policy[AnnualWrittenPremium])'
    },
    {
      term: 'Net Earned Premium (NEP)',
      category: 'Policy Accounting',
      definition: 'The pro-rata portion of written premiums that has been earned by the carrier based on the expiration of coverage days across the policy term.',
      formula: 'SUM(dbo.Fact_Policy[EarnedPremium])'
    },
    {
      term: 'Claim Frequency Rate',
      category: 'Actuarial Risk',
      definition: 'The rate at which claims occur relative to the total number of exposed policy units within a portfolio. High frequency indicates operational claims friction.',
      formula: 'DIVIDE(COUNT(dbo.Fact_Claims[ClaimID]), COUNT(dbo.Fact_Policy[PolicyID]), 0)'
    },
    {
      term: 'Claim Severity',
      category: 'Actuarial Risk',
      definition: 'The average financial loss incurred per reported claim incident. High severity with low frequency is characteristic of catastrophic peril lines.',
      formula: 'DIVIDE([Total Incurred Claims], COUNT(dbo.Fact_Claims[ClaimID]), 0)'
    },
    {
      term: 'Subrogation Potential',
      category: 'Claims Recovery',
      definition: 'The legal right of the insurance company to pursue a third party that caused the loss in order to recover the amount of the claim paid to the insured.',
      formula: "CALCULATE([Total Incurred Claims], dbo.Fact_Claims[SubrogationPotential] = TRUE)"
    },
    {
      term: 'Machine Learning Fraud Index',
      category: 'Special Investigation Unit',
      definition: 'Predictive score between 0.00 and 0.99 indicating anomalous billing, suspicious reporting lags, or multi-vehicle collision rings. Scores >= 0.70 trigger automated SIU audit.',
      formula: 'dbo.Fact_Claims[FraudScore] >= 0.70'
    }
  ];

  const filtered = terms.filter(t => 
    t.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 p-6 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
            <BookOpen className="w-4 h-4" />
            <span>DATA GOVERNANCE & ACTUARIAL GLOSSARY</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Insurance Relational Ontology & Semantic Definitions
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Standard business glossary defining formulas, data warehouse tables, and actuarial ratios utilized by the multi-agent mesh and Power BI semantic layer.
          </p>
        </div>

        <div className="relative w-64">
          <input
            type="text"
            placeholder="Search glossary terms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
        </div>
      </div>

      {/* Grid of Terms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(t => (
          <div key={t.term} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">{t.term}</h3>
              <span className="text-[11px] font-mono text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded">
                {t.category}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {t.definition}
            </p>

            <div className="pt-2 border-t border-slate-800/80">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                DAX / SQL Expression
              </span>
              <div className="p-2 rounded bg-slate-950 font-mono text-xs text-emerald-300 border border-slate-850 overflow-x-auto">
                <pre>{t.formula}</pre>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
