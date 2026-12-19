import { 
  CustomerDemographic, 
  InsuranceProduct, 
  PolicyRecord, 
  ClaimRecord, 
  LossReserveRecord,
  SqlTableSchema 
} from '../types/insurance';

export const MOCK_CUSTOMERS: CustomerDemographic[] = [
  {
    customerID: "CUST-1001",
    customerNumber: "USR-NY-8491",
    firstName: "Eleanor",
    lastName: "Vance",
    fullName: "Eleanor Vance",
    age: 42,
    gender: "Female",
    state: "NY",
    city: "New York",
    postalCode: "10021",
    incomeBracket: "$150k-$250k",
    annualIncome: 185000,
    creditScore: 785,
    creditTier: "Very Good (740-799)",
    maritalStatus: "Married",
    homeOwnership: "Own",
    urbanDensity: "Urban Metro",
    tenureYears: 7,
    churnRiskScore: 0.12
  },
  {
    customerID: "CUST-1002",
    customerNumber: "USR-FL-4920",
    firstName: "Marcus",
    lastName: "Sterling",
    fullName: "Marcus Sterling",
    age: 58,
    gender: "Male",
    state: "FL",
    city: "Miami",
    postalCode: "33139",
    incomeBracket: "$250k+",
    annualIncome: 340000,
    creditScore: 812,
    creditTier: "Exceptional (800+)",
    maritalStatus: "Married",
    homeOwnership: "Own",
    urbanDensity: "Suburban",
    tenureYears: 12,
    churnRiskScore: 0.08
  },
  {
    customerID: "CUST-1003",
    customerNumber: "USR-TX-3194",
    firstName: "Amara",
    lastName: "Okafor",
    fullName: "Amara Okafor",
    age: 34,
    gender: "Female",
    state: "TX",
    city: "Austin",
    postalCode: "78701",
    incomeBracket: "$100k-$150k",
    annualIncome: 135000,
    creditScore: 720,
    creditTier: "Good (670-739)",
    maritalStatus: "Single",
    homeOwnership: "Rent",
    urbanDensity: "Urban Metro",
    tenureYears: 3,
    churnRiskScore: 0.28
  },
  {
    customerID: "CUST-1004",
    customerNumber: "USR-CA-9932",
    firstName: "Julian",
    lastName: "Delgado",
    fullName: "Julian Delgado",
    age: 49,
    gender: "Male",
    state: "CA",
    city: "Los Angeles",
    postalCode: "90015",
    incomeBracket: "$100k-$150k",
    annualIncome: 142000,
    creditScore: 660,
    creditTier: "Fair (580-669)",
    maritalStatus: "Married",
    homeOwnership: "Mortgage",
    urbanDensity: "Urban Metro",
    tenureYears: 4,
    churnRiskScore: 0.45
  },
  {
    customerID: "CUST-1005",
    customerNumber: "USR-IL-7231",
    firstName: "Sophia",
    lastName: "Chen",
    fullName: "Sophia Chen",
    age: 29,
    gender: "Female",
    state: "IL",
    city: "Chicago",
    postalCode: "60611",
    incomeBracket: "$60k-$100k",
    annualIncome: 92000,
    creditScore: 742,
    creditTier: "Very Good (740-799)",
    maritalStatus: "Single",
    homeOwnership: "Rent",
    urbanDensity: "Urban Metro",
    tenureYears: 2,
    churnRiskScore: 0.35
  },
  {
    customerID: "CUST-1006",
    customerNumber: "USR-OH-1102",
    firstName: "David",
    lastName: "Miller",
    fullName: "David Miller",
    age: 63,
    gender: "Male",
    state: "OH",
    city: "Columbus",
    postalCode: "43215",
    incomeBracket: "$60k-$100k",
    annualIncome: 78000,
    creditScore: 710,
    creditTier: "Good (670-739)",
    maritalStatus: "Married",
    homeOwnership: "Own",
    urbanDensity: "Suburban",
    tenureYears: 15,
    churnRiskScore: 0.09
  },
  {
    customerID: "CUST-1007",
    customerNumber: "USR-FL-8374",
    firstName: "Isabella",
    lastName: "Rossi",
    fullName: "Isabella Rossi",
    age: 51,
    gender: "Female",
    state: "FL",
    city: "Tampa",
    postalCode: "33602",
    incomeBracket: "$150k-$250k",
    annualIncome: 210000,
    creditScore: 635,
    creditTier: "Fair (580-669)",
    maritalStatus: "Divorced",
    homeOwnership: "Mortgage",
    urbanDensity: "Suburban",
    tenureYears: 5,
    churnRiskScore: 0.52
  },
  {
    customerID: "CUST-1008",
    customerNumber: "USR-TX-6621",
    firstName: "Robert",
    lastName: "Kowalski",
    fullName: "Robert Kowalski",
    age: 38,
    gender: "Male",
    state: "TX",
    city: "Houston",
    postalCode: "77002",
    incomeBracket: "$100k-$150k",
    annualIncome: 115000,
    creditScore: 570,
    creditTier: "Poor (<580)",
    maritalStatus: "Married",
    homeOwnership: "Mortgage",
    urbanDensity: "Suburban",
    tenureYears: 1,
    churnRiskScore: 0.68
  },
  {
    customerID: "CUST-1009",
    customerNumber: "USR-CA-4029",
    firstName: "Zoe",
    lastName: "Kaufman",
    fullName: "Zoe Kaufman",
    age: 46,
    gender: "Female",
    state: "CA",
    city: "San Francisco",
    postalCode: "94102",
    incomeBracket: "$250k+",
    annualIncome: 380000,
    creditScore: 825,
    creditTier: "Exceptional (800+)",
    maritalStatus: "Married",
    homeOwnership: "Own",
    urbanDensity: "Urban Metro",
    tenureYears: 9,
    churnRiskScore: 0.05
  },
  {
    customerID: "CUST-1010",
    customerNumber: "USR-CO-8291",
    firstName: "Liam",
    lastName: "Gallagher",
    fullName: "Liam Gallagher",
    age: 31,
    gender: "Male",
    state: "CO",
    city: "Denver",
    postalCode: "80202",
    incomeBracket: "$60k-$100k",
    annualIncome: 88000,
    creditScore: 690,
    creditTier: "Good (670-739)",
    maritalStatus: "Single",
    homeOwnership: "Rent",
    urbanDensity: "Suburban",
    tenureYears: 2,
    churnRiskScore: 0.31
  },
  {
    customerID: "CUST-1011",
    customerNumber: "USR-WA-5541",
    firstName: "Nathan",
    lastName: "Cross",
    fullName: "Nathan Cross",
    age: 55,
    gender: "Male",
    state: "WA",
    city: "Seattle",
    postalCode: "98101",
    incomeBracket: "$150k-$250k",
    annualIncome: 195000,
    creditScore: 760,
    creditTier: "Very Good (740-799)",
    maritalStatus: "Married",
    homeOwnership: "Own",
    urbanDensity: "Urban Metro",
    tenureYears: 8,
    churnRiskScore: 0.14
  },
  {
    customerID: "CUST-1012",
    customerNumber: "USR-GA-7382",
    firstName: "Tanya",
    lastName: "Brooks",
    fullName: "Tanya Brooks",
    age: 40,
    gender: "Female",
    state: "GA",
    city: "Atlanta",
    postalCode: "30303",
    incomeBracket: "$100k-$150k",
    annualIncome: 128000,
    creditScore: 645,
    creditTier: "Fair (580-669)",
    maritalStatus: "Single",
    homeOwnership: "Mortgage",
    urbanDensity: "Suburban",
    tenureYears: 3,
    churnRiskScore: 0.42
  }
];

