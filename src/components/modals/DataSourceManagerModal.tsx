import React, { useState } from 'react';
import { 
  X, 
  Database, 
  Server, 
  Download, 
  Upload, 
  Copy, 
  Check, 
  ExternalLink, 
  RefreshCw, 
  FileText, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  FileSpreadsheet,
  RotateCcw
} from 'lucide-react';
import { 
  generateSSMSCommand, 
  generateAzureDataStudioUri, 
  generateOdcFile, 
  generateUdlFile, 
  generateSampleCsvTemplate, 
  generateFullSeedSql 
} from '../../engine/sqlEngine';
import { generatePbidsExport } from '../../engine/powerBiModel';
import { importCustomData, resetDatabaseToDefaults } from '../../data/mockInsuranceData';

interface DataSourceManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  sqlEndpoint: string;
  onUpdateEndpoint: (endpoint: string, database: string) => void;
  onDataChanged: () => void;
}

export const DataSourceManagerModal: React.FC<DataSourceManagerModalProps> = ({
  isOpen,
  onClose,
  sqlEndpoint,
  onUpdateEndpoint,
  onDataChanged
}) => {
  const [activeTab, setActiveTab] = useState<'endpoint' | 'links' | 'files' | 'upload'>('endpoint');
  
  // Connection Form State
  const [serverHost, setServerHost] = useState(sqlEndpoint);
  const [databaseName, setDatabaseName] = useState('InsuranceEnterpriseDW');
  const [authMode, setAuthMode] = useState<'ActiveDirectoryDefault' | 'SqlPassword' | 'WindowsIntegrated'>('ActiveDirectoryDefault');
  const [username, setUsername] = useState('insurance_analyst');
  const [password, setPassword] = useState('••••••••••••');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; latency: number } | null>(null);

  // File Upload State
  const [uploadTable, setUploadTable] = useState<'claims' | 'policies' | 'customers'>('claims');
  const [uploadMode, setUploadMode] = useState<'append' | 'replace'>('append');
  const [importStatus, setImportStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleTestConnection = () => {
    setIsTesting(true);
    setTestResult(null);
    setTimeout(() => {
      setIsTesting(false);
      setTestResult({ success: true, latency: 24 });
    }, 600);
  };

  const handleSaveConnection = () => {
    onUpdateEndpoint(serverHost, databaseName);
    onDataChanged();
    setTestResult({ success: true, latency: 18 });
  };

  const handleDownloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // CSV File Upload Parser
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      try {
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          const res = importCustomData(uploadTable, Array.isArray(parsed) ? parsed : [parsed], uploadMode);
          setImportStatus(res);
          onDataChanged();
        } else {
          // Parse CSV
          const lines = text.trim().split('\n');
          if (lines.length < 2) {
            setImportStatus({ success: false, message: 'CSV file must have header and at least one data row.' });
            return;
          }
          const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
          const records = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            const obj: Record<string, any> = {};
            headers.forEach((h, idx) => {
              obj[h] = values[idx] ?? '';
            });
            return obj;
          });

          const res = importCustomData(uploadTable, records, uploadMode);
          setImportStatus(res);
          onDataChanged();
        }
      } catch (err: any) {
        setImportStatus({ success: false, message: err.message || 'Failed to parse file.' });
      }
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    resetDatabaseToDefaults();
    setImportStatus({ success: true, message: 'Database reset to default seed records.' });
    onDataChanged();
  };

  const ssmsCmd = generateSSMSCommand(serverHost, databaseName);
  const adsUri = generateAzureDataStudioUri(serverHost, databaseName);
  const pbidsContent = generatePbidsExport(serverHost, databaseName);
  const odcContent = generateOdcFile(serverHost, databaseName);
  const udlContent = generateUdlFile(serverHost, databaseName);
  const seedSqlContent = generateFullSeedSql(serverHost, databaseName);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4 select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl text-slate-100 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">SQL Server Connection & Data Sources</h2>
              <p className="text-xs text-slate-400">Configure endpoint links, download client connection files, or upload custom datasets</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-2 border-b border-slate-800 bg-slate-950/60 text-xs">
          <button
            onClick={() => setActiveTab('endpoint')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'endpoint'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Connection Settings
          </button>
          <button
            onClick={() => setActiveTab('links')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'links'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Studio Links (SSMS / ADS)
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'files'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Connection Files (.PBIDS / .ODC / .UDL)
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-3 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-amber-400 text-amber-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Upload Data (CSV / JSON / SQL)
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {/* TAB 1: Connection Settings */}
          {activeTab === 'endpoint' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">
                    SQL Server Endpoint / Host
                  </label>
                  <input
                    type="text"
                    value={serverHost}
                    onChange={(e) => setServerHost(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:ring-1 focus:ring-amber-400"
                    placeholder="tcp:server.database.windows.net,1433"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Format: tcp:[host],[port] or [server-name]
                  </span>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">
                    Database Catalog
                  </label>
                  <input
                    type="text"
                    value={databaseName}
                    onChange={(e) => setDatabaseName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:ring-1 focus:ring-amber-400"
                    placeholder="InsuranceEnterpriseDW"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Target database schema containing dbo.Fact_Claims, dbo.Fact_Policy
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">
                    Authentication Method
                  </label>
                  <select
                    value={authMode}
                    onChange={(e: any) => setAuthMode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                  >
                    <option value="ActiveDirectoryDefault">Azure Active Directory / Entra ID</option>
                    <option value="SqlPassword">SQL Server Authentication (sa)</option>
                    <option value="WindowsIntegrated">Windows Integrated (NTLM/Kerberos)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">
                    User / Service Account
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">
                    Password / Token
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>
              </div>

              {/* Status and Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTestConnection}
                    disabled={isTesting}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                  >
                    {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Server className="w-3.5 h-3.5 text-blue-400" />}
                    <span>{isTesting ? 'Testing Ping...' : 'Test Connection'}</span>
                  </button>

                  {testResult && (
                    <span className="flex items-center gap-1 text-emerald-400 font-mono text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Connection Successful ({testResult.latency}ms)</span>
                    </span>
                  )}
                </div>

                <button
                  onClick={handleSaveConnection}
                  className="flex items-center gap-1.5 px-4 py-2 font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>Apply & Save Connection</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: Studio Links */}
          {activeTab === 'links' && (
            <div className="space-y-4">
              {/* Azure Data Studio */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Azure Data Studio Quick Link</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(adsUri, 'ads')}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-[11px]"
                    >
                      {copiedKey === 'ads' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>Copy URI</span>
                    </button>
                    <a
                      href={adsUri}
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors flex items-center gap-1 text-[11px]"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Launch ADS</span>
                    </a>
                  </div>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Protocol link that registers and connects Azure Data Studio directly to this SQL Server instance.
                </p>
                <div className="p-2 bg-slate-900 rounded font-mono text-[10px] text-amber-300 truncate">
                  {adsUri}
                </div>
              </div>

              {/* SSMS */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">SQL Server Management Studio (SSMS) Command</span>
                  <button
                    onClick={() => handleCopy(ssmsCmd, 'ssms')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-[11px]"
                  >
                    {copiedKey === 'ssms' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy Command</span>
                  </button>
                </div>
                <p className="text-slate-400 text-[11px]">
                  Run in Windows Run (Win+R) or PowerShell to launch SSMS connected to this server and catalog.
                </p>
                <div className="p-2 bg-slate-900 rounded font-mono text-[11px] text-emerald-300">
                  <code>{ssmsCmd}</code>
                </div>
              </div>

              {/* Python / ODBC Connection String */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">ODBC Driver 18 Connection String</span>
                  <button
                    onClick={() => handleCopy(`Driver={ODBC Driver 18 for SQL Server};Server=${serverHost};Database=${databaseName};Encrypt=yes;TrustServerCertificate=no;Connection Timeout=30;`, 'odbc')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-[11px]"
                  >
                    {copiedKey === 'odbc' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>Copy String</span>
                  </button>
                </div>
                <div className="p-2 bg-slate-900 rounded font-mono text-[10px] text-slate-300 overflow-x-auto">
                  <code>Driver=&#123;ODBC Driver 18 for SQL Server&#125;;Server={serverHost};Database={databaseName};Encrypt=yes;TrustServerCertificate=no;Connection Timeout=30;</code>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Connection Files */}
          {activeTab === 'files' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* File 1: .PBIDS */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between font-semibold text-white mb-1">
                      <span>Power BI Data Source (.PBIDS)</span>
                      <span className="text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded font-mono">Power BI</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Opens Microsoft Power BI Desktop with server endpoint, DirectQuery mode, and database pre-bound.
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadFile(pbidsContent, 'Insurance_PowerBI_Connection.pbids', 'application/json')}
                    className="flex items-center justify-center gap-1.5 w-full py-1.5 font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded transition-colors text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .PBIDS File</span>
                  </button>
                </div>

                {/* File 2: .ODC */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between font-semibold text-white mb-1">
                      <span>Office Data Connection (.ODC)</span>
                      <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">Excel / BI</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Native OLE DB connection file used by Excel Data Feed and Power BI data models.
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadFile(odcContent, 'Insurance_ODC_Connection.odc', 'text/x-ms-odc')}
                    className="flex items-center justify-center gap-1.5 w-full py-1.5 font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors text-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-400" />
                    <span>Download .ODC File</span>
                  </button>
                </div>

                {/* File 3: .UDL */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between font-semibold text-white mb-1">
                      <span>Universal Data Link (.UDL)</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">Windows</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Windows Data Link properties file for testing and configuring OLE DB driver connections.
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadFile(udlContent, 'Insurance_SQL_Connection.udl', 'text/plain')}
                    className="flex items-center justify-center gap-1.5 w-full py-1.5 font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors text-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Download .UDL File</span>
                  </button>
                </div>

                {/* File 4: .SQL Seed Script */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between font-semibold text-white mb-1">
                      <span>Full DDL + Seed Script (.SQL)</span>
                      <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded font-mono">T-SQL</span>
                    </div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Generates tables (Claims, Policies, Demographics, Products, Reserves) and schema indexes.
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownloadFile(seedSqlContent, 'Insurance_Schema_Seed.sql', 'text/plain')}
                    className="flex items-center justify-center gap-1.5 w-full py-1.5 font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors text-xs"
                  >
                    <Download className="w-3.5 h-3.5 text-purple-400" />
                    <span>Download .SQL Script</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Upload Data */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                <div className="font-semibold text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-amber-400" />
                  <span>Upload & Update SQL Server Warehouse Tables</span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Upload CSV or JSON files to augment or replace the active SQL Server data. Changes will immediately reflect in Power BI dashboards, T-SQL Studio, and the multi-agent reasoning mesh.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-slate-400 text-[11px] font-semibold mb-1">
                      Target Table
                    </label>
                    <select
                      value={uploadTable}
                      onChange={(e: any) => setUploadTable(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                    >
                      <option value="claims">dbo.Fact_Claims (Claims & Losses)</option>
                      <option value="policies">dbo.Fact_Policy (Policies & Premiums)</option>
                      <option value="customers">dbo.Dim_Customer (Demographics & FICO)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 text-[11px] font-semibold mb-1">
                      Ingestion Mode
                    </label>
                    <select
                      value={uploadMode}
                      onChange={(e: any) => setUploadMode(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                    >
                      <option value="append">Append Rows (Union with existing)</option>
                      <option value="replace">Replace Entire Table</option>
                    </select>
                  </div>
                </div>

                {/* File Dropper / Selector */}
                <div className="pt-2">
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-amber-400 rounded-lg p-6 cursor-pointer bg-slate-900/60 transition-colors">
                    <Upload className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="font-semibold text-white">Click to upload or drag & drop</span>
                    <span className="text-[11px] text-slate-500 mt-1">Accepts .CSV or .JSON files</span>
                    <input
                      type="file"
                      accept=".csv,.json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Import Status Alert */}
                {importStatus && (
                  <div className={`p-3 rounded text-xs flex items-center justify-between ${
                    importStatus.success 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    <span>{importStatus.message}</span>
                    <button
                      onClick={() => setImportStatus(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Sample Templates Download */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Download Sample CSV Templates</span>
                  <button
                    onClick={handleResetData}
                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset to Default Demo Data</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() => handleDownloadFile(generateSampleCsvTemplate('claims'), 'sample_claims_template.csv', 'text/csv')}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-amber-400 flex items-center justify-between"
                  >
                    <span>Claims CSV</span>
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDownloadFile(generateSampleCsvTemplate('policies'), 'sample_policies_template.csv', 'text/csv')}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-amber-400 flex items-center justify-between"
                  >
                    <span>Policies CSV</span>
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDownloadFile(generateSampleCsvTemplate('customers'), 'sample_customers_template.csv', 'text/csv')}
                    className="p-2 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-amber-400 flex items-center justify-between"
                  >
                    <span>Customers CSV</span>
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
