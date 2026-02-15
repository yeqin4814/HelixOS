/**
 * Quality Agent — Tools
 * 
 * Tool definitions for the Quality Agent subsystem.
 * Each tool wraps a quality-tools executor with logging.
 */

import { tool } from '@voltagent/core';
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
    name: 'freshness_check',
    description: 'Check if a table has received recent data based on expected arrival patterns',
    parameters: FreshnessCheckInputSchema,
    execute: async (args) => {
        logger.info('Running freshness check');
        return executeFreshnessCheck(args);
    },
});

export const volumeCheckTool = tool({
    name: 'volume_check',
    description: 'Detect row count anomalies by comparing against historical baseline',
    parameters: VolumeCheckInputSchema,
    execute: async (args) => {
        logger.info('Running volume check');
        return executeVolumeCheck(args);
    },
});

export const schemaCheckTool = tool({
    name: 'schema_check',
    description: 'Detect schema drift including added/dropped columns and type changes',
    parameters: SchemaCheckInputSchema,
    execute: async (args) => {
        logger.info('Running schema check');
        return executeSchemaCheck(args);
    },
});

export const validationRuleTool = tool({
    name: 'run_validation_rule',
    description: 'Execute a business validation rule and report pass/fail statistics',
    parameters: ValidationRuleInputSchema,
    execute: async (args) => {
        logger.info(`Running validation rule: ${args.ruleName}`);
        return executeValidationRule(args);
    },
});