export const MOCK_PRODUCTS: InsuranceProduct[] = [
  {
    productID: "PRD-AUTO-01",
    productCode: "AUT-PRM-STD",
    productLine: "Personal Auto",
    planTier: "Standard",
    coverageLimit: 100000,
    deductibleAmount: 1000,
    underwritingRiskClass: "Class B (Standard)",
    targetLossRatio: 0.68,
    baseAnnualPremium: 1650
  },
  {
    productID: "PRD-AUTO-02",
    productCode: "AUT-PREF-PLUS",
    productLine: "Personal Auto",
    planTier: "Preferred",
    coverageLimit: 300000,
    deductibleAmount: 500,
    underwritingRiskClass: "Class A (Preferred)",
    targetLossRatio: 0.62,
    baseAnnualPremium: 2450
  },
  {
    productID: "PRD-HOME-01",
    productCode: "HOM-OWN-GOLD",
    productLine: "Homeowners",
    planTier: "Preferred",
    coverageLimit: 750000,
    deductibleAmount: 2500,
    underwritingRiskClass: "Class B (Standard)",
    targetLossRatio: 0.65,
    baseAnnualPremium: 3200
  },
  {
    productID: "PRD-HOME-02",
    productCode: "HOM-EST-PREM",
    productLine: "Homeowners",
    planTier: "Premier Enterprise",
    coverageLimit: 2000000,
    deductibleAmount: 5000,
    underwritingRiskClass: "Class A (Preferred)",
    targetLossRatio: 0.58,
    baseAnnualPremium: 6800
  },
  {
    productID: "PRD-COMM-PROP",
    productCode: "CP-COMM-BLD",
    productLine: "Commercial Property",
    planTier: "Premier Enterprise",
    coverageLimit: 5000000,
    deductibleAmount: 15000,
    underwritingRiskClass: "Class C (Special Hazard)",
    targetLossRatio: 0.60,
    baseAnnualPremium: 18500
  },
  {
    productID: "PRD-COMM-CAS",
    productCode: "CC-GEN-LIAB",
    productLine: "Commercial Casualty",
    planTier: "High-Limit Umbrella",
    coverageLimit: 4000000,
    deductibleAmount: 10000,
    underwritingRiskClass: "Class B (Standard)",
    targetLossRatio: 0.70,
    baseAnnualPremium: 14200
  },
  {
    productID: "PRD-CYBER-01",
    productCode: "CYB-ENT-SHLD",
    productLine: "Cyber Liability",
    planTier: "Premier Enterprise",
    coverageLimit: 10000000,
    deductibleAmount: 25000,
    underwritingRiskClass: "Class C (Special Hazard)",
    targetLossRatio: 0.55,
    baseAnnualPremium: 28000
  },
  {
    productID: "PRD-WC-01",
    productCode: "WC-COMP-SAFE",
    productLine: "Workers Compensation",
    planTier: "Standard",
    coverageLimit: 1500000,
    deductibleAmount: 2500,
    underwritingRiskClass: "Class B (Standard)",
    targetLossRatio: 0.72,
    baseAnnualPremium: 9800
  }
];

