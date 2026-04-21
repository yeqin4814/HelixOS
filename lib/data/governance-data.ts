export interface AuditLog {
    id: string;
    timestamp: string;
    agent: string;
    action: string;
    target: string;
    status: 'Success' | 'Failure' | 'Warning';
    details: string;
}

export const AUDIT_LOG_MOCK: AuditLog[] = [
    {
        id: "AUD-001",
        timestamp: "2 mins ago",
        agent: "Librarian-v2",
        action: "Metadata Ingestion",
        target: "Oncology Master Lab Feed",
        status: "Success",
        details: "Ingested 1,200 new schema mappings."
    },
    {
        id: "AUD-002",
        timestamp: "5 mins ago",
        agent: "Watchman",
        action: "Anomaly Detection",
        target: "Claims Global Normalizer",
        status: "Warning",
        details: "Detected 12% drift in patient demographics."
    },
    {
        id: "AUD-003",
        timestamp: "12 mins ago",
        agent: "Provisioner",
        action: "Access Grant",
        target: "Clinical Trial Core",
        status: "Success",
        details: "Granted read access to user 'dr-smith-oncology'."
    },
    {
        id: "AUD-004",
        timestamp: "1 hour ago",
        agent: "Auditor",
        action: "Policy Audit",
        target: "Commercial Sales Data",
        status: "Failure",
        details: "Unmasked PII detected in 'territory_notes' column."
    }
];
