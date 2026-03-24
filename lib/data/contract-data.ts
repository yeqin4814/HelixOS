export type ContractStatus = "Active" | "Breached" | "Draft" | "Archived"
export type ContractType = "Schema" | "Freshness" | "Volume"

export interface DataContract {
    id: string
    title: string
    producerSystem: string
    consumerSystem: string
    type: ContractType
    status: ContractStatus
    adherenceScore: number // Percentage 0-100
    createdAt: string
    lastValidatedAt: string
    description: string
    thresholds: string[]
}

export const MOCK_CONTRACTS: DataContract[] = [
    {
        id: "CON-9021",
        title: "Marketing CRM Sync Contract",
        producerSystem: "Salesforce CRM",
        consumerSystem: "Marketing Analytics Datamart",
        type: "Freshness",
        status: "Active",
        adherenceScore: 98.5,
        createdAt: "2025-11-12",
        lastValidatedAt: "5 mins ago",
        description: "Ensures marketing data is synced from CRM within 4 hours of entry.",
        thresholds: ["Max delay < 4 hours", "Daily heartbeat expected"]
    },
    {
        id: "CON-9022",
        title: "Sales Transaction Schema Integrity",
        producerSystem: "Global POS System",
        consumerSystem: "Finance Master DB",
        type: "Schema",
        status: "Breached",
        adherenceScore: 82.1,
        createdAt: "2025-08-01",
        lastValidatedAt: "12 mins ago",
        description: "Strict schema enforcement for financial transactions to prevent downstream reporting errors.",
        thresholds: ["No missing columns", "Amount must be Decimal(10,2)", "Store ID must map to valid hierarchy"]
    },
    {
        id: "CON-9023",
        title: "Daily Web Analytics Volume",
        producerSystem: "Snowplow Event Stream",
        consumerSystem: "Customer 360 Platform",
        type: "Volume",
        status: "Active",
        adherenceScore: 99.9,
        createdAt: "2026-01-15",
        lastValidatedAt: "1 hour ago",
        description: "Expects daily event volume to stay within seasonal moving average bands.",
        thresholds: ["Volume > 1.5M events/day", "Anomaly score < 0.8"]
    },
    {
        id: "CON-9024",
        title: "Clinical Trials PII Masking",
        producerSystem: "Clinical Data Hub",
        consumerSystem: "Research Sandbox",
        type: "Schema",
        status: "Active",
        adherenceScore: 100,
        createdAt: "2026-02-01",
        lastValidatedAt: "2 mins ago",
        description: "Ensures no unmasked raw PII/PHI columns are ingested into the open research sandbox.",
        thresholds: ["Masking tags applied to all direct identifiers"]
    },
    {
        id: "CON-9025",
        title: "Inventory Master Data Refresh",
        producerSystem: "SAP ERP",
        consumerSystem: "Supply Chain Dashboard",
        type: "Freshness",
        status: "Breached",
        adherenceScore: 65.0,
        createdAt: "2025-03-22",
        lastValidatedAt: "8 hours ago",
        description: "Continuous inventory updates from ERP to provide real-time stock levels.",
        thresholds: ["Latency < 15 minutes"]
    }
]
