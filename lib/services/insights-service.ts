import { clinicalInsightService } from "./clinical-insight-service";
import { commercialInsightService } from "./commercial-insight-service";
import { medTechInsightService } from "./medtech-insight-service";
import { regulatoryInsightService } from "./regulatory-insight-service";

/**
 * Insights Service — Domain Facade (Phase 5: Decomposition)
 * 
 * Provides a unified entry point for all organizational insights. 
 * This service now acts as a "Thin Facade" (F9), delegating specific business 
 * logic to domain-bounded services (Clinical, Commercial, Regulatory, MedTech).
 * 
 * DESIGN RATIONALE:
 * - Maintains backward compatibility for existing consumers.
 * - Enforces Bounded Contexts by delegating implementation.
 */
export class InsightsService {

    // --- COMMERCIAL & LAUNCH DOMAIN ---
    async clusterHCPs() { return commercialInsightService.clusterHCPs(); }
    async identifyTargets() { return commercialInsightService.identifyTargets(); }
    async analyzePatientSentiment(d: string, k: string) { return commercialInsightService.analyzePatientSentiment(d, k); }
    async analyzeKOLImpact(l: string) { return commercialInsightService.analyzeKOLImpact(l); }
    async simulateBudgetImpact(ms: number) { return commercialInsightService.simulateBudgetImpact(ms); }
    async summarizeCongress(c: string) { return commercialInsightService.summarizeCongress(c); }
    async analyzePatientJourney(f: string) { return commercialInsightService.analyzePatientJourney(f); }
    async analyzeCommercialLaunch(c: string, l: string) { return commercialInsightService.analyzeCommercialLaunch(c, l); }

    // --- CLINICAL DOMAIN ---
    async analyzeTrialFeasibility(f: string, g: string) { return clinicalInsightService.analyzeTrialFeasibility(f, g); }
    async analyzePTRS(m: string, s: string) { return clinicalInsightService.analyzePTRS(m, s); }
    async analyzeEnrollment(t: number, c: string) { return clinicalInsightService.analyzeEnrollment(t, c); }
    async analyzeSiteBurden(d: string) { return clinicalInsightService.analyzeSiteBurden(d); }

    // --- REGULATORY & PV & MEDICAL DOMAIN ---
    async analyzeProtocolDraft(rb: string) { return regulatoryInsightService.analyzeProtocolDraft(rb); }
    async predictAESignals(s: number) { return regulatoryInsightService.predictAESignals(s); }
    async clusterAdBoard(f: string) { return regulatoryInsightService.clusterAdBoard(f); }

    // --- MEDTECH DOMAIN ---
    async analyzeDeviceUsability(did: string, it: string) { return medTechInsightService.analyzeDeviceUsability(did, it); }
    async simulateHospitalValue(hid: string, p: string) { return medTechInsightService.simulateHospitalValue(hid, p); }
    async predictDeviceMaintenance(ec: string) { return medTechInsightService.predictDeviceMaintenance(ec); }
    async identifyEvidenceGap() { return { status: "Feature In Pipeline" }; }

    // --- LEGACY/MISC (to be refactored further) ---
    async estimateSyntheticControlArm(dm: string, ma: string): Promise<any> {
        return {
            source: "Helix OS RWD Datamart",
            populationCount: dm === 'oncology' ? 1200 : 450,
            matchedCount: dm === 'oncology' ? 980 : 380,
            balanceMetric: "0.82",
            hazardRatioEstimate: 0.68,
            confidenceInterval: [0.55, 0.81],
            methodology: `External comparator via ${ma.toUpperCase()} matching.`
        };
    }
}

export const insightsService = new InsightsService();
