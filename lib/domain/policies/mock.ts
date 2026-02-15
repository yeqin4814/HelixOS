import { PolicyMetadata } from "./types"

export const MOCK_POLICIES: PolicyMetadata[] = [
    {
        id: "POL-001",
        title: "PII Masking Standard",
        description: "All personally identifiable information (emails, SSNs) must be masked in non-production environments.",
        category: "Privacy",
        status: "Active",
        automationLevel: "Automated",
        version: "v1.2",
        owner: "Legal Council",
        updatedAt: "2026-01-15T09:00:00Z"
    },
    {
        id: "POL-002",
        title: "Clinical Data Ingestion SLA",
        description: "Clinical trial results must be ingested and processed within 24 hours of availability.",
        category: "Quality",
        status: "Active",
        automationLevel: "Automated",
        version: "v2.0",
        owner: "Clinical Ops",
        updatedAt: "2026-02-01T14:30:00Z"
    },
    {
        id: "POL-003",
        title: "HCP Access Control Rule",
        description: "Access to HCP commercial data is restricted to the Territorial Sales planning team.",
        category: "Security",
        status: "Review",
        automationLevel: "Hybrid",
        version: "v0.9",
        owner: "Commercial Data Office",
        updatedAt: "2026-02-05T11:20:00Z"
    },
    {
        id: "POL-004",
        title: "PharmaCloud Retention Policy",
        description: "All clinical metadata must be preserved for minimum 25 years post-trial completion.",
        category: "Retention",
        status: "Draft",
        automationLevel: "Manual",
        version: "v0.1",
        owner: "Compliance Team",
        updatedAt: "2026-02-06T12:00:00Z"
    },
    {
        id: "POL-005",
        title: "ISO 8601 Date Standard",
        description: "All date fields in the R&D domain must conform to ISO 8601 YYYY-MM-DD format.",
        category: "Quality",
        status: "Active",
        automationLevel: "Automated",
        version: "v1.0",
        owner: "Data Standards Committee",
        updatedAt: "2025-12-10T08:15:00Z"
    }
]
