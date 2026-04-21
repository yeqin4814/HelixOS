export interface MetricEvent {
    id: string;
    title: string;
    severity: "critical" | "warning" | "info";
    status: "alerting" | "monitoring" | "resolved";
    actualValue: string;
    thresholdValue: string;
    pipeline: string;
    timestamp: string;
    description?: string;
}

export const METRIC_EVENTS: MetricEvent[] = [
    {
        id: "OBS-001",
        title: "Clinical Feed Latency Spike",
        severity: "critical",
        status: "alerting",
        actualValue: "18.4m",
        thresholdValue: "< 5m",
        pipeline: "EMR-Ingest-Onc",
        timestamp: "42s ago",
        description: "Delayed processing of patient records from North-East clinic cluster."
    },
    {
        id: "OBS-002",
        title: "Model Drift Score High",
        severity: "warning",
        status: "monitoring",
        actualValue: "0.14",
        thresholdValue: "< 0.10",
        pipeline: "Recruit-AI-v4",
        timestamp: "12m ago",
        description: "Statistical drift detected in patient outcome prediction distribution."
    },
    {
        id: "OBS-003",
        title: "Schema Compliance Warning",
        severity: "info",
        status: "resolved",
        actualValue: "99.2%",
        thresholdValue: "100%",
        pipeline: "Claims-IQVIA-S3",
        timestamp: "45m ago",
        description: "Minor schema deviation in non-critical field 'ProviderSuffix' detected and auto-mapped."
    },
    {
        id: "OBS-004",
        title: "API Throughput Limit Near",
        severity: "warning",
        status: "monitoring",
        actualValue: "8.2k rps",
        thresholdValue: "10k rps",
        pipeline: "Discovery-Nexus-MCP",
        timestamp: "3m ago",
        description: "Approaching rate limit for the primary research knowledge graph API."
    }
];


export interface CleansingTask {
    id: string;
    pipeline: string;
    ruleApplied: string;
    status: "pending" | "processing" | "completed" | "failed";
    rowsAffected: number;
    timeOfExecution: string;
}

export const CLEANSING_TASKS: CleansingTask[] = [
    {
        id: "CLE-01",
        pipeline: "EMR_ONCOLOGY_L1",
        ruleApplied: "Fuzzy Provider Mapping",
        status: "processing",
        rowsAffected: 14205,
        timeOfExecution: "2m ago"
    },
    {
        id: "CLE-02",
        pipeline: "CLAIMS_V3_CLEANSE",
        ruleApplied: "ICD-10 Validator",
        status: "pending",
        rowsAffected: 89000,
        timeOfExecution: "Pending"
    },
    {
        id: "CLE-03",
        pipeline: "PATIENT_CONSENT_SYNC",
        ruleApplied: "Duplicate Resolver",
        status: "completed",
        rowsAffected: 452,
        timeOfExecution: "1h ago"
    }
];

export interface HealthScorecard {
    id: string;
    asset: string;
    pipelineName: string;
    healthScore: number;
    trend: "up" | "down" | "stable";
    type: "Dataset" | "Pipeline" | "Model";
    uptime: string;
    rowsProcessed: string;
}

export const HEALTH_SCORECARDS: HealthScorecard[] = [
    {
        id: "HSC-01",
        asset: "Clinical Trial Core",
        pipelineName: "CORE_INGESTION_v2",
        healthScore: 98,
        trend: "up",
        type: "Dataset",
        uptime: "99.98%",
        rowsProcessed: "1.2M"
    },
    {
        id: "HSC-02",
        asset: "Claims Daily ETL",
        pipelineName: "CLAIMS_TRANSFORM_L2",
        healthScore: 84,
        trend: "down",
        type: "Pipeline",
        uptime: "94.5%",
        rowsProcessed: "12B"
    },
    {
        id: "HSC-03",
        asset: "Oncology Predictor",
        pipelineName: "MODEL_INFERENCE_v4",
        healthScore: 92,
        trend: "stable",
        type: "Model",
        uptime: "100%",
        rowsProcessed: "450k"
    }
];

