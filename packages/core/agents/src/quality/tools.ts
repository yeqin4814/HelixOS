/**
 * Quality Agent — Tools
 * 
 * Tool definitions for the Quality Agent subsystem.
 * Each tool wraps a quality-tools executor with logging.
 */

import { tool } from 'ai';
import { logger } from '../voltagent-config';
import {
    FreshnessCheckInputSchema,
    VolumeCheckInputSchema,
    SchemaCheckInputSchema,
    ValidationRuleInputSchema,
    executeFreshnessCheck,
    executeVolumeCheck,
    executeSchemaCheck,
    executeValidationRule,
} from '../tools/quality-tools';

export const freshnessCheckTool = tool({
    description: 'Check if a table has received recent data based on expected arrival patterns',
    inputSchema: FreshnessCheckInputSchema,
    execute: async (args: any) => {
        logger.info('Running freshness check');
        return executeFreshnessCheck(args);
    },
});

export const volumeCheckTool = tool({
    description: 'Detect row count anomalies by comparing against historical baseline',
    inputSchema: VolumeCheckInputSchema,
    execute: async (args: any) => {
        logger.info('Running volume check');
        return executeVolumeCheck(args);
    },
});

export const schemaCheckTool = tool({
    description: 'Detect schema drift including added/dropped columns and type changes',
    inputSchema: SchemaCheckInputSchema,
    execute: async (args: any) => {
        logger.info('Running schema check');
        return executeSchemaCheck(args);
    },
});

export const validationRuleTool = tool({
    description: 'Execute a business validation rule and report pass/fail statistics',
    inputSchema: ValidationRuleInputSchema,
    execute: async (args: any) => {
        logger.info(`Running validation rule: ${args.ruleName}`);
        return executeValidationRule(args);
    },
});
