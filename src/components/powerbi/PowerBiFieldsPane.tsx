import React, { useState } from 'react';
import { 
  ChevronRight, 
  ChevronDown, 
  Table, 
  Calculator, 
  Hash, 
  Calendar, 
  Type, 
  Copy, 
  Check, 
  Layers, 
  Sparkles,
  Info
} from 'lucide-react';
import { SQL_TABLE_SCHEMAS } from '../../data/mockInsuranceData';
import { POWER_BI_DAX_MEASURES, DaxMeasure } from '../../engine/powerBiModel';

interface PowerBiFieldsPaneProps {
  onSelectMeasure?: (measure: DaxMeasure) => void;
}

export const PowerBiFieldsPane: React.FC<PowerBiFieldsPaneProps> = ({ onSelectMeasure }) => {
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({
    '_Measures': true,
    'dbo.Fact_Claims': true,
    'dbo.Fact_Policy': false,
    'dbo.Dim_Customer': false,
    'dbo.Dim_Product': false,
    'dbo.Fact_LossReserves': false
  });

  const [selectedItem, setSelectedItem] = useState<{
    name: string;
    type: string;
    formula?: string;
    description: string;
  } | null>({
    name: 'Loss Ratio %',
    type: 'DAX Measure',
    formula: `[Loss Ratio %] = \nDIVIDE([Total Incurred Claims], [Total Earned Premium], 0) * 100`,
    description: 'Core actuarial ratio measuring claims incurred against earned premium (Target: 60%-68%).'
  });

  const [copied, setCopied] = useState(false);

  const toggleTable = (tableName: string) => {
    setExpandedTables(prev => ({
      ...prev,
      [tableName]: !prev[tableName]
    }));
  };

  const handleCopyFormula = (formula: string) => {
    navigator.clipboard.writeText(formula);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <aside className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full text-slate-800 dark:text-slate-200 text-xs shrink-0 select-none">
      {/* Pane Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 font-semibold text-slate-700 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-500" />
          <span>Data & Semantic Fields</span>
        </div>
        <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-400">
          5 Tables · 10 DAX
        </span>
      </div>

      {/* Field List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {/* Calculated Measures Table */}
        <div className="rounded border border-amber-500/20 bg-amber-500/5 overflow-hidden">
          <button
            onClick={() => toggleTable('_Measures')}
            className="w-full flex items-center gap-2 px-2.5 py-2 font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 text-left transition-colors"
          >
            {expandedTables['_Measures'] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            <Calculator className="w-4 h-4" />
            <span className="truncate">_Actuarial_DAX_Measures</span>
          </button>

          {expandedTables['_Measures'] && (
            <div className="pl-6 pr-2 py-1 space-y-0.5">
              {POWER_BI_DAX_MEASURES.map(measure => (
                <div
                  key={measure.name}
                  onClick={() => {
                    setSelectedItem({
                      name: measure.name,
                      type: `DAX Measure (${measure.category})`,
                      formula: measure.formula,
                      description: measure.description
                    });
                    if (onSelectMeasure) onSelectMeasure(measure);
                  }}
                  className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer transition-colors ${
                    selectedItem?.name === measure.name 
                      ? 'bg-amber-100 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 font-medium' 
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Calculator className="w-3 h-3 text-amber-500 shrink-0" />
                    <span className="truncate">{measure.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    {measure.formatString}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SQL Server Tables */}
        {SQL_TABLE_SCHEMAS.map(table => (
          <div key={table.tableName} className="rounded border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              onClick={() => toggleTable(table.tableName)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors text-slate-800 dark:text-slate-200"
            >
              <div className="flex items-center gap-2 truncate">
                {expandedTables[table.tableName] ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <Table className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span className="truncate">{table.tableName}</span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {table.columns.length} cols
              </span>
            </button>

            {expandedTables[table.tableName] && (
              <div className="pl-6 pr-2 py-1 space-y-0.5">
                {table.columns.map(col => {
                  const isNumeric = col.type.includes('INT') || col.type.includes('DECIMAL') || col.type.includes('FLOAT');
                  const isDate = col.type.includes('DATE');
                  
                  return (
                    <div
                      key={col.name}
                      onClick={() => setSelectedItem({
                        name: `${table.tableName}[${col.name}]`,
                        type: `${col.type} ${col.nullable ? 'NULL' : 'NOT NULL'}`,
                        description: col.description
                      })}
                      className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer transition-colors ${
                        selectedItem?.name === `${table.tableName}[${col.name}]`
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-200 font-medium'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {isNumeric ? (
                          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">Σ</span>
                        ) : isDate ? (
                          <Calendar className="w-3 h-3 text-amber-500 shrink-0" />
                        ) : (
                          <Type className="w-3 h-3 text-slate-400 shrink-0" />
                        )}
                        <span className="truncate">{col.name}</span>
                        {col.isPrimaryKey && <span className="text-[9px] bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-1 rounded">PK</span>}
                        {col.isForeignKey && <span className="text-[9px] bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 px-1 rounded">FK</span>}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                        {col.type.split('(')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Selected Field / DAX Measure Inspector Footer */}
      {selectedItem && (
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-semibold text-slate-900 dark:text-white truncate">
              {selectedItem.name}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              {selectedItem.type}
            </span>
          </div>

          <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
            {selectedItem.description}
          </p>

          {selectedItem.formula && (
            <div className="relative">
              <div className="p-2 bg-slate-950 text-amber-300 font-mono text-[10px] rounded border border-slate-800 overflow-x-auto max-h-24">
                <pre>{selectedItem.formula}</pre>
              </div>
              <button
                onClick={() => handleCopyFormula(selectedItem.formula!)}
                className="absolute top-1.5 right-1.5 p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded transition-colors"
                title="Copy DAX to clipboard"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
