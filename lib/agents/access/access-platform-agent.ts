import { accessPlatformOrchestrator } from './access-orchestrator';

/**
 * Access Agent — Platform Adapter (Legacy Compatibility)
 * Delegates to the Microsoft Agent Framework Orchestrator
 */
export const accessPlatformAgent = accessPlatformOrchestrator as any;
