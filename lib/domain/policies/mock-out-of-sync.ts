import { PolicyDetail } from "./types"

export const MOCK_OUT_OF_SYNC_POLICY: PolicyDetail = {
    id: "POL-004",
    title: "PharmaCloud Retention Policy",
    description: "Defines the storage duration for various clinical and commercial datasets across cloud platforms.",
    content: "## 1. Retention Rules\n- Clinical Trials: 25 years\n- Commercial Logs: 7 years\n- Draft Metadata: 1 year",
    category: "Retention",
    status: "Active",
    automationLevel: "Hybrid",
    version: "v2.0",
    owner: "IT Operations",
    updatedAt: "2026-02-01T12:00:00Z",
    lastReviewedAt: "2026-01-20T10:00:00Z",
    approvers: ["CIO Office"],
    rules: [
        {
            platform: "AWS IAM",
            code: "{ \"Statement\": [ { \"Effect\": \"Deny\", \"Action\": \"s3:DeleteObject\", \"Resource\": \"arn:aws:s3:::clinical-data/*\" } ] }",
            language: "Json",
            syncStatus: "OutOfSync"
        }
    ]
}
