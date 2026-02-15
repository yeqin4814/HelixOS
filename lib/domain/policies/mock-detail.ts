import { PolicyDetail, PolicyTimelineEvent } from "./types"

export const MOCK_POLICY_DETAIL: PolicyDetail = {
    id: "POL-001",
    title: "PII Masking Standard",
    description: "All personally identifiable information (emails, SSNs) must be masked in non-production environments to ensure HIPAA and GDPR compliance.",
    content: `## 1. Objective
To protect sensitive patient and provider information across all non-production data environments.

## 2. Requirements
- **Email Masking**: All email addresses must be replaced with the format 'locked_XXXX@helix.com'.
- **SSN Redaction**: Social Security Numbers must be fully redacted (XXX-XX-XXXX).
- **Name Randomization**: Real names must be replaced with library-derived pseudonyms.

## 3. Scope
This policy applies to all 'Clinical' and 'Commercial' data domains in Snowflake and Databricks.`,
    category: "Privacy",
    status: "Active",
    automationLevel: "Automated",
    version: "v1.2",
    owner: "Legal Council (Dr. Alan Smith)",
    updatedAt: "2026-01-15T09:00:00Z",
    lastReviewedAt: "2026-01-10T11:00:00Z",
    approvers: ["Enterprise Data Council", "External Privacy Audit", "CDO Office"],
    rules: [
        {
            platform: "Snowflake",
            code: "ALTER TABLE clinical_trials.results MODIFY COLUMN patient_email SET MASKING POLICY pii_email_mask;",
            language: "SQL",
            syncStatus: "Synced"
        },
        {
            platform: "Databricks",
            code: "CREATE OR REPLACE FUNCTION mask_email(email STRING) RETURN IF(is_member('DataScience'), email, regexp_replace(email, '@.*', '@helix.com'));",
            language: "SQL",
            syncStatus: "Synced"
        }
    ]
}

export const MOCK_TIMELINE_EVENTS: PolicyTimelineEvent[] = [
    {
        id: "TML-001",
        policyId: "POL-001",
        type: "Created",
        description: "Initial draft of PII Masking Standard",
        performedBy: "Sarah Chen (Data Steward)",
        timestamp: "2025-11-20T10:00:00Z"
    },
    {
        id: "TML-002",
        policyId: "POL-001",
        type: "VersionBump",
        description: "UpdatedSSN requirements to match new regulatory guidance",
        performedBy: "Dr. Alan Smith (Legal)",
        timestamp: "2025-12-05T15:30:00Z"
    },
    {
        id: "TML-003",
        policyId: "POL-001",
        type: "Approved",
        description: "Enterprise Data Council formal sign-off",
        performedBy: "Enterprise Data Council",
        timestamp: "2026-01-10T11:00:00Z",
        fromStatus: "Review",
        toStatus: "Active"
    },
    {
        id: "TML-004",
        policyId: "POL-001",
        type: "Updated",
        description: "Codified rule deployed to Snowflake Production",
        performedBy: "System (Automation Agent)",
        timestamp: "2026-01-15T09:00:00Z"
    }
]
