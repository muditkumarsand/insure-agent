import React, { useState } from 'react';
import { 
  Database, 
  Play, 
  Server, 
  Table, 
  Download, 
  Search, 
  Clock, 
  CheckCircle2, 
  Code2, 
  Layers, 
  FileSpreadsheet,
  Copy,
  Check
} from 'lucide-react';
import { SQL_TABLE_SCHEMAS } from '../../data/mockInsuranceData';
import { PREBUILT_QUERIES, executeInsuranceSqlQuery, SqlQueryResult } from '../../engine/sqlEngine';

interface SqlServerStudioProps {
  endpoint?: string;
  onSendToPowerBi?: (sql: string) => void;
  onOpenDataSourceManager?: () => void;
}

export const SqlServerStudio: React.FC<SqlServerStudioProps> = ({
  endpoint = 'tcp:insurance-sql.prod.database.windows.net,1433',
  onSendToPowerBi,
  onOpenDataSourceManager
}) => {
  const [selectedTable, setSelectedTable] = useState<string>('dbo.Fact_Claims');
  const [activeSql, setActiveSql] = useState<string>(PREBUILT_QUERIES[0].sql);
  const [queryResult, setQueryResult] = useState<SqlQueryResult>(() => executeInsuranceSqlQuery(PREBUILT_QUERIES[0].sql));
  const [isExecuting, setIsExecuting] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [copied, setCopied] = useState(false);

  const handleRunQuery = () => {
    setIsExecuting(true);
    setTimeout(() => {
      const res = executeInsuranceSqlQuery(activeSql);
      setQueryResult(res);
      setIsExecuting(false);
    }, 150);
  };

  const handleSelectPrebuilt = (sql: string) => {
    setActiveSql(sql);
    const res = executeInsuranceSqlQuery(sql);
    setQueryResult(res);
  };

  const handleSelectTableSchema = (tableName: string) => {
    setSelectedTable(tableName);
    const sampleSql = `SELECT TOP 50 *\nFROM ${tableName};`;
    setActiveSql(sampleSql);
    const res = executeInsuranceSqlQuery(sampleSql);
    setQueryResult(res);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(activeSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    if (!queryResult || queryResult.rows.length === 0) return;
    const headers = queryResult.columns.join(',');
    const rows = queryResult.rows.map(r => 
      queryResult.columns.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sql_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRows = queryResult ? queryResult.rows.filter(r => {
    if (!filterText) return true;
    return Object.values(r).some(val => 
      String(val).toLowerCase().includes(filterText.toLowerCase())
    );
  }) : [];

  const currentTableSchema = SQL_TABLE_SCHEMAS.find(s => s.tableName === selectedTable);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* Top SQL Server Endpoint Bar */}
      <div className="px-6 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">SQL Server 2022 Enterprise Instance</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono">
                CONNECTED · TLS 1.3
              </span>
            </div>
            <div className="text-slate-400 font-mono text-[11px] mt-0.5">
              Endpoint: {endpoint} | Database: InsuranceEnterpriseDW
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenDataSourceManager && (
            <button
              onClick={onOpenDataSourceManager}
              className="px-3 py-1.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold transition-colors whitespace-nowrap text-xs shadow-xs flex items-center gap-1.5"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Change Data Source / Upload Files</span>
            </button>
          )}

          {PREBUILT_QUERIES.map(q => (
            <button
              key={q.id}
              onClick={() => handleSelectPrebuilt(q.sql)}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors whitespace-nowrap text-[11px]"
            >
              {q.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workspace Split: Left Schema Explorer + Right Editor & Grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Schema Tree */}
        <aside className="w-72 border-r border-slate-800 bg-slate-900/80 flex flex-col h-full text-xs shrink-0">
          <div className="px-3.5 py-2.5 border-b border-slate-800 font-semibold text-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>Tables & Schema (dbo)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">5 Tables</span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {SQL_TABLE_SCHEMAS.map(table => (
              <div
                key={table.tableName}
                onClick={() => handleSelectTableSchema(table.tableName)}
                className={`p-2.5 rounded border cursor-pointer transition-colors ${
                  selectedTable === table.tableName
                    ? 'border-blue-500/50 bg-blue-500/10 text-white'
                    : 'border-slate-800/80 bg-slate-950/60 hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2 truncate">
                    <Table className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">{table.tableName}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {table.rowCount} rows
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {table.description}
                </p>
              </div>
            ))}
          </div>

          {/* Table Columns Metadata Preview */}
          {currentTableSchema && (
            <div className="p-3 border-t border-slate-800 bg-slate-950/90 max-h-48 overflow-y-auto">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                {currentTableSchema.tableName} Columns
              </div>
              <div className="space-y-1 font-mono text-[10px]">
                {currentTableSchema.columns.map(c => (
                  <div key={c.name} className="flex justify-between text-slate-400">
                    <span className="truncate text-slate-200">
                      {c.name} {c.isPrimaryKey && '🔑'}
                    </span>
                    <span className="text-slate-500">{c.type}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Right: Query Editor & Data Results Grid */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Query Editor Box */}
          <div className="p-3 bg-slate-900 border-b border-slate-800 shrink-0 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Code2 className="w-3.5 h-3.5 text-amber-400" />
                <span>T-SQL Query Editor</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopySql}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy SQL'}</span>
                </button>

                <button
                  onClick={handleRunQuery}
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 px-4 py-1 text-xs font-semibold rounded bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors whitespace-nowrap shadow-sm"
                >
                  <Play className="w-3 h-3 fill-slate-950" />
                  <span>Execute (F5)</span>
                </button>
              </div>
            </div>

            <textarea
              value={activeSql}
              onChange={(e) => setActiveSql(e.target.value)}
              rows={5}
              className="w-full bg-slate-950 font-mono text-xs text-emerald-300 border border-slate-800 rounded p-2.5 focus:outline-none focus:ring-1 focus:ring-amber-400 resize-none leading-relaxed"
            />
          </div>

          {/* Results Toolbar */}
          <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between gap-4 text-xs shrink-0">
            <div className="flex items-center gap-3 text-slate-400 font-mono">
              <span className="text-white font-semibold">{filteredRows.length} rows</span>
              <span>·</span>
              <span>Execution: {queryResult.executionTimeMs}ms</span>
              <span>·</span>
              <span className="text-emerald-400">{queryResult.executionPlan.operation}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter records..."
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  className="w-44 pl-6 pr-2 py-0.5 text-xs bg-slate-950 border border-slate-800 rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1.5" />
              </div>

              <button
                onClick={handleDownloadCsv}
                className="flex items-center gap-1 px-2.5 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                title="Download query output as CSV"
              >
                <Download className="w-3 h-3 text-emerald-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* High-Density Results Table */}
          <div className="flex-1 overflow-auto bg-slate-950">
            {filteredRows.length > 0 ? (
              <table className="w-full text-left text-xs font-mono tabular-nums border-collapse">
                <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-slate-300 z-10 shadow-xs">
                  <tr>
                    <th className="py-2 px-3 font-semibold text-slate-500 w-12 border-r border-slate-800">#</th>
                    {queryResult.columns.map(col => (
                      <th key={col} className="py-2 px-3 font-semibold border-r border-slate-800 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40">
                      <td className="py-2 px-3 text-slate-500 font-mono text-[11px] border-r border-slate-800/80">
                        {idx + 1}
                      </td>
                      {queryResult.columns.map(col => {
                        const val = row[col];
                        const isNum = typeof val === 'number';
                        return (
                          <td key={col} className={`py-2 px-3 border-r border-slate-800/60 truncate max-w-[240px] text-slate-300 ${isNum ? 'text-right' : 'text-left'}`}>
                            {isNum ? val.toLocaleString() : String(val ?? '')}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-12 text-slate-500 text-xs">
                No matching records returned.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
