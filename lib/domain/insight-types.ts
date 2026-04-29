/**
 * Typed return interfaces for all domain insight services.
 *
 * Eliminates `Promise<any>` leakage across the service layer,
 * enabling compile-time shape validation and IDE autocompletion.
 */

// ─── Shared ─────────────────────────────────────────────────

export interface WorkflowStep {
    id: string;
    status: 'pending' | 'in_progress' | 'completed' | 'failed';
    label: string;
    description: string;
}

// ─── Clinical Insight Service ───────────────────────────────

export interface TrialFeasibilityResult {
    totalPatientUniverse: number;
    eligiblePatientsFound: number;
    topSites: Array<{ name: string; score: number; region: string }>;
    recommendation: string;
}

export interface PTRSResult {
    overallPTRS: string;
    ptsComponent: string;
    prsComponent: string;
    keyRisk: string;
    workflow: WorkflowStep[];
}

export interface EnrollmentForecastResult {
    projectionModel: string;
    target: number;
    estimatedTimeline: string;
    siteRisk: string;
    recommendation: string;
}

export interface SiteBurdenResult {
    burdenScore: string;
    complianceRisk: string;
    topDriver: string;
    recommendation: string;
}

// ─── Commercial Insight Service ─────────────────────────────

export interface PatientSentimentResult {
    dataSource: string;
    keyword: string;
    sentimentScore: number;
    keyFinding: string;
    ahaMoment: string;
    recommendation: string;
}

export interface KOLImpactResult {
    correlation: string;
    tierShift: string;
    insightVolume: string;
    recommendation: string;
}

export interface BudgetImpactResult {
    totalPayerPopulation: number;
    treatedPatients: number;
    pmpmImpact: string;
    recommendation: string;
}

export interface CongressSummaryResult {
    abstractsScanned: number;
    paradigmShift: string;
    competitorActivity: string;
    recommendation: string;
}

export interface CommercialLaunchResult {
    competitor: string;
    lookback: string;
    marketUptake: string;
    pricingElasticity: string;
    recommendation: string;
}

export interface PatientJourneyResult {
    funnelStage: string;
    dropOffRate: string;
    criticalGap: string;
    impactOnRevenue: string;
    recommendation: string;
}

// ─── Regulatory Insight Service ─────────────────────────────

export interface ProtocolDraftAnalysisResult {
    flagsDetected: number;
    keyInconsistency: string;
    diversityScore: string;
    recommendation: string;
}

export interface AESignalPredictionResult {
    modelsRun: string;
    signalDetected: string;
    emergingCluster: string;
    recommendation: string;
}

export interface AdBoardClusterResult {
    focus: string;
    keyTheme: string;
    consensusExtract: string;
    recommendation: string;
}

// ─── MedTech Insight Service ────────────────────────────────

export interface DeviceUsabilityResult {
    criticalFlaws: number;
    usabilityScore: string;
    topGripe: string;
    recommendation: string;
    workflow: WorkflowStep[];
}

export interface HospitalValueResult {
    projectedSavings: string;
    losReduction: string;
    vacAlignment: string;
    recommendation: string;
}

export interface DeviceMaintenanceResult {
    failureRisk: string;
    predictedComponent: string;
    downtimeCostAvoided: string;
    recommendation: string;
}
