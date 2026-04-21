/**
 * Search Agent — Sub-Agents (Orchestrators)
 */

import { z } from 'zod';
import { defaultModel, fastModel, logger } from '../voltagent-config';
import { createSemanticSubAgent } from '../semantic-agent-base';

// =============================================================================
// 1. The Crawler — Data Discovery
// =============================================================================

export const crawlerAgent = createSemanticSubAgent({
    name: 'The Crawler',
    purpose: 'Systematic discovery of new data assets and metadata',
    instructions: `You are The Crawler for Helix OS. Discover new data assets and metadata systematically.`,
    model: fastModel,
});

// =============================================================================
// 2. The Indexer — Performance Optimization
// =============================================================================

export const indexerAgent = createSemanticSubAgent({
    name: 'The Indexer',
    purpose: 'Optimizing search performance and vector indexing',
    instructions: `You are The Indexer for Helix OS. Optimize search performance and update vector indexes for high-performance retrieval.`,
    model: fastModel,
});

// =============================================================================
// 3. The Semanticist — Meaning Extraction
// =============================================================================

export const semanticistAgent = createSemanticSubAgent({
    name: 'The Semanticist',
    purpose: 'Extracting semantic meaning from unstructured metadata',
    instructions: `You are The Semanticist for Helix OS.
Analyze metadata context and extract key semantic tags.`,
    model: defaultModel,
});
