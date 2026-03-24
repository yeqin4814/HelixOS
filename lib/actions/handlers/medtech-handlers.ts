import { z } from "zod";
import { insightsService } from "../../services/insights-service";
import { saveInsightResultToDB } from "../../insights/insights-db";
import { ActionHandler } from "../types";

export const medtechHandlers: Record<string, ActionHandler> = {
    'AnalyzeDeviceUsability': async (payload: any) => {
        const { 'device-id': deviceId, iteration } = z.object({
            'device-id': z.string().default('DEV-982-S'),
            iteration: z.string().default('sim')
        }).parse(payload);

        const result = await insightsService.analyzeDeviceUsability(deviceId, iteration);

        await saveInsightResultToDB({
            stencilId: "medtech-r&d-usability",
            title: `Device Usability Analysis`,
            status: "completed",
            headline: `Usability Score: ${result.usabilityScore}`,
            summary: result.topGripe,
            metrics: [
                { label: 'Critical Flaws', value: result.criticalFlaws.toString(), trend: 'down' },
                { label: 'Usability Score', value: result.usabilityScore, trend: 'stable' }
            ],
            nextActions: [
                "Review engineering remediation brief",
                "Schedule follow-up simulator session with Part #SP-9 update"
            ]
        });

        return { status: "Success", ...result };
    },
    'SimulateHospitalValue': async (payload: any) => {
        const { 'hospital-id': hospitalId, 'procedure-type': procedure } = z.object({
            'hospital-id': z.string().default('HOSP-202'),
            'procedure-type': z.string().default('tavr')
        }).parse(payload);

        const result = await insightsService.simulateHospitalValue(hospitalId, procedure);

        await saveInsightResultToDB({
            stencilId: "hospital-value-analysis",
            title: `Hospital Value Simulation`,
            status: "completed",
            headline: `Projected Savings: ${result.projectedSavings}`,
            summary: result.vacAlignment,
            metrics: [
                { label: 'Annual Savings', value: result.projectedSavings, trend: 'up' },
                { label: 'LoS Reduction', value: result.losReduction, trend: 'up' }
            ],
            nextActions: [
                "Export VAC executive summary",
                "Schedule presentation with Finance & Nursing heads"
            ]
        });

        return { status: "Success", ...result };
    },
    'PredictDeviceMaintenance': async (payload: any) => {
        const { 'equipment-class': equipmentClass } = z.object({
            'equipment-class': z.string().default('robot')
        }).parse(payload);

        const result = await insightsService.predictDeviceMaintenance(equipmentClass);

        await saveInsightResultToDB({
            stencilId: "predictive-maintenance",
            title: `Predictive Maintenance`,
            status: "completed",
            headline: `Failure Risk: ${result.failureRisk}`,
            summary: result.recommendation,
            metrics: [
                { label: 'Failure Risk', value: result.failureRisk, trend: 'stable' },
                { label: 'Avoided Cost', value: result.downtimeCostAvoided, trend: 'up' }
            ],
            nextActions: [
                "Approve maintenance work order #4492",
                "Synchronize downtime with surgical scheduling system"
            ]
        });

        return { status: "Success", ...result };
    }
};
