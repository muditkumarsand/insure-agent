import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Table as TableIcon, 
  LayoutGrid, 
  Sparkles, 
  TrendingUp, 
  AlertTriangle, 
  Download, 
  Copy, 
  Check, 
  Sliders, 
  ArrowRight,
  RotateCcw,
  Bot,
  Filter
} from 'lucide-react';
import { MultiAgentExecutionPlan, PowerBiVisualType } from '../../types/insurance';

interface PowerBiPageDynamicAgentProps {
  plan: MultiAgentExecutionPlan;
  onModifyInAgentMesh: () => void;
  onResetToOverview: () => void;
}

export const PowerBiPageDynamicAgent: React.FC<PowerBiPageDynamicAgentProps> = ({
  plan,
  onModifyInAgentMesh,
  onResetToOverview
}) => {
  const data = plan.finalResult.queryData;
  const initialCols = data.length > 0 ? Object.keys(data[0]) : [];

  // Categorize columns into numeric vs categorical
  const numericColumns = useMemo(() => {
    if (!data.length) return [];
    return initialCols.filter(col => typeof data[0][col] === 'number');
  }, [data, initialCols]);

  const categoryColumns = useMemo(() => {
    if (!data.length) return [];
    return initialCols.filter(col => typeof data[0][col] !== 'number');
  }, [data, initialCols]);

  // Visual Customization States
  const [visualType, setVisualType] = useState<PowerBiVisualType>('Clustered Column Chart');
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    return categoryColumns[0] || initialCols[0] || 'Category';
  });
  const [selectedMetric, setSelectedMetric] = useState<string>(() => {
    // Default to loss ratio, incurred, or first numeric column
    const lr = numericColumns.find(c => c.toLowerCase().includes('lossratio') || c.toLowerCase().includes('ratio'));
    if (lr) return lr;
    const incurred = numericColumns.find(c => c.toLowerCase().includes('incurred') || c.toLowerCase().includes('claim'));
    if (incurred) return incurred;
    return numericColumns[0] || initialCols[1] || 'Value';
  });
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [showBenchmark, setShowBenchmark] = useState<boolean>(true);
  const [benchmarkValue, setBenchmarkValue] = useState<number>(65.0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Process & Sort Data for Visuals
  const processedData = useMemo(() => {
    if (!data.length) return [];
    const copy = [...data];
    copy.sort((a, b) => {
      const valA = Number(a[selectedMetric]) || 0;
      const valB = Number(b[selectedMetric]) || 0;
      return sortOrder === 'desc' ? valB - valA : valA - valB;
    });
    return copy;
  }, [data, selectedMetric, sortOrder]);

  const maxVal = useMemo(() => {
    if (!processedData.length) return 100;
    return Math.max(...processedData.map(d => Number(d[selectedMetric]) || 0), benchmarkValue, 1);
  }, [processedData, selectedMetric, benchmarkValue]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleDownloadCsv = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(r => Object.values(r).map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agent_query_results_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isRatioMetric = selectedMetric.toLowerCase().includes('ratio') || selectedMetric.toLowerCase().includes('pct');

  return (
    <div className="space-y-4">
      {/* Agent Query Sync Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/40 rounded-lg p-4 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Sparkles className="w-4 h-4" />
              <span>POWER BI ADAPTIVE CANVAS · SYNCHRONIZED WITH AGENT MESH</span>
            </div>
            <h2 className="text-base font-bold text-white tracking-tight">
              &ldquo;{plan.userPrompt}&rdquo;
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-slate-300">
              <span>Rows Returned: <strong className="text-white">{data.length}</strong></span>
              <span>·</span>
              <span>Execution: <strong className="text-white">{plan.finalResult.sqlExecutionStats.executionTimeMs}ms</strong></span>
              <span>·</span>
              <span>T-SQL: <code className="text-emerald-400 font-mono text-[10px]">{plan.finalResult.sqlExecutionStats.indexesUsed || 'Clustered Index'}</code></span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onModifyInAgentMesh}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors shadow-xs"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Modify in Agent Mesh</span>
            </button>
            <button
              onClick={onResetToOverview}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Standard Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Modifiers & Studio Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 shadow-xs text-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Visual Type Picker */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            <button
              onClick={() => setVisualType('Clustered Column Chart')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors ${
                visualType === 'Clustered Column Chart'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Column Chart"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Columns</span>
            </button>

            <button
              onClick={() => setVisualType('Horizontal Bar Chart')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors ${
                visualType === 'Horizontal Bar Chart'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Bar Chart"
            >
              <BarChart3 className="w-3.5 h-3.5 rotate-90" />
              <span>Bars</span>
            </button>

            <button
              onClick={() => setVisualType('Line Trend Chart')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors ${
                visualType === 'Line Trend Chart'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Line Chart"
            >
              <LineChart className="w-3.5 h-3.5" />
              <span>Line</span>
            </button>

            <button
              onClick={() => setVisualType('Donut Breakdown')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors ${
                visualType === 'Donut Breakdown'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Donut Chart"
            >
              <PieChart className="w-3.5 h-3.5" />
              <span>Donut</span>
            </button>

            <button
              onClick={() => setVisualType('Matrix Table')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors ${
                visualType === 'Matrix Table'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="Matrix Table"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Matrix</span>
            </button>

            <button
              onClick={() => setVisualType('Multi-Card KPIs')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded font-medium transition-colors ${
                visualType === 'Multi-Card KPIs'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-amber-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
              title="KPI Cards"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>KPI Cards</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCsv}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => handleCopy(plan.finalResult.generatedSql, 'sql')}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 transition-colors"
            >
              {copiedCode === 'sql' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Copy T-SQL</span>
            </button>
          </div>
        </div>

        {/* Dynamic Field Bindings Row */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Axis / Category Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Category / Dimension (X-Axis)
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400 font-sans"
            >
              {categoryColumns.concat(numericColumns).map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          {/* Value / Metric Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Metric / Measure (Y-Axis)
            </label>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded px-2.5 py-1 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400 font-sans"
            >
              {numericColumns.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          {/* Target Benchmark Line Toggle */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Actuarial Benchmark Target
            </label>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="benchmark-toggle"
                checked={showBenchmark}
                onChange={(e) => setShowBenchmark(e.target.checked)}
                className="rounded text-amber-500 focus:ring-amber-400"
              />
              <label htmlFor="benchmark-toggle" className="text-slate-600 dark:text-slate-300 select-none">
                Target: {benchmarkValue}{isRatioMetric ? '%' : ''}
              </label>
              {showBenchmark && (
                <input
                  type="range"
                  min="20"
                  max={isRatioMetric ? "120" : "100000"}
                  step={isRatioMetric ? "1" : "5000"}
                  value={benchmarkValue}
                  onChange={(e) => setBenchmarkValue(Number(e.target.value))}
                  className="w-20 accent-amber-500"
                />
              )}
            </div>
          </div>

          {/* Sort Order */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Sort Sequence
            </label>
            <button
              onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
              className="w-full text-left px-2.5 py-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            >
              {sortOrder === 'desc' ? 'Highest to Lowest ↓' : 'Lowest to Highest ↑'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Dynamic Visual Canvas Area */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {selectedMetric} by {selectedCategory}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Power BI dynamic visual binding with live SQL Server DirectQuery feed
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400"></span>
              <span>Nominal / Acceptable</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500"></span>
              <span>Above Target Benchmark</span>
            </span>
          </div>
        </div>

        {/* RENDER SELECTED VISUAL TYPE */}

        {/* 1. Clustered Column Chart */}
        {visualType === 'Clustered Column Chart' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-end gap-3 h-64 w-full border-b border-l border-slate-200 dark:border-slate-800 px-2 pb-1 relative">
              {/* Benchmark Reference Line */}
              {showBenchmark && (
                <div
                  className="absolute left-0 right-0 border-b-2 border-dashed border-rose-500/70 z-10 flex items-center justify-end pr-2 pointer-events-none"
                  style={{ bottom: `${Math.min(100, Math.max(5, (benchmarkValue / maxVal) * 100))}%` }}
                >
                  <span className="text-[10px] font-mono font-bold bg-rose-500 text-white px-1 rounded shadow-xs">
                    Benchmark: {benchmarkValue}{isRatioMetric ? '%' : ''}
                  </span>
                </div>
              )}

              {processedData.map((item, idx) => {
                const rawVal = Number(item[selectedMetric]) || 0;
                const heightPct = Math.min(100, Math.max(8, (rawVal / maxVal) * 100));
                const isExceeded = showBenchmark && rawVal > benchmarkValue;
                const label = String(item[selectedCategory] ?? `Item ${idx + 1}`);

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                    <div className="text-[10px] font-mono font-semibold text-slate-700 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity mb-1 whitespace-nowrap">
                      {isRatioMetric ? `${rawVal.toFixed(1)}%` : `$${rawVal.toLocaleString()}`}
                    </div>
                    <div
                      className={`w-full rounded-t transition-all duration-300 group-hover:brightness-110 ${
                        isExceeded ? 'bg-rose-500' : 'bg-amber-400'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    ></div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate max-w-full text-center mt-2 group-hover:text-amber-500">
                      {label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Horizontal Bar Chart */}
        {visualType === 'Horizontal Bar Chart' && (
          <div className="space-y-3 pt-2">
            {processedData.map((item, idx) => {
              const rawVal = Number(item[selectedMetric]) || 0;
              const widthPct = Math.min(100, Math.max(5, (rawVal / maxVal) * 100));
              const isExceeded = showBenchmark && rawVal > benchmarkValue;
              const label = String(item[selectedCategory] ?? `Item ${idx + 1}`);

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-sm">{label}</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {isRatioMetric ? `${rawVal.toFixed(1)}%` : `$${rawVal.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isExceeded ? 'bg-rose-500' : 'bg-amber-400'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. Line Trend Chart */}
        {visualType === 'Line Trend Chart' && (
          <div className="space-y-3 pt-2">
            <div className="h-60 flex items-end justify-between border-b border-l border-slate-200 dark:border-slate-800 p-2 relative">
              {showBenchmark && (
                <div
                  className="absolute left-0 right-0 border-b border-dashed border-rose-500 z-10"
                  style={{ bottom: `${(benchmarkValue / maxVal) * 100}%` }}
                >
                  <span className="absolute right-2 -top-4 text-[10px] text-rose-500 font-mono">
                    Target: {benchmarkValue}
                  </span>
                </div>
              )}

              {processedData.map((item, idx) => {
                const rawVal = Number(item[selectedMetric]) || 0;
                const bottomPct = Math.min(95, Math.max(10, (rawVal / maxVal) * 100));
                const label = String(item[selectedCategory] ?? idx);

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center relative h-full justify-end">
                    <div
                      className="w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-900 absolute z-20 hover:scale-125 transition-transform cursor-pointer"
                      style={{ bottom: `${bottomPct}%` }}
                      title={`${label}: ${rawVal}`}
                    ></div>
                    <span className="text-[10px] text-slate-500 truncate max-w-full text-center mt-2">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. Donut Breakdown */}
        {visualType === 'Donut Breakdown' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="p-4 space-y-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Category Contribution Shares
              </span>
              <div className="space-y-2">
                {processedData.slice(0, 6).map((item, idx) => {
                  const rawVal = Number(item[selectedMetric]) || 0;
                  const totalSum = processedData.reduce((acc, d) => acc + (Number(d[selectedMetric]) || 0), 0);
                  const sharePct = totalSum > 0 ? ((rawVal / totalSum) * 100).toFixed(1) : '0';
                  const colors = ['bg-amber-400', 'bg-blue-500', 'bg-rose-500', 'bg-emerald-500', 'bg-purple-500', 'bg-cyan-500'];

                  return (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <span className={`w-2.5 h-2.5 rounded-full ${colors[idx % colors.length]}`}></span>
                        <span className="truncate text-slate-800 dark:text-slate-200">
                          {String(item[selectedCategory])}
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {sharePct}% ({isRatioMetric ? `${rawVal.toFixed(1)}%` : `$${rawVal.toLocaleString()}`})
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex flex-col items-center justify-center text-center">
              <div className="w-32 h-32 rounded-full border-8 border-amber-400 border-t-rose-500 border-r-blue-500 border-l-emerald-500 flex items-center justify-center font-bold text-base text-slate-900 dark:text-white font-mono shadow-sm">
                {processedData.length} Items
              </div>
              <span className="text-xs text-slate-500 mt-3">
                Distribution across {selectedCategory}
              </span>
            </div>
          </div>
        )}

        {/* 5. Matrix Table */}
        {visualType === 'Matrix Table' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="pb-2 font-medium w-12">#</th>
                  {initialCols.map(col => (
                    <th key={col} className={`pb-2 font-medium px-2 ${typeof data[0]?.[col] === 'number' ? 'text-right' : 'text-left'}`}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {processedData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2 text-slate-400 text-[11px]">{idx + 1}</td>
                    {initialCols.map(col => {
                      const val = row[col];
                      const isNum = typeof val === 'number';
                      return (
                        <td key={col} className={`py-2 px-2 text-slate-800 dark:text-slate-200 ${isNum ? 'text-right font-semibold' : 'text-left font-sans'}`}>
                          {isNum ? val.toLocaleString() : String(val ?? '')}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Multi-Card KPIs */}
        {visualType === 'Multi-Card KPIs' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {processedData.slice(0, 8).map((item, idx) => {
              const rawVal = Number(item[selectedMetric]) || 0;
              const isExceeded = showBenchmark && rawVal > benchmarkValue;
              const label = String(item[selectedCategory] ?? `Item ${idx + 1}`);

              return (
                <div key={idx} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-1">
                  <div className="text-[11px] text-slate-500 truncate">{label}</div>
                  <div className={`text-lg font-bold font-mono tabular-nums ${
                    isExceeded ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
                  }`}>
                    {isRatioMetric ? `${rawVal.toFixed(1)}%` : `$${rawVal.toLocaleString()}`}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {selectedMetric}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Embedded Smart Narrative for this Query */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-500">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Actuarial Decision Agent Insight Synthesis</span>
          </div>
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            plan.finalResult.actuarialInsights.lossRatioStatus.includes('Severe')
              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
              : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
          }`}>
            Status: {plan.finalResult.actuarialInsights.lossRatioStatus}
          </span>
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
          {plan.finalResult.actuarialInsights.executiveSummary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
              <span>Key Observation Drivers</span>
            </span>
            <ul className="space-y-1 text-slate-600 dark:text-slate-400">
              {plan.finalResult.actuarialInsights.keyDrivers.map((d, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-blue-500">·</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>Recommended Interventions</span>
            </span>
            <ul className="space-y-1 text-slate-600 dark:text-slate-400">
              {plan.finalResult.actuarialInsights.recommendations.map((r, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-amber-500">·</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
