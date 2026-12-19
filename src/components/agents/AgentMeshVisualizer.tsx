import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Database, 
  Code, 
  BarChart3, 
  FileText, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  Server
} from 'lucide-react';
import { MultiAgentExecutionPlan, AgentStep } from '../../types/insurance';

interface AgentMeshVisualizerProps {
  onSwitchToPowerBi: (plan?: MultiAgentExecutionPlan) => void;
  onSwitchToSql: () => void;
  sqlEndpoint?: string;
  onExecutionComplete?: (plan: MultiAgentExecutionPlan) => void;
  initialPlan?: MultiAgentExecutionPlan | null;
}

export const AgentMeshVisualizer: React.FC<AgentMeshVisualizerProps> = ({
  onSwitchToPowerBi,
  onSwitchToSql,
  sqlEndpoint = 'tcp:insurance-sql.prod.database.windows.net,1433',
  onExecutionComplete,
  initialPlan = null
}) => {
  const [prompt, setPrompt] = useState(initialPlan?.userPrompt || 'What is the loss ratio by policy type and state, and which segments require immediate underwriting intervention?');
  const [targetFormat, setTargetFormat] = useState<'All Formats' | 'Power BI Dashboard' | 'T-SQL Execution Grid' | 'DAX & Semantic Model' | 'Actuarial Brief'>('All Formats');
  const [isLoading, setIsLoading] = useState(false);
  const [executionResult, setExecutionResult] = useState<MultiAgentExecutionPlan | null>(initialPlan);
  const [activeOutputTab, setActiveOutputTab] = useState<'summary' | 'sql' | 'dax' | 'raw_data' | 'trace'>('summary');
  const [expandedStep, setExpandedStep] = useState<number | null>(2); // Default expand SQL or Actuarial
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const samplePrompts = [
    'What is the loss ratio by policy type and state, and which segments require immediate underwriting intervention?',
    'Show high-risk claims over $50,000 where fraud score > 0.70 and identify customer credit tiers',
    'Analyze customer demographics and churn probability for commercial property policies',
    'Audit Q3 actuarial loss reserves and IBNR adequacy against catastrophic weather events'
  ];

  const handleRunAgentMesh = async (overridePrompt?: string) => {
    const q = overridePrompt || prompt;
    if (!q.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/agent/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          targetFormat,
          sqlEndpoint
        })
      });

      if (!response.ok) {
        throw new Error(`Agent query failed with status ${response.status}`);
      }

      const data = await response.json();
      setExecutionResult(data);
      if (onExecutionComplete) {
        onExecutionComplete(data);
      }
    } catch (err) {
      console.error('Agent execution error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(label);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
            <Bot className="w-4 h-4" />
            <span>INSURANCE AGENTIC DATA MESH</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Multi-Agent Architecture for SQL Server & Power BI Reporting
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Coordinated multi-agent workflow querying normalized tables (<code>dbo.Fact_Claims</code>, <code>dbo.Fact_Policy</code>, <code>dbo.Dim_Customer</code>, <code>dbo.Dim_Product</code>, <code>dbo.Fact_LossReserves</code>) to generate Power BI semantic models, T-SQL queries, and rapid executive actuarial insights.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg shrink-0">
          <Server className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="text-slate-400 text-[10px]">Connected SQL Server</div>
            <div className="text-white text-xs truncate max-w-[200px]">{sqlEndpoint}</div>
          </div>
        </div>
      </div>

      {/* Natural Language Query Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask the agents any question about claims, loss ratios, demographics, or reserves..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-3.5 pr-10 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400 font-sans"
              onKeyDown={(e) => e.key === 'Enter' && handleRunAgentMesh()}
            />
            <Bot className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
          </div>

          {/* Format Selector */}
          <select
            value={targetFormat}
            onChange={(e: any) => setTargetFormat(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
          >
            <option value="All Formats">Output: All Formats</option>
            <option value="Power BI Dashboard">Output: Power BI Dashboard</option>
            <option value="T-SQL Execution Grid">Output: T-SQL Execution Grid</option>
            <option value="DAX & Semantic Model">Output: DAX & Semantic Model</option>
            <option value="Actuarial Brief">Output: Executive Actuarial Brief</option>
          </select>

          {/* Run Button */}
          <button
            onClick={() => handleRunAgentMesh()}
            disabled={isLoading || !prompt.trim()}
            className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shadow-sm"
          >
            {isLoading ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                <span>Orchestrating...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Run Agent Pipeline</span>
              </>
            )}
          </button>
        </div>

        {/* Prompt Suggested Chips */}
        <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-400 pt-1">
          <span className="font-semibold text-slate-500">Quick Inquiries:</span>
          {samplePrompts.map((sp, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(sp);
                handleRunAgentMesh(sp);
              }}
              className="text-slate-300 hover:text-amber-400 bg-slate-950 hover:bg-slate-800 border border-slate-800 px-2 py-1 rounded transition-colors text-left truncate max-w-[280px]"
            >
              {sp}
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Agent Node Architecture Pipeline */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Agent Collaboration Graph
            </span>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
              5 Cooperative Agents
            </span>
          </div>

          {executionResult && (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Total Latency: {executionResult.totalLatencyMs}ms</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {/* Agent 1: Orchestrator */}
          <div className={`p-3 rounded-lg border transition-all ${
            isLoading 
              ? 'border-amber-400 bg-amber-400/5 ring-1 ring-amber-400/30' 
              : executionResult 
              ? 'border-emerald-500/40 bg-slate-950' 
              : 'border-slate-800 bg-slate-950'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold text-xs">
                01
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Coordinator</span>
            </div>
            <div className="font-semibold text-xs text-white">Orchestrator Agent</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Deconstructs intent, manages agent handoffs, enforces safety checks.
            </p>
          </div>

          {/* Agent 2: Data Steward */}
          <div className={`p-3 rounded-lg border transition-all ${
            isLoading 
              ? 'border-slate-800 bg-slate-950' 
              : executionResult 
              ? 'border-emerald-500/40 bg-slate-950' 
              : 'border-slate-800 bg-slate-950'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-xs">
                02
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Ontologist</span>
            </div>
            <div className="font-semibold text-xs text-white">Data Steward Agent</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Maps insurance domain ontology & joins between Fact and Dim tables.
            </p>
          </div>

          {/* Agent 3: SQL Agent */}
          <div className={`p-3 rounded-lg border transition-all ${
            isLoading 
              ? 'border-slate-800 bg-slate-950' 
              : executionResult 
              ? 'border-emerald-500/40 bg-slate-950' 
              : 'border-slate-800 bg-slate-950'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs">
                03
              </span>
              <span className="text-[10px] text-slate-500 font-mono">T-SQL Core</span>
            </div>
            <div className="font-semibold text-xs text-white">T-SQL Synthesis Agent</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Synthesizes & executes safe SQL Server queries with query plan cost.
            </p>
          </div>

          {/* Agent 4: Power BI Modeling */}
          <div className={`p-3 rounded-lg border transition-all ${
            isLoading 
              ? 'border-slate-800 bg-slate-950' 
              : executionResult 
              ? 'border-emerald-500/40 bg-slate-950' 
              : 'border-slate-800 bg-slate-950'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-xs">
                04
              </span>
              <span className="text-[10px] text-slate-500 font-mono">DAX Engine</span>
            </div>
            <div className="font-semibold text-xs text-white">Power BI DAX Agent</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Builds semantic models, DAX measures, and Power Query M code.
            </p>
          </div>

          {/* Agent 5: Actuarial Decision */}
          <div className={`p-3 rounded-lg border transition-all ${
            isLoading 
              ? 'border-slate-800 bg-slate-950' 
              : executionResult 
              ? 'border-emerald-500/40 bg-slate-950' 
              : 'border-slate-800 bg-slate-950'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="w-6 h-6 rounded bg-rose-500/20 text-rose-300 flex items-center justify-center font-bold text-xs">
                05
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Decision AI</span>
            </div>
            <div className="font-semibold text-xs text-white">Actuarial Decision Agent</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Generates automated smart narratives, detects anomalies, recommends action.
            </p>
          </div>
        </div>
      </div>

      {/* Multi-Format Output Panel */}
      {executionResult && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          {/* Output Format Tabs */}
          <div className="flex items-center justify-between px-4 pt-2 border-b border-slate-800 bg-slate-950 text-xs">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setActiveOutputTab('summary')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeOutputTab === 'summary'
                    ? 'border-amber-400 text-amber-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Executive Actuarial Insights</span>
              </button>

              <button
                onClick={() => setActiveOutputTab('sql')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeOutputTab === 'sql'
                    ? 'border-amber-400 text-amber-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Generated T-SQL & Plan</span>
              </button>

              <button
                onClick={() => setActiveOutputTab('dax')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeOutputTab === 'dax'
                    ? 'border-amber-400 text-amber-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Power BI DAX & M-Query</span>
              </button>

              <button
                onClick={() => setActiveOutputTab('raw_data')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeOutputTab === 'raw_data'
                    ? 'border-amber-400 text-amber-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Data Grid ({executionResult.finalResult.queryData.length} Rows)</span>
              </button>

              <button
                onClick={() => setActiveOutputTab('trace')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeOutputTab === 'trace'
                    ? 'border-amber-400 text-amber-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Agent Execution Trace</span>
              </button>
            </div>

            <button
              onClick={() => onSwitchToPowerBi(executionResult || undefined)}
              className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-semibold py-1 bg-amber-400/10 px-3 rounded border border-amber-400/30 transition-colors"
            >
              <span>View & Modify in Power BI</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tab 1: Executive Actuarial Insights */}
          {activeOutputTab === 'summary' && (
            <div className="p-5 space-y-4">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">
                    Executive Narrative
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    executionResult.finalResult.actuarialInsights.lossRatioStatus.includes('Severe')
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}>
                    Loss Ratio: {executionResult.finalResult.actuarialInsights.lossRatioStatus}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed font-sans">
                  {executionResult.finalResult.actuarialInsights.executiveSummary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Key Drivers */}
                <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-semibold text-xs text-blue-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Key Performance Drivers</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {executionResult.finalResult.actuarialInsights.keyDrivers.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-400">·</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Anomalies */}
                <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-semibold text-xs text-rose-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Underwriting Anomalies</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {executionResult.finalResult.actuarialInsights.anomalies.map((a, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-rose-400">·</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommendations */}
                <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="font-semibold text-xs text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Strategic Interventions</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {executionResult.finalResult.actuarialInsights.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-400">·</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: T-SQL Script */}
          {activeOutputTab === 'sql' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-emerald-400 font-semibold">T-SQL (SQL Server 2022)</span>
                  <span>·</span>
                  <span>Execution Time: {executionResult.finalResult.sqlExecutionStats.executionTimeMs}ms</span>
                  <span>·</span>
                  <span>Rows: {executionResult.finalResult.sqlExecutionStats.rowCount}</span>
                </div>
                <button
                  onClick={() => handleCopy(executionResult.finalResult.generatedSql, 'sql')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                >
                  {copiedCode === 'sql' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode === 'sql' ? 'Copied' : 'Copy T-SQL'}</span>
                </button>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto">
                <pre>{executionResult.finalResult.generatedSql}</pre>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs space-y-1">
                <span className="font-semibold text-slate-400">Query Optimization Metrics:</span>
                <div className="text-slate-300">
                  Indexes Used: <code className="text-amber-400">{executionResult.finalResult.sqlExecutionStats.indexesUsed}</code>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Power BI DAX & M-Query */}
          {activeOutputTab === 'dax' && (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Power BI Power Query (M-Script)</span>
                <button
                  onClick={() => handleCopy(executionResult.finalResult.powerBiMQuery, 'mQuery')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                >
                  {copiedCode === 'mQuery' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy M Script</span>
                </button>
              </div>

              <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 font-mono text-xs text-amber-300 overflow-x-auto max-h-56">
                <pre>{executionResult.finalResult.powerBiMQuery}</pre>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-xs text-slate-300">Recommended DAX Measures Catalog</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {executionResult.finalResult.daxMeasures.slice(0, 4).map(m => (
                    <div key={m.name} className="p-2.5 rounded bg-slate-950 border border-slate-800 text-xs space-y-1">
                      <div className="flex justify-between font-semibold text-amber-400">
                        <span>{m.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{m.formatString}</span>
                      </div>
                      <div className="bg-slate-900 p-1.5 rounded font-mono text-[10px] text-slate-300 overflow-x-auto">
                        <pre>{m.formula}</pre>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Raw Data Grid */}
          {activeOutputTab === 'raw_data' && (
            <div className="p-4 overflow-x-auto">
              {executionResult.finalResult.queryData.length > 0 ? (
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      {Object.keys(executionResult.finalResult.queryData[0]).map(key => (
                        <th key={key} className="pb-2 font-medium px-2">{key}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {executionResult.finalResult.queryData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-950">
                        {Object.values(row).map((val: any, colIdx) => (
                          <td key={colIdx} className="py-2 px-2 text-slate-300 truncate max-w-[200px]">
                            {typeof val === 'number' ? val.toLocaleString() : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-6 text-slate-500 text-xs">No records returned.</div>
              )}
            </div>
          )}

          {/* Tab 5: Agent Execution Trace */}
          {activeOutputTab === 'trace' && (
            <div className="p-4 space-y-2">
              {executionResult.steps.map((step, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center text-[10px]">
                        {idx + 1}
                      </span>
                      <span>{step.agentName} ({step.role})</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{step.latencyMs}ms</span>
                  </div>
                  <p className="text-slate-300 pl-7">{step.summary}</p>
                  <p className="text-[11px] text-slate-500 pl-7">{step.details}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
