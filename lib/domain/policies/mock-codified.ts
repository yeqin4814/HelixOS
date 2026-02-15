export interface TechnicalRule {
    id: string;
    policyId: string;
    title: string;
    description: string;
    platform: "Snowflake" | "Databricks" | "BigQuery";
    language: "sql" | "python" | "javascript";
    code: string;
    mandateSnippet: string;
    status: "Compliant" | "Non-Compliant" | "Pending";
    lastRun: string;
    dataSources: {
        name: string;
        schema: string;
        type: string;
    }[];
}

export const MOCK_CODIFIED_RULES: TechnicalRule[] = [
    {
        id: "RULE-001",
        policyId: "POL-001",
        title: "PII Masking Enforcement",
        description: "Implements dynamic masking for SSN and Patient Names in Snowflake.",
        platform: "Snowflake",
        language: "sql",
        mandateSnippet: "All Personally Identifiable Information (PII) must be masked at rest... specifically SSN and Patient Names.",
        code: `CREATE OR REPLACE MASKING POLICY ssn_mask AS (val string) 
  RETURNS string ->
    CASE
      WHEN current_role() IN ('GOVERNANCE_ADMIN') THEN val
      ELSE '***-**-' || RIGHT(val, 4)
    END;`,
        status: "Compliant",
        lastRun: "2026-02-06T20:00:00Z",
        dataSources: [
            { name: "PATIENT_MASTER", schema: "RAW_LIFE_SCI", type: "Table" },
            { name: "CLINICAL_TRIAL_RESULTS", schema: "CURATED_R_AND_D", type: "View" }
        ]
    },
    {
        id: "RULE-002",
        policyId: "POL-002",
        title: "Clinical Trial Anonymization",
        description: "Python-based randomization for high-cardinality clinical IDs.",
        platform: "Databricks",
        language: "python",
        mandateSnippet: "Subject IDs must be hashed using a salted SHA-256 algorithm before export.",
        code: `import hashlib
import os

def anonymize_subject_id(subject_id, salt=os.getenv("ENC_SALT")):
    return hashlib.sha256((subject_id + salt).encode()).hexdigest()`,
        status: "Non-Compliant",
        lastRun: "2026-02-06T22:15:00Z",
        dataSources: [
            { name: "TRIAL_SUBJECTS", schema: "RD_WORKSPACE", type: "Silver Delta" }
        ]
    }
];
