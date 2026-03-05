"use client"

/**
 * Logic Generator Service
 * Simulates the Analyst Agent's cross-language script synthesis.
 */

export interface AnalyticsScript {
    language: string
    description: string
    code: string
}

export interface Discrepancy {
    id: string
    severity: "low" | "medium" | "high"
    message: string
    suggestion: string
}

export interface ReconciledLogicBundle {
    studyId: string
    primary: AnalyticsScript
    validation: AnalyticsScript
    discrepancies: Discrepancy[]
}

export function generateAnalyticLogic(studyId: string, studyName: string): ReconciledLogicBundle {
    const isMockError = studyName.toLowerCase().includes("bias") || studyName.toLowerCase().includes("error");

    return {
        studyId,
        primary: {
            language: "R (Tidyverse/G-Formula)",
            description: "Target Trial Emulation using IPTW and Marginal Structural Models (MSM).",
            code: `
# Primary Analysis: ${studyName}
library(tidyverse)
library(survival)
library(WeightIt)

# 1. IPTW Weight Generation
weights <- weightit(
  intervention ~ age + gender + baseline_bmi + baseline_map,
  data = study_cohort,
  method = "ps",
  estimand = "ATE"
)

# 2. Causal Model (Cox Proportional Hazards)
fit <- coxph(
  Surv(time_to_event, status) ~ intervention,
  data = study_cohort,
  weights = weights$weights
)

summary(fit)
            `.trim()
        },
        validation: {
            language: "Python (Pandas/Lifelines)",
            description: "Independent validation using IPW and CoxPH regression.",
            code: `
# Validation Analysis: ${studyName}
import pandas as pd
from lifelines import CoxPHFitter
from statsmodels.stats.weightstats import DescrStatsW

# 1. IPW Calculation
# Analyst Note: Propensity score matching on identical baseline covariates
ps_model = LogisticRegression().fit(X, y)
df['ps'] = ps_model.predict_proba(X)[:, 1]
df['weights'] = np.where(df['intervention'] == 1, 1/df['ps'], 1/(1-df['ps']))

# 2. Causal Model
cph = CoxPHFitter()
cph.fit(study_df, duration_col='time_to_event', event_col='status', weights_col='weights')

cph.print_summary()
            `.trim()
        },
        discrepancies: isMockError ? [
            {
                id: "D1",
                severity: "high",
                message: "Covariate Mismatch: 'baseline_map' missing in Python script",
                suggestion: "Add Mean Arterial Pressure (baseline_map) to the Python IPW feature vector to ensure balance parity."
            },
            {
                id: "D2",
                severity: "medium",
                message: "Estimand Heterogeneity: ATE vs. ATT",
                suggestion: "R script utilizes ATE (Average Treatment Effect) while Python defaults to ATT in manual IPW. Standardize to ATE."
            }
        ] : []
    };
}
