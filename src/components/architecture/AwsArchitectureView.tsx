import React, { useState } from 'react';
import {
  Cloud,
  Download,
  Maximize2,
  X,
  Copy,
  Check,
  Shield,
  Database,
  Server,
  Layers,
  Terminal,
  FileCode
} from 'lucide-react';
import awsArchitectureDiagram from '../../assets/images/aws_deployment_architecture_1797659377629.jpg';

interface AwsServiceRow {
  layer: string;
  awsService: string;
  subnetZone: string;
  sizing: string;
  role: string;
  security: string;
}

const AWS_SERVICE_MAPPINGS: AwsServiceRow[] = [
  {
    layer: 'DNS & Edge',
    awsService: 'Amazon Route 53 + AWS WAF',
    subnetZone: 'Global Edge',
    sizing: 'Managed (Rule Groups)',
    role: 'Custom domain routing, DDoS shielding, SQLi/XSS request filtering',
    security: 'TLS 1.3 · AWS Shield Standard'
  },
  {
    layer: 'Web Frontend',
    awsService: 'Amazon CloudFront + Amazon S3',
    subnetZone: 'Global Edge / Private S3',
    sizing: 'Static Vite SPA Bundle',
    role: 'Serves React Power BI workspace, Agent Mesh UI, and SQL Studio assets',
    security: 'Origin Access Control (OAC) · SSE-KMS'
  },
  {
    layer: 'API Ingress',
    awsService: 'Application Load Balancer (ALB)',
    subnetZone: 'Public Subnets (Multi-AZ)',
    sizing: 'Auto-scaling L7 HTTPS',
    role: 'Terminates TLS and routes /api/* requests to ECS Fargate tasks',
    security: 'ACM Certificate · Security Group SG-ALB'
  },
  {
    layer: 'Backend & Agents',
    awsService: 'Amazon ECS on AWS Fargate',
    subnetZone: 'Private App Subnets (2 AZs)',
    sizing: '2–6 Tasks (1 vCPU, 2 GB)',
    role: 'Hosts Express API and 5-Agent Mesh (Orchestrator, Steward, T-SQL, DAX, Actuarial)',
    security: 'No Public IP · Task IAM Role · NAT Egress'
  },
  {
    layer: 'AI & Secrets',
    awsService: 'AWS Secrets Manager + Gemini API',
    subnetZone: 'Private Endpoint / Egress',
    sizing: 'On-demand HTTPS API',
    role: 'Stores GEMINI_API_KEY and RDS credentials; executes server-side reasoning',
    security: 'Rotation Enabled · KMS CMK · TLS 1.3'
  },
  {
    layer: 'Data Warehouse',
    awsService: 'Amazon RDS for SQL Server',
    subnetZone: 'Private Data Subnets (Multi-AZ)',
    sizing: 'db.r6i.large (Web / Standard)',
    role: 'Runs InsuranceEnterpriseDW (Claims, Policy, Customer, Product, Reserves)',
    security: 'SG-ECS/Gateway Only · Automated Backups'
  },
  {
    layer: 'Query Cache',
    awsService: 'Amazon ElastiCache (Redis)',
    subnetZone: 'Private Data Subnets',
    sizing: 'cache.t4g.medium (Cluster)',
    role: 'Caches repeated DAX schemas, T-SQL results, and agent session context',
    security: 'In-transit TLS · Auth Token'
  },
  {
    layer: 'Data Lake & Files',
    awsService: 'Amazon S3 (Data Bucket)',
    subnetZone: 'Private Data Zone',
    sizing: 'Standard / Intelligent-Tiering',
    role: 'Stores uploaded CSV/JSON datasets, .pbids, .odc, .udl, and .sql seed scripts',
    security: 'Block Public Access · Versioning · KMS'
  },
  {
    layer: 'Power BI Bridge',
    awsService: 'Amazon EC2 (Windows Server)',
    subnetZone: 'BI Connectivity Subnet',
    sizing: 'm6i.large (Gateway Cluster)',
    role: 'Runs Power BI On-Premises Data Gateway for DirectQuery to RDS SQL Server',
    security: 'Outbound HTTPS 443 · Entra ID SSO'
  },
  {
    layer: 'Observability',
    awsService: 'Amazon CloudWatch + AWS X-Ray',
    subnetZone: 'Account-Wide',
    sizing: 'Log Groups + Traces',
    role: 'Captures agent latency, SQL execution timing, alarms, and audit logs',
    security: 'Encrypted Logs · CloudTrail Auditing'
  }
];