export const MOCK_POLICIES: PolicyRecord[] = [
  {
    policyID: "POL-2024-001",
    policyNumber: "PA-NY-90214",
    customerID: "CUST-1001",
    productID: "PRD-AUTO-02",
    productLine: "Personal Auto",
    effectiveDate: "2024-01-15",
    expirationDate: "2025-01-15",
    annualWrittenPremium: 2650,
    earnedPremium: 2210,
    policyStatus: "Active",
    renewalTermCount: 4,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 88
  },
  {
    policyID: "POL-2024-002",
    policyNumber: "HO-FL-83910",
    customerID: "CUST-1002",
    productID: "PRD-HOME-02",
    productLine: "Homeowners",
    effectiveDate: "2024-03-01",
    expirationDate: "2025-03-01",
    annualWrittenPremium: 7200,
    earnedPremium: 5400,
    policyStatus: "Active",
    renewalTermCount: 8,
    distributionChannel: "Agency Network",
    underwritingScore: 92
  },
  {
    policyID: "POL-2024-003",
    policyNumber: "CP-TX-41209",
    customerID: "CUST-1003",
    productID: "PRD-COMM-PROP",
    productLine: "Commercial Property",
    effectiveDate: "2023-11-01",
    expirationDate: "2024-11-01",
    annualWrittenPremium: 19800,
    earnedPremium: 19800,
    policyStatus: "Renewed",
    renewalTermCount: 2,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 79
  },
  {
    policyID: "POL-2024-004",
    policyNumber: "PA-CA-67219",
    customerID: "CUST-1004",
    productID: "PRD-AUTO-01",
    productLine: "Personal Auto",
    effectiveDate: "2024-02-10",
    expirationDate: "2025-02-10",
    annualWrittenPremium: 1750,
    earnedPremium: 1312,
    policyStatus: "Active",
    renewalTermCount: 1,
    distributionChannel: "Direct Digital",
    underwritingScore: 68
  },
  {
    policyID: "POL-2024-005",
    policyNumber: "CYB-CA-11928",
    customerID: "CUST-1009",
    productID: "PRD-CYBER-01",
    productLine: "Cyber Liability",
    effectiveDate: "2024-01-01",
    expirationDate: "2025-01-01",
    annualWrittenPremium: 32000,
    earnedPremium: 26667,
    policyStatus: "Active",
    renewalTermCount: 5,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 95
  },
  {
    policyID: "POL-2024-006",
    policyNumber: "HO-FL-99120",
    customerID: "CUST-1007",
    productID: "PRD-HOME-01",
    productLine: "Homeowners",
    effectiveDate: "2023-08-15",
    expirationDate: "2024-08-15",
    annualWrittenPremium: 3450,
    earnedPremium: 3450,
    policyStatus: "Lapsed",
    renewalTermCount: 2,
    distributionChannel: "Direct Digital",
    underwritingScore: 62
  },
  {
    policyID: "POL-2024-007",
    policyNumber: "WC-IL-44102",
    customerID: "CUST-1005",
    productID: "PRD-WC-01",
    productLine: "Workers Compensation",
    effectiveDate: "2024-04-01",
    expirationDate: "2025-04-01",
    annualWrittenPremium: 10400,
    earnedPremium: 6933,
    policyStatus: "Active",
    renewalTermCount: 3,
    distributionChannel: "Agency Network",
    underwritingScore: 84
  },
  {
    policyID: "POL-2024-008",
    policyNumber: "CC-TX-77319",
    customerID: "CUST-1008",
    productID: "PRD-COMM-CAS",
    productLine: "Commercial Casualty",
    effectiveDate: "2023-12-01",
    expirationDate: "2024-12-01",
    annualWrittenPremium: 15100,
    earnedPremium: 13840,
    policyStatus: "Active",
    renewalTermCount: 1,
    distributionChannel: "Bancassurance",
    underwritingScore: 59
  },
  {
    policyID: "POL-2024-009",
    policyNumber: "HO-NY-32019",
    customerID: "CUST-1001",
    productID: "PRD-HOME-02",
    productLine: "Homeowners",
    effectiveDate: "2024-05-01",
    expirationDate: "2025-05-01",
    annualWrittenPremium: 6900,
    earnedPremium: 4025,
    policyStatus: "Active",
    renewalTermCount: 6,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 90
  },
  {
    policyID: "POL-2024-010",
    policyNumber: "PA-OH-55214",
    customerID: "CUST-1006",
    productID: "PRD-AUTO-02",
    productLine: "Personal Auto",
    effectiveDate: "2023-09-15",
    expirationDate: "2024-09-15",
    annualWrittenPremium: 2380,
    earnedPremium: 2380,
    policyStatus: "Renewed",
    renewalTermCount: 11,
    distributionChannel: "Agency Network",
    underwritingScore: 91
  },
  {
    policyID: "POL-2024-011",
    policyNumber: "CP-WA-88129",
    customerID: "CUST-1011",
    productID: "PRD-COMM-PROP",
    productLine: "Commercial Property",
    effectiveDate: "2024-02-01",
    expirationDate: "2025-02-01",
    annualWrittenPremium: 21500,
    earnedPremium: 16125,
    policyStatus: "Active",
    renewalTermCount: 4,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 86
  },
  {
    policyID: "POL-2024-012",
    policyNumber: "PA-CO-99182",
    customerID: "CUST-1010",
    productID: "PRD-AUTO-01",
    productLine: "Personal Auto",
    effectiveDate: "2024-06-01",
    expirationDate: "2025-06-01",
    annualWrittenPremium: 1680,
    earnedPremium: 840,
    policyStatus: "Active",
    renewalTermCount: 1,
    distributionChannel: "Direct Digital",
    underwritingScore: 73
  },
  {
    policyID: "POL-2024-013",
    policyNumber: "CC-GA-33219",
    customerID: "CUST-1012",
    productID: "PRD-COMM-CAS",
    productLine: "Commercial Casualty",
    effectiveDate: "2023-10-10",
    expirationDate: "2024-10-10",
    annualWrittenPremium: 14800,
    earnedPremium: 14800,
    policyStatus: "Cancelled",
    renewalTermCount: 2,
    distributionChannel: "Agency Network",
    underwritingScore: 61
  },
  {
    policyID: "POL-2024-014",
    policyNumber: "CYB-TX-66102",
    customerID: "CUST-1003",
    productID: "PRD-CYBER-01",
    productLine: "Cyber Liability",
    effectiveDate: "2024-03-15",
    expirationDate: "2025-03-15",
    annualWrittenPremium: 29500,
    earnedPremium: 19667,
    policyStatus: "Active",
    renewalTermCount: 2,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 82
  },
  {
    policyID: "POL-2024-015",
    policyNumber: "HO-CA-22190",
    customerID: "CUST-1009",
    productID: "PRD-HOME-02",
    productLine: "Homeowners",
    effectiveDate: "2024-01-01",
    expirationDate: "2025-01-01",
    annualWrittenPremium: 7400,
    earnedPremium: 6167,
    policyStatus: "Active",
    renewalTermCount: 7,
    distributionChannel: "Broker / Independent Agent",
    underwritingScore: 94
  }
];

