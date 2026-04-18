/**
 * KPI Agent — Platform Agent
 * 
 * Tracks governance metrics, generates reports, and provides insights.
 */

import { Agent, tool } from '@voltagent/core';
import { z } from 'zod';
import { defaultModel } from '../voltagent-config';

export const metricsQueryTool = tool({
    name: 'query_metrics',
    description: 'Query governance KPIs and metrics',
    parameters: z.object({
        metricType: z.enum(['quality', 'policy', 'access', 'usage']).describe('Type of metric'),
        dimension: z.string().optional().describe('Breakdown dimension (domain, team, asset)'),
        timeRange: z.enum(['24h', '7d', '30d', '90d']).default('7d'),
    }),
    execute: async (args) => {
        return {
            metricType: args.metricType,
            timeRange: args.timeRange,
            value: 94.5,
            trend: 'improving',
            previousValue: 92.1,
            changePercent: 2.6,
        };
    },
});

import { kpiPlatformOrchestrator } from './kpi-orchestrator';

export const kpiPlatformAgent = kpiPlatformOrchestrator as any;
