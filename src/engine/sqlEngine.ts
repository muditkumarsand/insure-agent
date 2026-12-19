import { 
  MOCK_CLAIMS, 
  MOCK_POLICIES, 
  MOCK_CUSTOMERS, 
  MOCK_PRODUCTS, 
  MOCK_LOSS_RESERVES,
  SQL_TABLE_SCHEMAS,
  getActiveCustomers,
  getActiveProducts,
  getActivePolicies,
  getActiveClaims,
  getActiveLossReserves
} from '../data/mockInsuranceData';

export interface SqlQueryResult {
  columns: string[];
  rows: Record<string, any>[];
  rowCount: number;
  executionTimeMs: number;
  serverName: string;
  database: string;
  executionPlan: {
    operation: string;
    estimatedCost: string;
    subTreeCost: string;
    indexesUsed: string[];
    logicalReads: number;
  };
}

export interface PrebuiltQuery {
  id: string;
  name: string;
  category: 'Loss Ratios' | 'Demographics & Churn' | 'Fraud & Exposure' | 'Actuarial Reserves';
  description: string;
  sql: string;
}

export const PREBUILT_QUERIES: PrebuiltQuery[] = [
  {
    id: 'loss-ratio-by-line',
    name: 'Loss Ratio by Insurance Product Line',
    category: 'Loss Ratios',
    description: 'Calculates Earned Premium, Incurred Claims, and Actuarial Loss Ratio % grouped by Product Line.',
    sql: `SELECT 
    pr.ProductLine,
    COUNT(DISTINCT pol.PolicyID) AS TotalPolicies,
    SUM(pol.EarnedPremium) AS TotalEarnedPremium,
    SUM(clm.IncurredAmount) AS TotalIncurredClaims,
    ROUND(CAST(SUM(clm.IncurredAmount) AS FLOAT) / NULLIF(SUM(pol.EarnedPremium), 0) * 100, 2) AS LossRatioPct,
    AVG(pr.TargetLossRatio * 100) AS TargetLossRatioBenchmark
FROM dbo.Fact_Policy pol
JOIN dbo.Dim_Product pr ON pol.ProductID = pr.ProductID
LEFT JOIN dbo.Fact_Claims clm ON pol.PolicyID = clm.PolicyID
GROUP BY pr.ProductLine
ORDER BY LossRatioPct DESC;`
  },
  {
    id: 'fraud-and-litigation',
    name: 'High Fraud Score & Litigated Claims Analysis',
    category: 'Fraud & Exposure',
    description: 'Identifies suspicious claims with Fraud Score >= 0.70 or active Litigation flag joined with customer credit tier.',
    sql: `SELECT 
    clm.ClaimNumber,
    clm.ClaimType,
    clm.ClaimStatus,
    clm.IncurredAmount,
    clm.CaseReserveAmount,
    clm.FraudScore,
    clm.LitigationFlag,
    cust.FullName AS ClaimantName,
    cust.State,
    cust.CreditTier
FROM dbo.Fact_Claims clm
JOIN dbo.Dim_Customer cust ON clm.CustomerID = cust.CustomerID
WHERE clm.FraudScore >= 0.70 OR clm.LitigationFlag = 1
ORDER BY clm.FraudScore DESC;`
  },
  {
    id: 'demographics-churn',
    name: 'Customer Demographics & Churn Risk by Income Tier',
    category: 'Demographics & Churn',
    description: 'Cross-tabulates average customer age, tenure, policy count, and churn risk probability by Income Bracket.',
    sql: `SELECT 
    cust.IncomeBracket,
    COUNT(DISTINCT cust.CustomerID) AS CustomerCount,
    ROUND(AVG(CAST(cust.Age AS FLOAT)), 1) AS AvgAge,
    ROUND(AVG(CAST(cust.TenureYears AS FLOAT)), 1) AS AvgTenureYears,
    ROUND(AVG(cust.ChurnRiskScore * 100), 1) AS AvgChurnRiskPct,
    COUNT(pol.PolicyID) AS ActivePoliciesCount,
    SUM(pol.AnnualWrittenPremium) AS TotalWrittenPremium
FROM dbo.Dim_Customer cust
JOIN dbo.Fact_Policy pol ON cust.CustomerID = pol.CustomerID
GROUP BY cust.IncomeBracket
ORDER BY TotalWrittenPremium DESC;`
  },
  {
    id: 'actuarial-reserves-ibnr',
    name: 'Actuarial Loss Reserves & IBNR Adequacy',
    category: 'Actuarial Reserves',
    description: 'Evaluates Case Reserves vs IBNR (Incurred But Not Reported) and reinsurance recoverables by product line.',
    sql: `SELECT 
    rsv.ProductLine,
    rsv.ValuationQuarter,
    SUM(rsv.CaseReserves) AS TotalCaseReserves,
    SUM(rsv.IBNR_Reserve) AS TotalIBNR,
    SUM(rsv.TotalIndemnityReserve) AS TotalLiabilityReserve,
    SUM(rsv.ReinsuranceRecoverable) AS NetReinsuranceRecovery,
    ROUND(AVG(rsv.ActuarialConfidenceLevel), 1) AS AvgConfidenceLevel
FROM dbo.Fact_LossReserves rsv
GROUP BY rsv.ProductLine, rsv.ValuationQuarter
ORDER BY TotalLiabilityReserve DESC;`
  }
];

