import { 
    executeFreshnessCheck, 
    executeVolumeCheck, 
    executeSchemaCheck, 
    executeValidationRule,
    FreshnessCheckInputSchema,
    VolumeCheckInputSchema,
    SchemaCheckInputSchema,
    ValidationRuleInputSchema
} from "@/packages/core/agents/src/tools/quality-tools";
import { z } from 'zod';

/**
 * QualityService
 * 
 * Decoupled service layer for data quality operations.
 * Following SOLID principles: ISP and DIP.
 */
export class QualityService {
    async checkFreshness(tableName: string, expectedIntervalHours: number = 24) {
        return await executeFreshnessCheck({ tableName, expectedIntervalHours });
    }

    async checkVolume(tableName: string, thresholdPercent: number = 20) {
        return await executeVolumeCheck({ tableName, thresholdPercent, lookbackDays: 7 });
    }

    async checkSchema(tableName: string) {
        return await executeSchemaCheck({ tableName, includeTypes: true });
    }

    async runValidation(ruleName: string, tableName: string, sqlCondition: string) {
        return await executeValidationRule({ ruleName, tableName, sqlCondition, sampleSize: 1000 });
    }
}

export const qualityService = new QualityService();