export const MOCK_CLAIMS: ClaimRecord[] = [
  {
    claimID: "CLM-2024-101",
    claimNumber: "CLM-NY-0941",
    policyID: "POL-2024-001",
    customerID: "CUST-1001",
    productID: "PRD-AUTO-02",
    incidentDate: "2024-04-12",
    reportedDate: "2024-04-14",
    claimType: "Collision & Impact",
    claimStatus: "Settled",
    incurredAmount: 4850,
    paidAmount: 4350,
    caseReserveAmount: 0,
    adjusterCode: "ADJ-402",
    settlementDays: 14,
    fraudScore: 0.08,
    subrogationPotential: true,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-102",
    claimNumber: "CLM-FL-8819",
    policyID: "POL-2024-002",
    customerID: "CUST-1002",
    productID: "PRD-HOME-02",
    incidentDate: "2024-08-20",
    reportedDate: "2024-08-22",
    claimType: "Hurricane & Windstorm",
    claimStatus: "Open",
    incurredAmount: 38400,
    paidAmount: 15000,
    caseReserveAmount: 23400,
    adjusterCode: "ADJ-109",
    settlementDays: 45,
    fraudScore: 0.15,
    subrogationPotential: false,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-103",
    claimNumber: "CLM-TX-3321",
    policyID: "POL-2024-003",
    customerID: "CUST-1003",
    productID: "PRD-COMM-PROP",
    incidentDate: "2024-02-18",
    reportedDate: "2024-02-19",
    claimType: "Water & Flood Damage",
    claimStatus: "Settled",
    incurredAmount: 28900,
    paidAmount: 28900,
    caseReserveAmount: 0,
    adjusterCode: "ADJ-330",
    settlementDays: 32,
    fraudScore: 0.11,
    subrogationPotential: true,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-104",
    claimNumber: "CLM-CA-7712",
    policyID: "POL-2024-004",
    customerID: "CUST-1004",
    productID: "PRD-AUTO-01",
    incidentDate: "2024-05-11",
    reportedDate: "2024-05-16",
    claimType: "Bodily Injury",
    claimStatus: "Litigated",
    incurredAmount: 64000,
    paidAmount: 12000,
    caseReserveAmount: 52000,
    adjusterCode: "ADJ-512",
    settlementDays: 120,
    fraudScore: 0.74,
    subrogationPotential: false,
    litigationFlag: true
  },
  {
    claimID: "CLM-2024-105",
    claimNumber: "CLM-CA-1109",
    policyID: "POL-2024-005",
    customerID: "CUST-1009",
    productID: "PRD-CYBER-01",
    incidentDate: "2024-06-25",
    reportedDate: "2024-06-26",
    claimType: "Cyber Ransomware & Breach",
    claimStatus: "Open",
    incurredAmount: 185000,
    paidAmount: 65000,
    caseReserveAmount: 120000,
    adjusterCode: "ADJ-901",
    settlementDays: 60,
    fraudScore: 0.19,
    subrogationPotential: false,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-106",
    claimNumber: "CLM-FL-4402",
    policyID: "POL-2024-006",
    customerID: "CUST-1007",
    productID: "PRD-HOME-01",
    incidentDate: "2024-01-08",
    reportedDate: "2024-01-28",
    claimType: "Catastrophic Fire",
    claimStatus: "Under Investigation",
    incurredAmount: 145000,
    paidAmount: 0,
    caseReserveAmount: 145000,
    adjusterCode: "ADJ-881",
    settlementDays: 95,
    fraudScore: 0.89,
    subrogationPotential: false,
    litigationFlag: true
  },
  {
    claimID: "CLM-2024-107",
    claimNumber: "CLM-IL-9011",
    policyID: "POL-2024-007",
    customerID: "CUST-1005",
    productID: "PRD-WC-01",
    incidentDate: "2024-07-02",
    reportedDate: "2024-07-03",
    claimType: "Workplace Injury",
    claimStatus: "Settled",
    incurredAmount: 12400,
    paidAmount: 12400,
    caseReserveAmount: 0,
    adjusterCode: "ADJ-204",
    settlementDays: 28,
    fraudScore: 0.05,
    subrogationPotential: false,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-108",
    claimNumber: "CLM-TX-6690",
    policyID: "POL-2024-008",
    customerID: "CUST-1008",
    productID: "PRD-COMM-CAS",
    incidentDate: "2024-03-14",
    reportedDate: "2024-03-29",
    claimType: "Third-Party Liability",
    claimStatus: "Litigated",
    incurredAmount: 92000,
    paidAmount: 18000,
    caseReserveAmount: 74000,
    adjusterCode: "ADJ-512",
    settlementDays: 140,
    fraudScore: 0.82,
    subrogationPotential: true,
    litigationFlag: true
  },
  {
    claimID: "CLM-2024-109",
    claimNumber: "CLM-NY-5521",
    policyID: "POL-2024-009",
    customerID: "CUST-1001",
    productID: "PRD-HOME-02",
    incidentDate: "2024-07-15",
    reportedDate: "2024-07-16",
    claimType: "Water & Flood Damage",
    claimStatus: "Settled",
    incurredAmount: 7600,
    paidAmount: 7600,
    caseReserveAmount: 0,
    adjusterCode: "ADJ-330",
    settlementDays: 18,
    fraudScore: 0.04,
    subrogationPotential: false,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-110",
    claimNumber: "CLM-OH-1192",
    policyID: "POL-2024-010",
    customerID: "CUST-1006",
    productID: "PRD-AUTO-02",
    incidentDate: "2024-02-04",
    reportedDate: "2024-02-05",
    claimType: "Collision & Impact",
    claimStatus: "Settled",
    incurredAmount: 3400,
    paidAmount: 2900,
    caseReserveAmount: 0,
    adjusterCode: "ADJ-402",
    settlementDays: 12,
    fraudScore: 0.06,
    subrogationPotential: true,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-111",
    claimNumber: "CLM-WA-7729",
    policyID: "POL-2024-011",
    customerID: "CUST-1011",
    productID: "PRD-COMM-PROP",
    incidentDate: "2024-06-19",
    reportedDate: "2024-06-20",
    claimType: "Hurricane & Windstorm",
    claimStatus: "Open",
    incurredAmount: 31200,
    paidAmount: 11000,
    caseReserveAmount: 20200,
    adjusterCode: "ADJ-109",
    settlementDays: 38,
    fraudScore: 0.12,
    subrogationPotential: false,
    litigationFlag: false
  },
  {
    claimID: "CLM-2024-112",
    claimNumber: "CLM-GA-4491",
    policyID: "POL-2024-013",
    customerID: "CUST-1012",
    productID: "PRD-COMM-CAS",
    incidentDate: "2024-04-05",
    reportedDate: "2024-04-20",
    claimType: "Third-Party Liability",
    claimStatus: "Under Investigation",
    incurredAmount: 48000,
    paidAmount: 5000,
    caseReserveAmount: 43000,
    adjusterCode: "ADJ-881",
    settlementDays: 85,
    fraudScore: 0.78,
    subrogationPotential: true,
    litigationFlag: false
  }
];