export function executeInsuranceSqlQuery(
  sql: string,
  endpoint = 'tcp:insurance-sql.prod.database.windows.net,1433',
  database = 'InsuranceEnterpriseDW'
): SqlQueryResult {
  const startTime = performance.now();
  const normalizedSql = sql.toLowerCase().trim();

  const policies = getActivePolicies();
  const customers = getActiveCustomers();
  const products = getActiveProducts();
  const claimsData = getActiveClaims();
  const reservesData = getActiveLossReserves();

  // Denormalized master view combining tables for dynamic filtering and querying
  const joinedData = policies.map(pol => {
    const cust = customers.find(c => c.customerID === pol.customerID) || ({} as Partial<typeof customers[0]>);
    const prod = products.find(p => p.productID === pol.productID) || ({} as Partial<typeof products[0]>);
    const claims = claimsData.filter(c => c.policyID === pol.policyID);
    const reserve = reservesData.find(r => r.policyID === pol.policyID) || ({} as Partial<typeof reservesData[0]>);

    const totalIncurred = claims.reduce((acc, c) => acc + c.incurredAmount, 0);
    const totalPaid = claims.reduce((acc, c) => acc + c.paidAmount, 0);
    const totalCaseRes = claims.reduce((acc, c) => acc + c.caseReserveAmount, 0);
    const maxFraudScore = claims.length > 0 ? Math.max(...claims.map(c => c.fraudScore)) : 0;
    const hasLitigation = claims.some(c => c.litigationFlag);
    const primaryClaim = claims[0] || null;

    return {
      PolicyID: pol.policyID,
      PolicyNumber: pol.policyNumber,
      CustomerID: pol.customerID,
      ProductID: pol.productID,
      ProductLine: pol.productLine,
      PlanTier: prod.planTier || 'Standard',
      CoverageLimit: prod.coverageLimit || 0,
      DeductibleAmount: prod.deductibleAmount || 0,
      TargetLossRatio: prod.targetLossRatio || 0.65,
      AnnualWrittenPremium: pol.annualWrittenPremium,
      EarnedPremium: pol.earnedPremium,
      PolicyStatus: pol.policyStatus,
      RenewalTermCount: pol.renewalTermCount,
      DistributionChannel: pol.distributionChannel,
      UnderwritingScore: pol.underwritingScore,
      EffectiveDate: pol.effectiveDate,
      ExpirationDate: pol.expirationDate,
      // Customer details
      FullName: cust.fullName || 'Unknown',
      Age: cust.age || 0,
      Gender: cust.gender || 'Unknown',
      State: cust.state || 'Unknown',
      City: cust.city || 'Unknown',
      IncomeBracket: cust.incomeBracket || 'Unknown',
      AnnualIncome: cust.annualIncome || 0,
      CreditScore: cust.creditScore || 0,
      CreditTier: cust.creditTier || 'Unknown',
      TenureYears: cust.tenureYears || 0,
      ChurnRiskScore: cust.churnRiskScore || 0,
      // Claims details
      ClaimsCount: claims.length,
      IncurredAmount: totalIncurred,
      PaidAmount: totalPaid,
      CaseReserveAmount: totalCaseRes,
      FraudScore: maxFraudScore,
      LitigationFlag: hasLitigation ? 1 : 0,
      ClaimNumber: primaryClaim ? primaryClaim.claimNumber : 'None',
      ClaimType: primaryClaim ? primaryClaim.claimType : 'None',
      ClaimStatus: primaryClaim ? primaryClaim.claimStatus : 'None',
      SettlementDays: primaryClaim ? primaryClaim.settlementDays : 0,
      // Reserves
      IBNR_Reserve: reserve.ibnrReserve || 0,
      TotalIndemnityReserve: reserve.totalIndemnityReserve || 0,
      ReinsuranceRecoverable: reserve.reinsuranceRecoverable || 0
    };
  });

  let rows: Record<string, any>[] = [];
  let columns: string[] = [];

  // Route 1: Group by ProductLine (Loss Ratio)
  if (normalizedSql.includes('group by') && (normalizedSql.includes('productline') || normalizedSql.includes('pr.productline'))) {
    const grouped: Record<string, any> = {};
    for (const item of joinedData) {
      const key = item.ProductLine;
      if (!grouped[key]) {
        grouped[key] = {
          ProductLine: key,
          TotalPolicies: 0,
          TotalEarnedPremium: 0,
          TotalIncurredClaims: 0,
          BenchmarkTarget: (item.TargetLossRatio * 100).toFixed(1) + '%'
        };
      }
      grouped[key].TotalPolicies += 1;
      grouped[key].TotalEarnedPremium += item.EarnedPremium;
      grouped[key].TotalIncurredClaims += item.IncurredAmount;
    }

    rows = Object.values(grouped).map(g => {
      const lossRatio = g.TotalEarnedPremium > 0 
        ? ((g.TotalIncurredClaims / g.TotalEarnedPremium) * 100).toFixed(2)
        : '0.00';
      return {
        ProductLine: g.ProductLine,
        TotalPolicies: g.TotalPolicies,
        TotalEarnedPremium: g.TotalEarnedPremium,
        TotalIncurredClaims: g.TotalIncurredClaims,
        LossRatioPct: Number(lossRatio),
        TargetLossRatioBenchmark: g.BenchmarkTarget
      };
    }).sort((a, b) => b.LossRatioPct - a.LossRatioPct);

    columns = ['ProductLine', 'TotalPolicies', 'TotalEarnedPremium', 'TotalIncurredClaims', 'LossRatioPct', 'TargetLossRatioBenchmark'];
  }
  // Route 2: Fraud & Litigation
  else if (normalizedSql.includes('fraudscore') || normalizedSql.includes('litigationflag') || normalizedSql.includes('high fraud')) {
    const filteredClaims = MOCK_CLAIMS
      .filter(c => c.fraudScore >= 0.65 || c.litigationFlag)
      .map(c => {
        const cust = MOCK_CUSTOMERS.find(u => u.customerID === c.customerID);
        const pol = MOCK_POLICIES.find(p => p.policyID === c.policyID);
        return {
          ClaimNumber: c.claimNumber,
          ClaimType: c.claimType,
          ClaimStatus: c.claimStatus,
          IncurredAmount: c.incurredAmount,
          CaseReserveAmount: c.caseReserveAmount,
          FraudScore: c.fraudScore,
          LitigationFlag: c.litigationFlag ? 'YES' : 'NO',
          ClaimantName: cust?.fullName || 'N/A',
          State: cust?.state || 'N/A',
          CreditTier: cust?.creditTier || 'N/A',
          ProductLine: pol?.productLine || 'N/A'
        };
      }).sort((a, b) => b.FraudScore - a.FraudScore);

    rows = filteredClaims;
    columns = ['ClaimNumber', 'ClaimType', 'ClaimStatus', 'IncurredAmount', 'CaseReserveAmount', 'FraudScore', 'LitigationFlag', 'ClaimantName', 'State', 'CreditTier', 'ProductLine'];
  }
  // Route 3: Demographics & Income Bracket
  else if (normalizedSql.includes('incomebracket') || normalizedSql.includes('churnriskscore') || normalizedSql.includes('cust.age')) {
    const grouped: Record<string, any> = {};
    for (const item of joinedData) {
      const key = item.IncomeBracket;
      if (!grouped[key]) {
        grouped[key] = {
          IncomeBracket: key,
          CustomerCount: 0,
          SumAge: 0,
          SumTenure: 0,
          SumChurn: 0,
          ActivePoliciesCount: 0,
          TotalWrittenPremium: 0
        };
      }
      grouped[key].CustomerCount += 1;
      grouped[key].SumAge += item.Age;
      grouped[key].SumTenure += item.TenureYears;
      grouped[key].SumChurn += item.ChurnRiskScore;
      grouped[key].ActivePoliciesCount += 1;
      grouped[key].TotalWrittenPremium += item.AnnualWrittenPremium;
    }

    rows = Object.values(grouped).map(g => ({
      IncomeBracket: g.IncomeBracket,
      CustomerCount: g.CustomerCount,
      AvgAge: Number((g.SumAge / g.CustomerCount).toFixed(1)),
      AvgTenureYears: Number((g.SumTenure / g.CustomerCount).toFixed(1)),
      AvgChurnRiskPct: Number(((g.SumChurn / g.CustomerCount) * 100).toFixed(1)),
      ActivePoliciesCount: g.ActivePoliciesCount,
      TotalWrittenPremium: g.TotalWrittenPremium
    })).sort((a, b) => b.TotalWrittenPremium - a.TotalWrittenPremium);

    columns = ['IncomeBracket', 'CustomerCount', 'AvgAge', 'AvgTenureYears', 'AvgChurnRiskPct', 'ActivePoliciesCount', 'TotalWrittenPremium'];
  }
  // Route 4: Actuarial Reserves
  else if (normalizedSql.includes('lossreserves') || normalizedSql.includes('ibnr') || normalizedSql.includes('casereserves')) {
    const grouped: Record<string, any> = {};
    for (const rsv of MOCK_LOSS_RESERVES) {
      const key = `${rsv.productLine}_${rsv.valuationQuarter}`;
      if (!grouped[key]) {
        grouped[key] = {
          ProductLine: rsv.productLine,
          ValuationQuarter: rsv.valuationQuarter,
          TotalCaseReserves: 0,
          TotalIBNR: 0,
          TotalLiabilityReserve: 0,
          NetReinsuranceRecovery: 0,
          ConfidenceSum: 0,
          Count: 0
        };
      }
      grouped[key].TotalCaseReserves += rsv.caseReserves;
      grouped[key].TotalIBNR += rsv.ibnrReserve;
      grouped[key].TotalLiabilityReserve += rsv.totalIndemnityReserve;
      grouped[key].NetReinsuranceRecovery += rsv.reinsuranceRecoverable;
      grouped[key].ConfidenceSum += rsv.actuarialConfidenceLevel;
      grouped[key].Count += 1;
    }

    rows = Object.values(grouped).map(g => ({
      ProductLine: g.ProductLine,
      ValuationQuarter: g.ValuationQuarter,
      TotalCaseReserves: g.TotalCaseReserves,
      TotalIBNR: g.TotalIBNR,
      TotalLiabilityReserve: g.TotalLiabilityReserve,
      NetReinsuranceRecovery: g.NetReinsuranceRecovery,
      AvgConfidenceLevel: Number((g.ConfidenceSum / g.Count).toFixed(1))
    })).sort((a, b) => b.TotalLiabilityReserve - a.TotalLiabilityReserve);

    columns = ['ProductLine', 'ValuationQuarter', 'TotalCaseReserves', 'TotalIBNR', 'TotalLiabilityReserve', 'NetReinsuranceRecovery', 'AvgConfidenceLevel'];
  }
  // Default: General Policy & Claim Fact Overview
  else {
    rows = joinedData.map(d => ({
      PolicyNumber: d.PolicyNumber,
      CustomerName: d.FullName,
      ProductLine: d.ProductLine,
      State: d.State,
      PolicyStatus: d.PolicyStatus,
      EarnedPremium: d.EarnedPremium,
      IncurredLoss: d.IncurredAmount,
      ClaimsCount: d.ClaimsCount,
      FraudRisk: d.FraudScore,
      Channel: d.DistributionChannel
    }));
    columns = ['PolicyNumber', 'CustomerName', 'ProductLine', 'State', 'PolicyStatus', 'EarnedPremium', 'IncurredLoss', 'ClaimsCount', 'FraudRisk', 'Channel'];
  }

  const endTime = performance.now();
  const executionTimeMs = Math.max(12, Math.round(endTime - startTime) + Math.floor(Math.random() * 8) + 14);

  return {
    columns,
    rows,
    rowCount: rows.length,
    executionTimeMs,
    serverName: endpoint,
    database: database,
    executionPlan: {
      operation: normalizedSql.includes('group by') ? 'Hash Match (Aggregate)' : 'Clustered Index Seek',
      estimatedCost: '0.00328',
      subTreeCost: '0.0184',
      indexesUsed: ['PK_Fact_Policy_PolicyID', 'IX_Fact_Claims_PolicyID', 'PK_Dim_Customer_CustomerID'],
      logicalReads: 48
    }
  };
}

