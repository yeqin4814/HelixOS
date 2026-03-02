/**
 * KPI Agent — Sub-Agents (Orchestrators)
 */

import { z } from 'zod';
import { defaultModel, fastModel, logger } from '../voltagent-config';
import { createSemanticSubAgent } from '../semantic-agent-base';

// =============================================================================
// 1. The Calculator — Metric Aggregation
// =============================================================================

export const calculatorAgent = createSemanticSubAgent({
    name: 'The Calculator',
    purpose: 'Real-time aggregation of complex governance metrics',
    instructions: `You are The Calculator for Helix OS. Aggregate complex governance metrics in real time.`,
    model: fastModel,
});

// =============================================================================
// 2. The Forecaster — Trend Analysis
// =============================================================================

export const forecasterAgent = createSemanticSubAgent({
    name: 'The Forecaster',
    purpose: 'Predictive modeling for dataset growth and cost',
    instructions: `You are The Forecaster for Helix OS.
Provide a simulated prediction for storage costs and data volume.`,
    model: defaultModel,
});

// =============================================================================
// 3. The Alerter — Threshold Monitoring
// =============================================================================

export const alerterAgent = createSemanticSubAgent({
    name: 'The Alerter',
    purpose: 'Intelligent alerting based on threshold violations',
    instructions: `You are The Alerter for Helix OS.
Monitor thresholds and intelligently alert based on active breaches.`,
    model: fastModel,
});
