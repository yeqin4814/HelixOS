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
    async analyzePatientSentiment(d, k) { return commercialInsightService.analyzePatientSentiment(d, k); }
    async analyzeKOLImpact(l) { return commercialInsightService.analyzeKOLImpact(l); }
    async simulateBudgetImpact(ms) { return commercialInsightService.simulateBudgetImpact(ms); }
    async summarizeCongress(c) { return commercialInsightService.summarizeCongress(c); }
    async analyzePatientJourney(f) { return commercialInsightService.analyzePatientJourney(f); }
    async analyzeCommercialLaunch(c, l) { return commercialInsightService.analyzeCommercialLaunch(c, l); }
    // --- CLINICAL DOMAIN ---
    async analyzeTrialFeasibility(f, g) { return clinicalInsightService.analyzeTrialFeasibility(f, g); }
    async analyzePTRS(m, s) { return clinicalInsightService.analyzePTRS(m, s); }
    async analyzeEnrollment(t, c) { return clinicalInsightService.analyzeEnrollment(t, c); }
    async analyzeSiteBurden(d) { return clinicalInsightService.analyzeSiteBurden(d); }
    // --- REGULATORY & PV & MEDICAL DOMAIN ---
    async analyzeProtocolDraft(rb) { return regulatoryInsightService.analyzeProtocolDraft(rb); }
    async predictAESignals(s) { return regulatoryInsightService.predictAESignals(s); }
    async clusterAdBoard(f) { return regulatoryInsightService.clusterAdBoard(f); }
    // --- MEDTECH DOMAIN ---
    async analyzeDeviceUsability(did, it) { return medTechInsightService.analyzeDeviceUsability(did, it); }
    async simulateHospitalValue(hid, p) { return medTechInsightService.simulateHospitalValue(hid, p); }
    async predictDeviceMaintenance(ec) { return medTechInsightService.predictDeviceMaintenance(ec); }
    async identifyEvidenceGap() { return { status: "Feature In Pipeline" }; }
    // --- LEGACY/MISC (to be refactored further) ---
    async estimateSyntheticControlArm(dm, ma) {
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
//# sourceMappingURL=insights-service.js.map