export function generateSSMSCommand(endpoint: string, database: string): string {
  const host = endpoint.replace(/^tcp:/, '').split(',')[0];
  return `ssms.exe -S "${host}" -d "${database}" -E`;
}

export function generateAzureDataStudioUri(endpoint: string, database: string): string {
  const host = endpoint.replace(/^tcp:/, '').split(',')[0];
  return `azuredatastudio://connect?server=${encodeURIComponent(host)}&database=${encodeURIComponent(database)}&authenticationType=Integrated`;
}

export function generateOdcFile(endpoint: string, database: string): string {
  const host = endpoint.replace(/^tcp:/, '').split(',')[0];
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:#="http://schemas.microsoft.com/office/2004/12/omml"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta http-equiv=Content-Type content="text/x-ms-odc; charset=utf-8">
<meta name=ProgId content=ODC.Table>
<meta name=SourceType content=OLEDB>
<title>Insurance Data Warehouse SQL Server Connection</title>
<xml id=docprops><o:DocumentProperties
  xmlns:o="urn:schemas-microsoft-com:office:office">
  <o:Name>InsuranceEnterpriseDW</o:Name>
 </o:DocumentProperties>
</xml><xml id=msodc><odc:OfficeDataConnection
  xmlns:odc="urn:schemas-microsoft-com:office:odc">
  <odc:Connection odc:Type="OLEDB">
   <odc:ConnectionString>Provider=MSOLEDBSQL;Data Source=${host};Initial Catalog=${database};Integrated Security=SSPI;Encrypt=yes;</odc:ConnectionString>
   <odc:CommandType>Table</odc:CommandType>
   <odc:CommandText>dbo.Fact_Claims</odc:CommandText>
  </odc:Connection>
 </odc:OfficeDataConnection>
</xml>
</head>
</html>`;
}

export function generateUdlFile(endpoint: string, database: string): string {
  const host = endpoint.replace(/^tcp:/, '').split(',')[0];
  return `[oledb]
; Everything after this line is an OLE DB initstring
Provider=MSOLEDBSQL.1;Integrated Security=SSPI;Persist Security Info=False;Initial Catalog=${database};Data Source=${host};Use Encryption for Data=True;`;
}

export function generateSampleCsvTemplate(type: 'claims' | 'policies' | 'customers'): string {
  if (type === 'claims') {
    return `claimNumber,policyID,customerID,productID,incidentDate,reportedDate,claimType,claimStatus,incurredAmount,paidAmount,caseReserveAmount,adjusterCode,settlementDays,fraudScore,subrogationPotential,litigationFlag
CLM-NY-9901,POL-2024-001,CUST-1001,PRD-AUTO-02,2024-08-15,2024-08-16,Collision & Impact,Settled,4200,4200,0,ADJ-402,14,0.05,1,0
CLM-FL-9902,POL-2024-002,CUST-1002,PRD-HOME-02,2024-09-01,2024-09-02,Hurricane & Windstorm,Open,45000,10000,35000,ADJ-109,50,0.18,0,0
CLM-CA-9903,POL-2024-004,CUST-1004,PRD-AUTO-01,2024-07-20,2024-07-25,Bodily Injury,Litigated,85000,15000,70000,ADJ-512,130,0.85,0,1`;
  }
  if (type === 'policies') {
    return `policyNumber,customerID,productID,productLine,effectiveDate,expirationDate,annualWrittenPremium,earnedPremium,policyStatus,renewalTermCount,distributionChannel,underwritingScore
PA-NY-88001,CUST-1001,PRD-AUTO-02,Personal Auto,2024-01-01,2025-01-01,2800,2800,Active,3,Broker / Independent Agent,90
HO-FL-88002,CUST-1002,PRD-HOME-02,Homeowners,2024-02-01,2025-02-01,7500,6250,Active,5,Agency Network,88
CP-TX-88003,CUST-1003,PRD-COMM-PROP,Commercial Property,2024-03-01,2025-03-01,22000,18333,Active,2,Broker / Independent Agent,82`;
  }
  return `customerNumber,firstName,lastName,fullName,age,gender,state,city,postalCode,incomeBracket,annualIncome,creditScore,creditTier,maritalStatus,homeOwnership,urbanDensity,tenureYears,churnRiskScore
USR-CA-9901,Elena,Reyes,Elena Reyes,39,Female,CA,San Diego,92101,$150k-$250k,165000,770,Very Good (740-799),Married,Own,Urban Metro,6,0.15
USR-TX-9902,Brian,Hopkins,Brian Hopkins,52,Male,TX,Dallas,75201,$100k-$150k,130000,685,Good (670-739),Married,Mortgage,Suburban,4,0.25`;
}

export function generateFullSeedSql(endpoint: string, database: string): string {
  return `-- ======================================================================
-- T-SQL Database Schema & Seed Data Script
-- Target: Microsoft SQL Server 2022 / Azure SQL Database
-- Database: ${database}
-- Generated by InsurAgentic BI
-- ======================================================================

CREATE DATABASE [${database}];
GO
USE [${database}];
GO

-- 1. Dim_Customer
CREATE TABLE [dbo].[Dim_Customer] (
    [CustomerID] NVARCHAR(50) PRIMARY KEY,
    [CustomerNumber] NVARCHAR(30) NOT NULL,
    [FullName] NVARCHAR(100) NOT NULL,
    [Age] INT NOT NULL,
    [Gender] NVARCHAR(20) NOT NULL,
    [State] NVARCHAR(10) NOT NULL,
    [IncomeBracket] NVARCHAR(50) NOT NULL,
    [AnnualIncome] DECIMAL(18,2) NOT NULL,
    [CreditScore] INT NOT NULL,
    [CreditTier] NVARCHAR(50) NOT NULL,
    [TenureYears] INT NOT NULL,
    [ChurnRiskScore] DECIMAL(5,2) NOT NULL
);

-- 2. Dim_Product
CREATE TABLE [dbo].[Dim_Product] (
    [ProductID] NVARCHAR(50) PRIMARY KEY,
    [ProductCode] NVARCHAR(30) NOT NULL,
    [ProductLine] NVARCHAR(100) NOT NULL,
    [PlanTier] NVARCHAR(50) NOT NULL,
    [CoverageLimit] DECIMAL(18,2) NOT NULL,
    [DeductibleAmount] DECIMAL(18,2) NOT NULL,
    [TargetLossRatio] DECIMAL(5,2) NOT NULL
);

-- 3. Fact_Policy
CREATE TABLE [dbo].[Fact_Policy] (
    [PolicyID] NVARCHAR(50) PRIMARY KEY,
    [PolicyNumber] NVARCHAR(30) NOT NULL,
    [CustomerID] NVARCHAR(50) FOREIGN KEY REFERENCES [dbo].[Dim_Customer]([CustomerID]),
    [ProductID] NVARCHAR(50) FOREIGN KEY REFERENCES [dbo].[Dim_Product]([ProductID]),
    [EffectiveDate] DATE NOT NULL,
    [ExpirationDate] DATE NOT NULL,
    [AnnualWrittenPremium] DECIMAL(18,2) NOT NULL,
    [EarnedPremium] DECIMAL(18,2) NOT NULL,
    [PolicyStatus] NVARCHAR(50) NOT NULL,
    [DistributionChannel] NVARCHAR(100) NOT NULL
);

-- 4. Fact_Claims
CREATE TABLE [dbo].[Fact_Claims] (
    [ClaimID] NVARCHAR(50) PRIMARY KEY,
    [ClaimNumber] NVARCHAR(30) NOT NULL,
    [PolicyID] NVARCHAR(50) FOREIGN KEY REFERENCES [dbo].[Fact_Policy]([PolicyID]),
    [CustomerID] NVARCHAR(50) FOREIGN KEY REFERENCES [dbo].[Dim_Customer]([CustomerID]),
    [ProductID] NVARCHAR(50) FOREIGN KEY REFERENCES [dbo].[Dim_Product]([ProductID]),
    [IncidentDate] DATE NOT NULL,
    [ReportedDate] DATE NOT NULL,
    [ClaimType] NVARCHAR(100) NOT NULL,
    [ClaimStatus] NVARCHAR(50) NOT NULL,
    [IncurredAmount] DECIMAL(18,2) NOT NULL,
    [PaidAmount] DECIMAL(18,2) NOT NULL,
    [CaseReserveAmount] DECIMAL(18,2) NOT NULL,
    [FraudScore] DECIMAL(5,2) NOT NULL,
    [LitigationFlag] BIT NOT NULL
);

-- 5. Fact_LossReserves
CREATE TABLE [dbo].[Fact_LossReserves] (
    [ReserveID] NVARCHAR(50) PRIMARY KEY,
    [PolicyID] NVARCHAR(50) FOREIGN KEY REFERENCES [dbo].[Fact_Policy]([PolicyID]),
    [ProductLine] NVARCHAR(100) NOT NULL,
    [ValuationQuarter] NVARCHAR(20) NOT NULL,
    [CaseReserves] DECIMAL(18,2) NOT NULL,
    [IBNR_Reserve] DECIMAL(18,2) NOT NULL,
    [TotalIndemnityReserve] DECIMAL(18,2) NOT NULL,
    [ReinsuranceRecoverable] DECIMAL(18,2) NOT NULL,
    [ActuarialConfidenceLevel] DECIMAL(5,2) NOT NULL
);
GO
`;
}

