"use client"

/**
 * Policy Center Domain Model
 * Adhering to SOLID principles: Single Responsibility & Value Objects
 */

export type PolicyStatus = "Draft" | "Review" | "Active" | "Retired"
export type AutomationLevel = "Automated" | "Hybrid" | "Manual"
export type RequirementCategory = "Privacy" | "Security" | "Quality" | "Retention" | "Contractual"

export interface PolicyMetadata {
    id: string
    title: string
    description: string
    status: PolicyStatus
    category: RequirementCategory
    automationLevel: AutomationLevel
    version: string
    owner: string
    updatedAt: string
}

export interface PolicyTimelineEvent {
    id: string
    policyId: string
    type: "Created" | "Updated" | "Approved" | "Retired" | "VersionBump"
    description: string
    performedBy: string
    timestamp: string
    fromStatus?: PolicyStatus
    toStatus?: PolicyStatus
}

export interface CodifiedRule {
    platform: "Snowflake" | "Databricks" | "AWS IAM" | "Azure"
    code: string
    language: "SQL" | "Python" | "Regex" | "Json"
    syncStatus: "Synced" | "OutOfSync" | "NotLinked"
}

export interface PolicyDetail extends PolicyMetadata {
    content: string
    rules?: CodifiedRule[]
    approvers: string[]
    lastReviewedAt: string
}

// Value Object Helpers (SOLID)
export class PolicyId {
    constructor(public readonly value: string) {
        if (!value.startsWith("POL-")) {
            throw new Error("Invalid Policy ID format")
        }
    }
}
