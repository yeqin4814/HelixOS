export interface TriageIncident {
    id: string;
    title: string;
    severity: "Sev1" | "Sev2" | "Sev3" | "Info";
    status: "Open" | "Acknowledged" | "Resolved";
    source: "Watchman" | "Sentinel" | "Auditor" | "Broker";
    impactedAssetName: string;
    timestamp: string;
    description?: string;
    rootCause?: string;
    recommendation?: string;
    // Operational Metrics
    metricName?: string;
    metricValue?: string;
    metricThreshold?: string;
    lineageNodeId?: string;
}

export const MOCK_INCIDENTS: TriageIncident[] = [
    {
        id: "TC-901",
        title: "Clinical Sample Attrition Deviation",
        severity: "Sev1",
        status: "Open",
        source: "Watchman",
        impactedAssetName: "Oncology Trial Feed v4",
        timestamp: "2m ago",
        description: "Significant drop in sample volume detected from Eastern European sites.",
        rootCause: "Network interruption at regional data gateway.",
        recommendation: "Activate failover VPN and re-trigger micro-batch ingestion.",
        metricName: "Daily Record Volume",
        metricValue: "1.2k",
        metricThreshold: "> 4.5k",
        lineageNodeId: "src-1"
    },
    {
        id: "TC-902",
        title: "HCP Marketing Segmentation Bias",
        severity: "Sev2",
        status: "Acknowledged",
        source: "Sentinel",
        impactedAssetName: "HCP Engagement Model",
        timestamp: "45m ago",
        description: "Demographic bias detected in automated email outreach segmentation.",
        rootCause: "Training data drift in professional specialty weights.",
        recommendation: "Re-apply fairness constraints and trigger model fallback to v2.4.",
        metricName: "Fairness Index",
        metricValue: "0.82",
        metricThreshold: "> 0.95",
        lineageNodeId: "mod-1"
    },
    {
        id: "TC-903",
        title: "Durable Goods Supply Chain Lag",
        severity: "Sev3",
        status: "Resolved",
        source: "Auditor",
        impactedAssetName: "Global Supply Forecast",
        timestamp: "5h ago",
        description: "Minor latency in receiving APAC shipping telemetry.",
        rootCause: "Cloud provider regional outage (Japan East).",
        recommendation: "Increase cache TTL for shipping schedules until resolution.",
        metricName: "Feed Latency",
        metricValue: "185ms",
        metricThreshold: "< 50ms",
        lineageNodeId: "src-2"
    }
];
