"use client"

import { useState, useEffect } from "react"
import { ReconciledLogicBundle } from "@/lib/evidence-center/logic-generator"
import { CSRDraft } from "@/packages/core/agents/src/reporting-agent"

export function useEvidenceAnalytics() {
    const [isExecuting, setIsExecuting] = useState(false)
    const [queryResult, setQueryResult] = useState<{ count: number; avg: number } | null>(null)
    const [queryError, setQueryError] = useState<string | null>(null)
    const [isLogicTerminalOpen, setIsLogicTerminalOpen] = useState(false)
    const [activeLogicBundle, setActiveLogicBundle] = useState<ReconciledLogicBundle | null>(null)
    const [csrDraft, setCsrDraft] = useState<CSRDraft | null>(null)
    const [generatedSql, setGeneratedSql] = useState<string | null>(null)

    // INITIAL DEMO DATA (Addressing user complaint: 'all evidence center subpages are empty')
    useEffect(() => {
        const MOCK_CSR: CSRDraft = {
            studyId: "STUDY-NSCLC-01",
            studyTitle: "Real-World Effectiveness of Osimertinib vs. Chemotherapy in EGFR-mutant NSCLC",
            abstract: "A retrospective cohort study evaluating survival outcomes and progression-free survival in patients with advanced NSCLC who received Osimertinib as first-line therapy compared to standard chemotherapy.",
            sections: [
                { id: "s1", title: "Study Design & PICO", content: "The study utilizes a target-trial emulation framework with weighted propensitity score matching to address selection bias. Population includes adults 18+ with T790M+ mutations.", status: "reviewed", citations: ["FDA-RWE-2023", "EMA-NSCLC-04"] },
                { id: "s2", title: "Dataset Feasibility", content: "Initial screening identified 48,200 eligible patients across Flatiron Health and Optum EHR databases. Overlap analysis shows high parity (89%) in clinical descriptors.", status: "locked", citations: ["DS-META-001"] },
                { id: "s3", title: "Analytic Results", content: "Osimertinib showed a significant improvement in Overall Survival (HR 0.64, 95% CI 0.52-0.78). Subgroup analyses by PD-L1 expression consistently favor the intervention.", status: "draft", citations: ["STAT-VAL-92"] }
            ],
            complianceScore: 92,
            digitalSignature: "0x8f23e4...b7692"
        };

        const MOCK_LOGIC: ReconciledLogicBundle = {
            studyId: "STUDY-NSCLC-01",
            primary: {
                language: "R (Tidyverse/G-Formula)",
                description: "Target Trial Emulation using IPTW and Marginal Structural Models (MSM).",
                code: `library(tidyverse)\nlibrary(survival)\nlibrary(WeightIt)\n\n# 1. IPTW Weight Generation\nweights <- weightit(\n  intervention ~ age + gender + baseline_bmi + baseline_map,\n  data = study_cohort,\n  method = "ps",\n  estimand = "ATE"\n)\n\n# 2. Causal Model (Cox Proportional Hazards)\nfit <- coxph(\n  Surv(time_to_event, status) ~ intervention,\n  data = study_cohort,\n  weights = weights$weights\n)`
            },
            validation: {
                language: "Python (Pandas/Lifelines)",
                description: "Independent validation using IPW and CoxPH regression.",
                code: `import pandas as pd\nfrom lifelines import CoxPHFitter\n\n# 1. IPW Calculation\nps_model = LogisticRegression().fit(X, y)\ndf['ps'] = ps_model.predict_proba(X)[:, 1]\ndf['weights'] = np.where(df['intervention'] == 1, 1/df['ps'], 1/(1-df['ps']))\n\n# 2. Causal Model\ncph = CoxPHFitter()\ncph.fit(study_df, duration_col='time_to_event', event_col='status', weights_col='weights')`
            },
            discrepancies: []
        };

        setCsrDraft(MOCK_CSR);
        setActiveLogicBundle(MOCK_LOGIC);
        setGeneratedSql("SELECT * FROM flatiron_nsclc WHERE mutation = 'EGFR+';");
    }, []);

    const runSyntheaQuery = async (studyId: string) => {
        setIsExecuting(true)
        setQueryResult(null)
        setQueryError(null)
        try {
            const res = await fetch('/api/rwe/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    queryId: "prediabetes_patient_condition_counts",
                    studyId
                })
            });
            const data = await res.json();
            if (data.results) {
                setQueryResult({
                    count: data.results.length,
                    avg: data.results.reduce((acc: number, curr: { cond_count: number }) => acc + curr.cond_count, 0) / data.results.length
                })
            } else if (data.error) {
                setQueryError(data.error)
            }
        } catch (e) {
            setQueryError(e instanceof Error ? e.message : "Failed to execute clinical logic")
            console.error("Query failed", e)
        } finally {
            setIsExecuting(false)
        }
    }

    const translatePicoToSql = async (pico: any) => {
        setIsExecuting(true)
        setQueryError(null)
        try {
            const res = await fetch('/api/evidence/analytics/pico-to-sql', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pico, dialect: 'OMOP' })
            });
            const data = await res.json();
            if (data.sql) {
                setGeneratedSql(data.sql)
            } else if (data.error) {
                setQueryError(data.error)
            }
        } catch (e) {
            setQueryError(e instanceof Error ? e.message : "Failed to translate PICO design")
            console.error("Translation failed", e)
        } finally {
            setIsExecuting(false)
        }
    }


    return {
        isExecuting,
        queryResult,
        queryError,
        isLogicTerminalOpen,
        setIsLogicTerminalOpen,
        activeLogicBundle,
        setActiveLogicBundle,
        csrDraft,
        setCsrDraft,
        runSyntheaQuery,
        generatedSql,
        setGeneratedSql,
        translatePicoToSql
    }
}