const TERRAFORM_SNIPPET = `# main.tf — InsurAgentic BI Core AWS Deployment (Multi-AZ)
terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.40" }
  }
}

provider "aws" {
  region = var.aws_region # e.g., us-east-1
}

# 1. KMS Customer-Managed Key for RDS, S3, and Secrets Manager
resource "aws_kms_key" "insuragentic" {
  description             = "KMS key for InsurAgentic BI encryption at rest"
  enable_key_rotation     = true
  deletion_window_in_days = 14
}

# 2. Private S3 Bucket for CSV/JSON Uploads & Power BI Artifacts (.pbids/.odc)
resource "aws_s3_bucket" "data_lake" {
  bucket = "insuragentic-data-lake-\${var.env}"
}

resource "aws_s3_bucket_public_access_block" "data_lake" {
  bucket                  = aws_s3_bucket.data_lake.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# 3. Secrets Manager for Server-Side Gemini API Key & SQL Credentials
resource "aws_secretsmanager_secret" "gemini_api_key" {
  name       = "insuragentic/\${var.env}/gemini-api-key"
  kms_key_id = aws_kms_key.insuragentic.arn
}

# 4. Amazon RDS for SQL Server (Multi-AZ) — InsuranceEnterpriseDW
resource "aws_db_instance" "sql_server" {
  identifier              = "insuragentic-sql-\${var.env}"
  engine                  = "sqlserver-se"
  engine_version          = "16.00.4125.3.v1" # SQL Server 2022
  instance_class          = var.env == "prod" ? "db.r6i.large" : "db.t3.medium"
  allocated_storage       = 100
  max_allocated_storage   = 500
  multi_az                = var.env == "prod" ? true : false
  storage_encrypted       = true
  kms_key_id              = aws_kms_key.insuragentic.arn
  publicly_accessible     = false
  db_subnet_group_name    = aws_db_subnet_group.private_data.name
  vpc_security_group_ids  = [aws_security_group.rds_sql.id]
  backup_retention_period = 14
  username                = "sqladmin"
  manage_master_user_password = true
}

# 5. Amazon ECS Cluster & Fargate Service (Express API + 5-Agent Mesh)
resource "aws_ecs_cluster" "agent_mesh" {
  name = "insuragentic-mesh-\${var.env}"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "api_agents" {
  family                   = "insuragentic-api"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "1024"
  memory                   = "2048"
  execution_role_arn       = aws_iam_role.ecs_exec.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "insuragentic-server"
      image     = "\${aws_ecr_repository.app.repository_url}:latest"
      essential = true
      portMappings = [{ containerPort = 3000, protocol = "tcp" }]
      secrets = [
        { name = "GEMINI_API_KEY", valueFrom = aws_secretsmanager_secret.gemini_api_key.arn }
      ]
      environment = [
        { name = "SQL_SERVER_HOST", value = aws_db_instance.sql_server.address },
        { name = "SQL_DATABASE",    value = "InsuranceEnterpriseDW" },
        { name = "DATA_BUCKET",     value = aws_s3_bucket.data_lake.bucket }
      ]
    }
  ])
}`;

const COST_ESTIMATES = [
  {
    component: 'Amazon RDS for SQL Server (Standard/Web)',
    devSizing: 'db.t3.medium (Single-AZ, 50 GB)',
    devCost: '$145',
    prodSizing: 'db.r6i.large (Multi-AZ, 200 GB)',
    prodCost: '$920'
  },
  {
    component: 'Amazon ECS on AWS Fargate',
    devSizing: '1 task (0.5 vCPU, 1 GB)',
    devCost: '$22',
    prodSizing: '3 tasks (1 vCPU, 2 GB)',
    prodCost: '$132'
  },
  {
    component: 'EC2 Power BI Data Gateway (Windows)',
    devSizing: 't3.medium (Scheduled hours)',
    devCost: '$38',
    prodSizing: 'm6i.large (24/7 HA pair)',
    prodCost: '$295'
  },
  {
    component: 'Amazon ElastiCache (Redis)',
    devSizing: 'cache.t4g.micro',
    devCost: '$12',
    prodSizing: 'cache.t4g.medium (2 nodes)',
    prodCost: '$98'
  },
  {
    component: 'ALB, NAT Gateway, CloudFront, WAF',
    devSizing: '1 NAT AZ + Basic WAF',
    devCost: '$68',
    prodSizing: '2 NAT AZs + Full WAF Rules',
    prodCost: '$165'
  },
  {
    component: 'S3, KMS, Secrets Manager, CloudWatch',
    devSizing: 'Standard logging & backups',
    devCost: '$18',
    prodSizing: '30-day traces + Versioning',
    prodCost: '$55'
  }
];

