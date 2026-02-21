export type MetricSeverity = "critical" | "warning" | "info"

export interface MetricEvent {
    id: string
    timestamp: string
    title: string
    pipeline: string
    severity: MetricSeverity
    metricName: string
    actualValue: string
    thresholdValue: string
    status: "alerting" | "resolved" | "monitoring"
}

export interface CleansingTask {
    id: string
    pipeline: string
    ruleApplied: string
    rowsAffected: number
    status: "completed" | "processing" | "failed"
    timeOfExecution: string
}

export interface HealthScorecard {
    id: string
    pipelineName: string
    healthScore: number // 0-100
    uptime: number // 0-100
    rowsProcessed: string
    trend: "up" | "down" | "flat"
}

export const METRIC_EVENTS: MetricEvent[] = [
    {
        id: "EVT-8921",
        timestamp: "Just now",
        title: "Null Value Spike Detected",
        pipeline: "Customer 360 - Gold",
        severity: "critical",
        metricName: "Null Rate (email_addr)",
        actualValue: "18.4%",
        thresholdValue: "< 5.0%",
        status: "alerting"
    },
    {
        id: "EVT-8920",
        timestamp: "5 mins ago",
        title: "Latency Degradation identified",
        pipeline: "Realtime Clickstream",
        severity: "warning",
        metricName: "P99 Processing Time",
        actualValue: "4.2s",
        thresholdValue: "< 2.0s",
        status: "monitoring"
    },
    {
        id: "EVT-8919",
        timestamp: "12 mins ago",
        title: "Data Type Mismatch Blocked",
        pipeline: "ERP Finance Sync",
        severity: "info",
        metricName: "Schema Validation Drop Rate",
        actualValue: "0.2%",
        thresholdValue: "< 1.0%",
        status: "resolved"
    },
    {
        id: "EVT-8918",
        timestamp: "1 hr ago",
        title: "Duplicate Record Anomalies",
        pipeline: "Salesforce CRM Ingestion",
        severity: "warning",
        metricName: "Duplication Density",
        actualValue: "2.1%",
        thresholdValue: "< 0.5%",
        status: "alerting"
    }
]

export const CLEANSING_TASKS: CleansingTask[] = [
    {
        id: "CLN-001",
        pipeline: "Vendor Address Normalization",
        ruleApplied: "Regex Format / ZipCode Standardize",
        rowsAffected: 14205,
        status: "completed",
        timeOfExecution: "2 mins ago"
    },
    {
        id: "CLN-002",
        pipeline: "CRM Deduplication",
        ruleApplied: "Fuzzy Match (Jaro-Winkler) > 0.92",
        rowsAffected: 894,
        status: "processing",
        timeOfExecution: "In Progress"
    },
    {
        id: "CLN-003",
        pipeline: "IoT Sensor Data Streams",
        ruleApplied: "Outlier Imputation (Z-Score > 3)",
        rowsAffected: 12,
        status: "failed",
        timeOfExecution: "15 mins ago"
    },
    {
        id: "CLN-004",
        pipeline: "Patient Records De-identification",
        ruleApplied: "PII Masking (SSN, MRN)",
        rowsAffected: 45000,
        status: "completed",
        timeOfExecution: "1 hr ago"
    }
]

export const HEALTH_SCORECARDS: HealthScorecard[] = [
    {
        id: "HSC-001",
        pipelineName: "Customer 360 Master",
        healthScore: 98.4,
        uptime: 99.9,
        rowsProcessed: "1.2B",
        trend: "up"
    },
    {
        id: "HSC-002",
        pipelineName: "Financial Transactions Ledger",
        healthScore: 99.9,
        uptime: 100,
        rowsProcessed: "850M",
        trend: "flat"
    },
    {
        id: "HSC-003",
        pipelineName: "Marketing Clickstream",
        healthScore: 84.2,
        uptime: 98.2,
        rowsProcessed: "4.5B",
        trend: "down"
    },
    {
        id: "HSC-004",
        pipelineName: "HR Workday Export",
        healthScore: 92.1,
        uptime: 99.5,
        rowsProcessed: "150K",
        trend: "up"
    }
]