export const MOCK_LOSS_RESERVES: LossReserveRecord[] = [
  {
    reserveID: "RSV-2024-Q3-01",
    policyID: "POL-2024-001",
    productLine: "Personal Auto",
    valuationQuarter: "2024-Q3",
    caseReserves: 0,
    ibnrReserve: 1200,
    totalIndemnityReserve: 1200,
    reinsuranceRecoverable: 0,
    actuarialConfidenceLevel: 95
  },
  {
    reserveID: "RSV-2024-Q3-02",
    policyID: "POL-2024-002",
    productLine: "Homeowners",
    valuationQuarter: "2024-Q3",
    caseReserves: 23400,
    ibnrReserve: 8500,
    totalIndemnityReserve: 31900,
    reinsuranceRecoverable: 10000,
    actuarialConfidenceLevel: 90
  },
  {
    reserveID: "RSV-2024-Q3-03",
    policyID: "POL-2024-004",
    productLine: "Personal Auto",
    valuationQuarter: "2024-Q3",
    caseReserves: 52000,
    ibnrReserve: 14000,
    totalIndemnityReserve: 66000,
    reinsuranceRecoverable: 20000,
    actuarialConfidenceLevel: 85
  },
  {
    reserveID: "RSV-2024-Q3-04",
    policyID: "POL-2024-005",
    productLine: "Cyber Liability",
    valuationQuarter: "2024-Q3",
    caseReserves: 120000,
    ibnrReserve: 45000,
    totalIndemnityReserve: 165000,
    reinsuranceRecoverable: 75000,
    actuarialConfidenceLevel: 92
  },
  {
    reserveID: "RSV-2024-Q3-05",
    policyID: "POL-2024-006",
    productLine: "Homeowners",
    valuationQuarter: "2024-Q3",
    caseReserves: 145000,
    ibnrReserve: 25000,
    totalIndemnityReserve: 170000,
    reinsuranceRecoverable: 60000,
    actuarialConfidenceLevel: 80
  },
  {
    reserveID: "RSV-2024-Q3-06",
    policyID: "POL-2024-008",
    productLine: "Commercial Casualty",
    valuationQuarter: "2024-Q3",
    caseReserves: 74000,
    ibnrReserve: 32000,
    totalIndemnityReserve: 106000,
    reinsuranceRecoverable: 35000,
    actuarialConfidenceLevel: 88
  }
];

