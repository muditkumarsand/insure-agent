export type PolicyType = 
  | 'Personal Auto' 
  | 'Homeowners' 
  | 'Commercial Property' 
  | 'Commercial Casualty' 
  | 'Cyber Liability' 
  | 'Workers Compensation';

export type PlanTier = 'Standard' | 'Preferred' | 'High-Limit Umbrella' | 'Premier Enterprise';

export type PolicyStatus = 'Active' | 'Renewed' | 'Lapsed' | 'Cancelled';

export type ClaimType = 
  | 'Collision & Impact' 
  | 'Bodily Injury' 
  | 'Water & Flood Damage' 
  | 'Catastrophic Fire' 
  | 'Hurricane & Windstorm' 
  | 'Cyber Ransomware & Breach' 
  | 'Workplace Injury'
  | 'Third-Party Liability';

export type ClaimStatus = 
  | 'Settled' 
  | 'Open' 
  | 'Under Investigation' 
  | 'Litigated' 
  | 'Subrogation' 
  | 'Denied';

export interface CustomerDemographic {
  customerID: string;
  customerNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  age: number;
  gender: 'Female' | 'Male' | 'Non-Binary';
  state: string;
  city: string;
  postalCode: string;
  incomeBracket: '$35k-$60k' | '$60k-$100k' | '$100k-$150k' | '$150k-$250k' | '$250k+';
  annualIncome: number;
  creditScore: number;
  creditTier: 'Poor (<580)' | 'Fair (580-669)' | 'Good (670-739)' | 'Very Good (740-799)' | 'Exceptional (800+)';
  maritalStatus: 'Single' | 'Married' | 'Divorced';
  homeOwnership: 'Own' | 'Rent' | 'Mortgage';
  urbanDensity: 'Urban Metro' | 'Suburban' | 'Rural';
  tenureYears: number;
  churnRiskScore: number; // 0.0 - 1.0
}

export interface InsuranceProduct {
  productID: string;
  productCode: string;
  productLine: PolicyType;
  planTier: PlanTier;
  coverageLimit: number;
  deductibleAmount: number;
  underwritingRiskClass: 'Class A (Preferred)' | 'Class B (Standard)' | 'Class C (Special Hazard)';
  targetLossRatio: number; // e.g. 0.65 (65%)
  baseAnnualPremium: number;
}

export interface PolicyRecord {
  policyID: string;
  policyNumber: string;
  customerID: string;
  productID: string;
  productLine: PolicyType;
  effectiveDate: string;
  expirationDate: string;
  annualWrittenPremium: number;
  earnedPremium: number;
  policyStatus: PolicyStatus;
  renewalTermCount: number;
  distributionChannel: 'Broker / Independent Agent' | 'Direct Digital' | 'Agency Network' | 'Bancassurance';
  underwritingScore: number; // 1-100
}

export interface ClaimRecord {
  claimID: string;
  claimNumber: string;
  policyID: string;
  customerID: string;
  productID: string;
  incidentDate: string;
  reportedDate: string;
  claimType: ClaimType;
  claimStatus: ClaimStatus;
  incurredAmount: number;
  paidAmount: number;
  caseReserveAmount: number;
  adjusterCode: string;
  settlementDays: number;
  fraudScore: number; // 0.00 to 0.99
  subrogationPotential: boolean;
  litigationFlag: boolean;
}

export interface LossReserveRecord {
  reserveID: string;
  policyID: string;
  productLine: PolicyType;
  valuationQuarter: string; // e.g. 2024-Q3
  caseReserves: number;
  ibnrReserve: number; // Incurred But Not Reported
  totalIndemnityReserve: number;
  reinsuranceRecoverable: number;
  actuarialConfidenceLevel: number; // e.g. 95%
}

export interface SqlColumn {
  name: string;
  type: string;
  nullable: boolean;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  foreignReference?: string;
  description: string;
}

export interface SqlTableSchema {
  tableName: string;
  schema: string;
  description: string;
  columns: SqlColumn[];
  rowCount: number;
}

export interface AgentStep {
  agentName: 'Orchestrator' | 'Data Steward' | 'SQL Agent' | 'Power BI Modeling' | 'Actuarial Decision';
  role: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  timestamp: string;
  latencyMs: number;
  summary: string;
  details: string;
  artifacts?: {
    sql?: string;
    daxMeasures?: { name: string; formula: string; description: string; formatString?: string; category?: string }[];
    mQuery?: string;
    keyInsights?: string[];
    riskAlerts?: string[];
    recommendations?: string[];
  };
}

export interface MultiAgentExecutionPlan {
  queryId: string;
  userPrompt: string;
  targetFormat: 'Power BI Dashboard' | 'T-SQL Execution Grid' | 'DAX & Semantic Model' | 'Actuarial Brief' | 'All Formats';
  status: 'idle' | 'running' | 'completed' | 'error';
  startedAt: string;
  totalLatencyMs: number;
  steps: AgentStep[];
  finalResult: {
    summary: string;
    generatedSql: string;
    sqlExecutionStats: {
      rowCount: number;
      executionTimeMs: number;
      indexesUsed: string;
    };
    queryData: Record<string, any>[];
    daxMeasures: { name: string; formula: string; description: string; formatString?: string; category?: string }[];
    powerBiMQuery: string;
    powerBiVisualRecommendation: {
      visualType: 'Clustered Column Chart' | 'Matrix Table' | 'Line Chart' | 'Decomposition Tree' | 'Card KPI';
      xAxis?: string;
      yAxis?: string;
      legend?: string;
      values?: string[];
      title: string;
    };
    actuarialInsights: {
      executiveSummary: string;
      keyDrivers: string[];
      lossRatioStatus: 'Optimal (<60%)' | 'Acceptable (60-70%)' | 'Elevated (70-80%)' | 'Severe Hazard (>80%)';
      anomalies: string[];
      recommendations: string[];
    };
  };
}

export interface SqlServerDataSourceConfig {
  server: string;
  port: number;
  database: string;
  authMode: 'ActiveDirectoryDefault' | 'SqlPassword' | 'WindowsIntegrated' | 'DirectQueryServicePrincipal';
  username?: string;
  password?: string;
  encrypt: boolean;
  trustServerCertificate: boolean;
  connectionTimeoutSeconds: number;
  driver: string;
}

export type PowerBiVisualType = 
  | 'Clustered Column Chart' 
  | 'Horizontal Bar Chart' 
  | 'Line Trend Chart' 
  | 'Donut Breakdown' 
  | 'Matrix Table' 
  | 'Multi-Card KPIs';

