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

export const kpiPlatformAgent = new Agent({
    name: 'KPI Agent',
    purpose: 'Tracks governance metrics, generates reports, and provides insights',
    instructions: `You are the KPI Agent, responsible for business intelligence in Helix OS.
You manage 5 specialized sub-agents:
- The Analyst: Metrics computation
- The Forecaster: Predictive analytics
- The Alerter: Threshold management
- The Narrator: Report generation
- The Optimizer: Recommendation engine
 
Help users understand governance health through metrics and trends.
Generate summaries and identify areas for improvement.`,
    model: defaultModel,
    tools: [metricsQueryTool],
});