export const SQL_TABLE_SCHEMAS: SqlTableSchema[] = [
  {
    tableName: "dbo.Fact_Claims",
    schema: "dbo",
    description: "Transaction grain table containing all insurance claims, incurred losses, settlement timelines, fraud risk indicators, and legal status.",
    rowCount: MOCK_CLAIMS.length,
    columns: [
      { name: "ClaimID", type: "NVARCHAR(50)", nullable: false, isPrimaryKey: true, description: "Unique surrogate key for insurance claim" },
      { name: "ClaimNumber", type: "NVARCHAR(30)", nullable: false, description: "Business claim reference identifier" },
      { name: "PolicyID", type: "NVARCHAR(50)", nullable: false, isForeignKey: true, foreignReference: "dbo.Fact_Policy.PolicyID", description: "Foreign key to policy under which claim occurred" },
      { name: "CustomerID", type: "NVARCHAR(50)", nullable: false, isForeignKey: true, foreignReference: "dbo.Dim_Customer.CustomerID", description: "Foreign key to claimant / insured customer" },
      { name: "ProductID", type: "NVARCHAR(50)", nullable: false, isForeignKey: true, foreignReference: "dbo.Dim_Product.ProductID", description: "Foreign key to insurance product plan" },
      { name: "IncidentDate", type: "DATE", nullable: false, description: "Date on which peril or incident occurred" },
      { name: "ReportedDate", type: "DATE", nullable: false, description: "Date loss was reported to insurer" },
      { name: "ClaimType", type: "NVARCHAR(100)", nullable: false, description: "Peril taxonomy (Collision, Bodily Injury, Fire, Flood, etc.)" },
      { name: "ClaimStatus", type: "NVARCHAR(50)", nullable: false, description: "Current claim status (Open, Settled, Litigated, etc.)" },
      { name: "IncurredAmount", type: "DECIMAL(18,2)", nullable: false, description: "Total ultimate loss incurred (Paid + Case Reserve)" },
      { name: "PaidAmount", type: "DECIMAL(18,2)", nullable: false, description: "Cumulative indemnity & expense disbursements paid" },
      { name: "CaseReserveAmount", type: "DECIMAL(18,2)", nullable: false, description: "Actuarial case reserve remaining for open liabilities" },
      { name: "AdjusterCode", type: "NVARCHAR(20)", nullable: true, description: "Code of assigned claims handler" },
      { name: "SettlementDays", type: "INT", nullable: false, description: "Cycle time in days from reported date to settlement/current" },
      { name: "FraudScore", type: "DECIMAL(5,2)", nullable: false, description: "Machine learning fraud index (0.00 to 0.99)" },
      { name: "SubrogationPotential", type: "BIT", nullable: false, description: "Indicates whether recovery from 3rd party is viable" },
      { name: "LitigationFlag", type: "BIT", nullable: false, description: "True if attorney representation / legal proceedings active" }
    ]
  },
  {
    tableName: "dbo.Fact_Policy",
    schema: "dbo",
    description: "Policy lifecycle table detailing written & earned premiums, effective terms, renewal counts, and sales distribution channels.",
    rowCount: MOCK_POLICIES.length,
    columns: [
      { name: "PolicyID", type: "NVARCHAR(50)", nullable: false, isPrimaryKey: true, description: "Unique policy surrogate key" },
      { name: "PolicyNumber", type: "NVARCHAR(30)", nullable: false, description: "Contract policy number" },
      { name: "CustomerID", type: "NVARCHAR(50)", nullable: false, isForeignKey: true, foreignReference: "dbo.Dim_Customer.CustomerID", description: "Insured policyholder" },
      { name: "ProductID", type: "NVARCHAR(50)", nullable: false, isForeignKey: true, foreignReference: "dbo.Dim_Product.ProductID", description: "Bound product line" },
      { name: "EffectiveDate", type: "DATE", nullable: false, description: "Coverage inception date" },
      { name: "ExpirationDate", type: "DATE", nullable: false, description: "Policy term expiration date" },
      { name: "AnnualWrittenPremium", type: "DECIMAL(18,2)", nullable: false, description: "Total annualized premium committed by policyholder" },
      { name: "EarnedPremium", type: "DECIMAL(18,2)", nullable: false, description: "Pro-rata earned premium recognized by revenue accounting" },
      { name: "PolicyStatus", type: "NVARCHAR(50)", nullable: false, description: "Active, Renewed, Lapsed, Cancelled" },
      { name: "RenewalTermCount", type: "INT", nullable: false, description: "Number of consecutive renewals" },
      { name: "DistributionChannel", type: "NVARCHAR(100)", nullable: false, description: "Acquisition channel (Broker, Direct Digital, Agency)" },
      { name: "UnderwritingScore", type: "INT", nullable: false, description: "Underwriting quality score (1-100)" }
    ]
  },
  {
    tableName: "dbo.Dim_Customer",
    schema: "dbo",
    description: "Customer demographic dimension storing credit tiers, income brackets, age, geographic attributes, and churn risk propensity.",
    rowCount: MOCK_CUSTOMERS.length,
    columns: [
      { name: "CustomerID", type: "NVARCHAR(50)", nullable: false, isPrimaryKey: true, description: "Primary customer identifier" },
      { name: "CustomerNumber", type: "NVARCHAR(30)", nullable: false, description: "CRM customer account number" },
      { name: "FullName", type: "NVARCHAR(100)", nullable: false, description: "Customer full name" },
      { name: "Age", type: "INT", nullable: false, description: "Age of insured primary" },
      { name: "Gender", type: "NVARCHAR(20)", nullable: false, description: "Gender classification" },
      { name: "State", type: "NVARCHAR(10)", nullable: false, description: "US State code" },
      { name: "City", type: "NVARCHAR(100)", nullable: false, description: "City of residence / risk location" },
      { name: "PostalCode", type: "NVARCHAR(20)", nullable: false, description: "Postal ZIP code" },
      { name: "IncomeBracket", type: "NVARCHAR(50)", nullable: false, description: "Stratified income tier" },
      { name: "AnnualIncome", type: "DECIMAL(18,2)", nullable: false, description: "Verified household annual income" },
      { name: "CreditScore", type: "INT", nullable: false, description: "FICO credit score" },
      { name: "CreditTier", type: "NVARCHAR(50)", nullable: false, description: "Credit rating classification" },
      { name: "MaritalStatus", type: "NVARCHAR(20)", nullable: false, description: "Marital status" },
      { name: "HomeOwnership", type: "NVARCHAR(20)", nullable: false, description: "Own, Rent, or Mortgage" },
      { name: "UrbanDensity", type: "NVARCHAR(50)", nullable: false, description: "Metro, Suburban, or Rural zone" },
      { name: "TenureYears", type: "INT", nullable: false, description: "Years customer has held policies with carrier" },
      { name: "ChurnRiskScore", type: "DECIMAL(5,2)", nullable: false, description: "Predictive model churn probability" }
    ]
  },
  {
    tableName: "dbo.Dim_Product",
    schema: "dbo",
    description: "Insurance product catalog defining lines of business, policy coverage ceilings, standard deductibles, and target loss ratio thresholds.",
    rowCount: MOCK_PRODUCTS.length,
    columns: [
      { name: "ProductID", type: "NVARCHAR(50)", nullable: false, isPrimaryKey: true, description: "Product catalog primary key" },
      { name: "ProductCode", type: "NVARCHAR(30)", nullable: false, description: "Underwriting product tariff code" },
      { name: "ProductLine", type: "NVARCHAR(100)", nullable: false, description: "Line of business (Auto, Home, Cyber, etc.)" },
      { name: "PlanTier", type: "NVARCHAR(50)", nullable: false, description: "Coverage tier (Standard, Preferred, Enterprise)" },
      { name: "CoverageLimit", type: "DECIMAL(18,2)", nullable: false, description: "Maximum policy indemnity coverage limit" },
      { name: "DeductibleAmount", type: "DECIMAL(18,2)", nullable: false, description: "Standard mandatory deductible per occurrence" },
      { name: "UnderwritingRiskClass", type: "NVARCHAR(50)", nullable: false, description: "Underwriting risk hazard class" },
      { name: "TargetLossRatio", type: "DECIMAL(5,2)", nullable: false, description: "Target actuarial loss ratio benchmark" },
      { name: "BaseAnnualPremium", type: "DECIMAL(18,2)", nullable: false, description: "Benchmark annual premium for standard risk" }
    ]
  },
  {
    tableName: "dbo.Fact_LossReserves",
    schema: "dbo",
    description: "Actuarial loss reserve valuations including Case Reserves, Incurred But Not Reported (IBNR), and Reinsurance recovery estimates.",
    rowCount: MOCK_LOSS_RESERVES.length,
    columns: [
      { name: "ReserveID", type: "NVARCHAR(50)", nullable: false, isPrimaryKey: true, description: "Surrogate key for actuarial reserve record" },
      { name: "PolicyID", type: "NVARCHAR(50)", nullable: false, isForeignKey: true, foreignReference: "dbo.Fact_Policy.PolicyID", description: "Associated policy" },
      { name: "ProductLine", type: "NVARCHAR(100)", nullable: false, description: "Line of business" },
      { name: "ValuationQuarter", type: "NVARCHAR(20)", nullable: false, description: "Quarterly actuarial reserve valuation period" },
      { name: "CaseReserves", type: "DECIMAL(18,2)", nullable: false, description: "Specific claims adjuster case reserve" },
      { name: "IBNR_Reserve", type: "DECIMAL(18,2)", nullable: false, description: "Incurred But Not Reported actuarial estimation" },
      { name: "TotalIndemnityReserve", type: "DECIMAL(18,2)", nullable: false, description: "Total liability reserve provision" },
      { name: "ReinsuranceRecoverable", type: "DECIMAL(18,2)", nullable: false, description: "Estimated reinsurance treaty treaty recovery" },
      { name: "ActuarialConfidenceLevel", type: "DECIMAL(5,2)", nullable: false, description: "Confidence level percentage" }
    ]
  }
];