export const AwsArchitectureView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'services' | 'terraform' | 'runbook' | 'sizing'>('services');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadDiagram = () => {
    const link = document.createElement('a');
    link.href = awsArchitectureDiagram;
    link.download = 'InsurAgentic_BI_AWS_Cloud_Architecture.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadTerraform = () => {
    const blob = new Blob([TERRAFORM_SNIPPET], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'main.tf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-amber-400 mb-1">
            <Cloud className="w-4 h-4" />
            <span>AWS Cloud Deployment Blueprint</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Production Architecture for AWS Cloud
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Reference Multi-AZ VPC topology deploying the Express backend, 5-agent reasoning mesh, Amazon RDS for SQL Server (<code className="font-mono text-slate-300">InsuranceEnterpriseDW</code>), React Power BI reporting client, and Power BI On-Premises Data Gateway.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsFullscreen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-colors whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Inspect Full Size</span>
          </button>
          <button
            onClick={handleDownloadDiagram}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Diagram</span>
          </button>
        </div>
      </div>

      {/* Primary Architecture Diagram Frame */}
      <section className="rounded-xl border border-slate-800 bg-white overflow-hidden">
        {!imgFailed ? (
          <div className="relative group">
            <img
              src={awsArchitectureDiagram}
              alt="InsurAgentic BI AWS Cloud Deployment Architecture showing Route 53, WAF, CloudFront, S3 React SPA, ALB, ECS Fargate 5-Agent Mesh, Secrets Manager, Gemini API, RDS SQL Server Multi-AZ, ElastiCache Redis, S3 Data Lake, and EC2 Power BI Data Gateway"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              onClick={() => setIsFullscreen(true)}
              className="w-full h-auto max-h-[620px] object-contain mx-auto cursor-zoom-in block bg-white"
            />
          </div>
        ) : (
          <div className="p-12 text-center bg-slate-900 text-slate-400 space-y-2">
            <Cloud className="w-10 h-10 mx-auto text-slate-600" />
            <div className="text-sm font-medium text-slate-200">
              Architecture diagram unavailable
            </div>
            <p className="text-xs text-slate-500">
              Source asset: src/assets/images/aws_deployment_architecture_1797659377629.jpg
            </p>
          </div>
        )}

        <div className="px-4 py-2.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Source asset stored in repository · Multi-AZ VPC Isolation · DirectQuery over TLS 1.3
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            src/assets/images/aws_deployment_architecture_1797659377629.jpg
          </span>
        </div>
      </section>

      {/* Detail Tabs */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
        <div className="flex items-center justify-between px-4 pt-2 border-b border-slate-800 bg-slate-950/60 overflow-x-auto">
          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => setActiveTab('services')}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'services'
                  ? 'border-amber-400 text-amber-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Service Mapping</span>
            </button>

            <button
              onClick={() => setActiveTab('terraform')}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'terraform'
                  ? 'border-amber-400 text-amber-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Terraform Blueprint</span>
            </button>

            <button
              onClick={() => setActiveTab('runbook')}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'runbook'
                  ? 'border-amber-400 text-amber-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Deployment Runbook</span>
            </button>

            <button
              onClick={() => setActiveTab('sizing')}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'sizing'
                  ? 'border-amber-400 text-amber-400 font-semibold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              <span>Sizing & Cost Estimate</span>
            </button>
          </div>
        </div>

        {/* Tab 1: AWS Service Mapping Table */}
        {activeTab === 'services' && (
          <div className="p-4 sm:p-5 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2.5 pr-4 font-medium">Layer</th>
                  <th className="pb-2.5 pr-4 font-medium">AWS Service</th>
                  <th className="pb-2.5 pr-4 font-medium">Network Zone</th>
                  <th className="pb-2.5 pr-4 font-medium">Recommended Sizing</th>
                  <th className="pb-2.5 pr-4 font-medium">Responsibility</th>
                  <th className="pb-2.5 font-medium">Security Posture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {AWS_SERVICE_MAPPINGS.map((row) => (
                  <tr key={row.layer} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4 font-medium text-amber-400 whitespace-nowrap">
                      {row.layer}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-white whitespace-nowrap">
                      {row.awsService}
                    </td>
                    <td className="py-3 pr-4 text-slate-300 whitespace-nowrap">
                      {row.subnetZone}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[11px] text-slate-300 whitespace-nowrap tabular-nums">
                      {row.sizing}
                    </td>
                    <td className="py-3 pr-4 text-slate-300 min-w-[260px] leading-relaxed">
                      {row.role}
                    </td>
                    <td className="py-3 text-slate-400 whitespace-nowrap">
                      {row.security}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Terraform Blueprint */}
        {activeTab === 'terraform' && (
          <div className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                Core Terraform starter provisioning KMS, private S3 data lake, Secrets Manager, Multi-AZ RDS SQL Server 2022, and ECS Fargate.
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(TERRAFORM_SNIPPET, 'tf')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                >
                  {copiedKey === 'tf' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'tf' ? 'Copied' : 'Copy main.tf'}</span>
                </button>
                <button
                  onClick={handleDownloadTerraform}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download main.tf</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 overflow-x-auto max-h-[420px]">
              <pre className="font-mono text-xs text-emerald-300 leading-relaxed">
                {TERRAFORM_SNIPPET}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 3: Deployment Runbook */}
        {activeTab === 'runbook' && (
          <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-amber-400">01. VPC, KMS & Secrets</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Create a Multi-AZ VPC with public (ALB, NAT), private app (ECS Fargate), and private data (RDS, ElastiCache) subnets. Provision the KMS key and store <code className="font-mono text-emerald-300">GEMINI_API_KEY</code> inside AWS Secrets Manager.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-amber-400">02. RDS SQL Server & Schema</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Launch Amazon RDS for SQL Server 2022 inside the private data subnet with <code className="font-mono text-slate-200">publicly_accessible = false</code>. Run the generated DDL seed script via SSM Session Manager or bastion host to initialize <code className="font-mono text-emerald-300">InsuranceEnterpriseDW</code>.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-amber-400">03. Build & Push API Container</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Containerize <code className="font-mono text-slate-200">server.ts</code> with Node 22 and push the image to Amazon ECR. Deploy to ECS Fargate with a task IAM role scoped strictly to Secrets Manager read and S3 data bucket access.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-amber-400">04. Frontend & Edge Delivery</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Run <code className="font-mono text-slate-200">npm run build</code> and upload <code className="font-mono text-slate-200">dist/</code> to a private S3 bucket fronted by Amazon CloudFront with Origin Access Control. Proxy <code className="font-mono text-slate-200">/api/*</code> to the ALB protected by AWS WAF and Route 53.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-amber-400">05. Power BI Data Gateway</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Install the Microsoft Power BI On-Premises Data Gateway on a private Windows EC2 instance. Register the cluster in Power BI Service, allow TCP 1433 from the gateway security group to RDS, and distribute the exported <code className="font-mono text-emerald-300">.pbids</code> file to business analysts.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <Shield className="w-3.5 h-3.5" />
                <span>06. Security Hardening</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Enforce Microsoft Entra ID SSO federation with AWS IAM Identity Center, enable TLS 1.3 end-to-end, turn on RDS automated 14-day snapshots, and configure CloudWatch alarms for agent latency spikes and SQL CPU saturation.
              </p>
            </div>
          </div>
        )}

        {/* Tab 4: Sizing & Monthly Cost Estimates */}
        {activeTab === 'sizing' && (
          <div className="p-4 sm:p-5 space-y-4">
            <p className="text-xs text-slate-400">
              Indicative AWS on-demand monthly estimates for <code className="font-mono text-slate-300">us-east-1</code> (excluding external LLM API token usage and Power BI Pro/Premium user licenses). Reserved Instances or Savings Plans reduce compute and RDS costs by 25%–40%.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 pr-4 font-medium">AWS Component</th>
                    <th className="pb-2.5 pr-4 font-medium">Dev / PoC Configuration</th>
                    <th className="pb-2.5 pr-4 font-medium text-right">Dev / Mo</th>
                    <th className="pb-2.5 pr-4 font-medium">Production Multi-AZ</th>
                    <th className="pb-2.5 font-medium text-right">Prod / Mo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {COST_ESTIMATES.map((item) => (
                    <tr key={item.component} className="hover:bg-slate-800/30">
                      <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">
                        {item.component}
                      </td>
                      <td className="py-3 pr-4 text-slate-300 whitespace-nowrap">
                        {item.devSizing}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-300">
                        {item.devCost}
                      </td>
                      <td className="py-3 pr-4 text-slate-300 whitespace-nowrap">
                        {item.prodSizing}
                      </td>
                      <td className="py-3 text-right font-mono tabular-nums font-semibold text-white">
                        {item.prodCost}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-700 bg-slate-950/60 font-semibold">
                    <td className="py-3 pr-4 text-amber-400" colSpan={2}>
                      Estimated Total Infrastructure (Before Savings Plans)
                    </td>
                    <td className="py-3 pr-4 text-right font-mono tabular-nums text-amber-400">
                      ~$303/mo
                    </td>
                    <td className="py-3 pr-4 text-slate-400 font-normal">
                      High Availability Multi-AZ
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-amber-400">
                      ~$1,665/mo
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span>Note: Switching from SQL Server Standard Edition to SQL Server Web or Express in non-production environments lowers RDS licensing costs significantly.</span>
            </div>
          </div>
        )}
      </section>

      {/* Fullscreen Lightbox Modal */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex flex-col p-4 sm:p-6"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="flex items-center justify-between pb-3 text-white shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm font-semibold">
              InsurAgentic BI — AWS Cloud Deployment Architecture
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadDiagram}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                aria-label="Close fullscreen view"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div
            className="flex-1 overflow-auto flex items-center justify-center bg-white rounded-xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={awsArchitectureDiagram}
              alt="InsurAgentic BI AWS Cloud Deployment Architecture (Full Size)"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