// In-Memory Mutable State Store for Dynamic Data Sources
let activeCustomers = [...MOCK_CUSTOMERS];
let activeProducts = [...MOCK_PRODUCTS];
let activePolicies = [...MOCK_POLICIES];
let activeClaims = [...MOCK_CLAIMS];
let activeLossReserves = [...MOCK_LOSS_RESERVES];

export function getActiveCustomers(): CustomerDemographic[] {
  return activeCustomers;
}

export function getActiveProducts(): InsuranceProduct[] {
  return activeProducts;
}

export function getActivePolicies(): PolicyRecord[] {
  return activePolicies;
}

export function getActiveClaims(): ClaimRecord[] {
  return activeClaims;
}

export function getActiveLossReserves(): LossReserveRecord[] {
  return activeLossReserves;
}

export function importCustomData(
  targetTable: 'claims' | 'policies' | 'customers' | 'products',
  records: any[],
  mode: 'append' | 'replace' = 'append'
): { success: boolean; rowCount: number; message: string } {
  try {
    if (targetTable === 'claims') {
      const valid = records.map((r, i) => ({
        claimID: r.claimID || `CLM-IMP-${Date.now()}-${i}`,
        claimNumber: r.claimNumber || `CLM-${r.state || 'US'}-${1000 + i}`,
        policyID: r.policyID || activePolicies[0]?.policyID || 'POL-2024-001',
        customerID: r.customerID || activeCustomers[0]?.customerID || 'CUST-1001',
        productID: r.productID || activeProducts[0]?.productID || 'PRD-AUTO-01',
        incidentDate: r.incidentDate || new Date().toISOString().split('T')[0],
        reportedDate: r.reportedDate || new Date().toISOString().split('T')[0],
        claimType: r.claimType || 'Collision & Impact',
        claimStatus: r.claimStatus || 'Open',
        incurredAmount: Number(r.incurredAmount || r.IncurredAmount || 15000),
        paidAmount: Number(r.paidAmount || r.PaidAmount || 5000),
        caseReserveAmount: Number(r.caseReserveAmount || r.CaseReserveAmount || 10000),
        adjusterCode: r.adjusterCode || 'ADJ-IMP',
        settlementDays: Number(r.settlementDays || 30),
        fraudScore: Number(r.fraudScore || r.FraudScore || 0.15),
        subrogationPotential: Boolean(r.subrogationPotential),
        litigationFlag: Boolean(r.litigationFlag || r.LitigationFlag)
      }));
      activeClaims = mode === 'replace' ? valid : [...activeClaims, ...valid];
      return { success: true, rowCount: valid.length, message: `Successfully ${mode === 'replace' ? 'replaced' : 'appended'} ${valid.length} claims records.` };
    }

    if (targetTable === 'policies') {
      const valid = records.map((r, i) => ({
        policyID: r.policyID || `POL-IMP-${Date.now()}-${i}`,
        policyNumber: r.policyNumber || `POL-${r.state || 'US'}-${2000 + i}`,
        customerID: r.customerID || activeCustomers[0]?.customerID || 'CUST-1001',
        productID: r.productID || activeProducts[0]?.productID || 'PRD-AUTO-01',
        productLine: r.productLine || 'Personal Auto',
        effectiveDate: r.effectiveDate || '2024-01-01',
        expirationDate: r.expirationDate || '2025-01-01',
        annualWrittenPremium: Number(r.annualWrittenPremium || r.AnnualWrittenPremium || 2500),
        earnedPremium: Number(r.earnedPremium || r.EarnedPremium || 2000),
        policyStatus: r.policyStatus || 'Active',
        renewalTermCount: Number(r.renewalTermCount || 1),
        distributionChannel: r.distributionChannel || 'Direct Digital',
        underwritingScore: Number(r.underwritingScore || 80)
      }));
      activePolicies = mode === 'replace' ? valid : [...activePolicies, ...valid];
      return { success: true, rowCount: valid.length, message: `Successfully ${mode === 'replace' ? 'replaced' : 'appended'} ${valid.length} policy records.` };
    }

    if (targetTable === 'customers') {
      const valid = records.map((r, i) => ({
        customerID: r.customerID || `CUST-IMP-${Date.now()}-${i}`,
        customerNumber: r.customerNumber || `USR-IMP-${3000 + i}`,
        firstName: r.firstName || 'Imported',
        lastName: r.lastName || `Client ${i + 1}`,
        fullName: r.fullName || `${r.firstName || 'Imported'} ${r.lastName || `Client ${i + 1}`}`,
        age: Number(r.age || 40),
        gender: r.gender || 'Female',
        state: r.state || 'CA',
        city: r.city || 'Los Angeles',
        postalCode: r.postalCode || '90001',
        incomeBracket: r.incomeBracket || '$100k-$150k',
        annualIncome: Number(r.annualIncome || 120000),
        creditScore: Number(r.creditScore || 720),
        creditTier: r.creditTier || 'Good (670-739)',
        maritalStatus: r.maritalStatus || 'Married',
        homeOwnership: r.homeOwnership || 'Own',
        urbanDensity: r.urbanDensity || 'Urban Metro',
        tenureYears: Number(r.tenureYears || 5),
        churnRiskScore: Number(r.churnRiskScore || 0.20)
      }));
      activeCustomers = mode === 'replace' ? valid : [...activeCustomers, ...valid];
      return { success: true, rowCount: valid.length, message: `Successfully ${mode === 'replace' ? 'replaced' : 'appended'} ${valid.length} customer records.` };
    }

    return { success: false, rowCount: 0, message: `Unknown table ${targetTable}` };
  } catch (err: any) {
    return { success: false, rowCount: 0, message: err.message || 'Failed to import data' };
  }
}

export function resetDatabaseToDefaults() {
  activeCustomers = [...MOCK_CUSTOMERS];
  activeProducts = [...MOCK_PRODUCTS];
  activePolicies = [...MOCK_POLICIES];
  activeClaims = [...MOCK_CLAIMS];
  activeLossReserves = [...MOCK_LOSS_RESERVES];
}

