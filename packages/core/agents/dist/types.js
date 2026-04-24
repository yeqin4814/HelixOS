/**
 * Agent Domain Types
 *
 * SOLID Principles:
 * - Interface Segregation: Small, focused interfaces
 * - Single Responsibility: Each type serves one purpose
 */
import { SecurityMode } from './nexus-types';
// ============================================================================
// Mock Data Generators (for development)
// ============================================================================
export const QUALITY_SUB_AGENTS = [
    {
        id: 'watchman',
        parentAgentId: 'quality-agent',
        name: 'The Watchman',
        role: 'Data Observability',
        description: 'Lightweight surveillance of table metadata for pipeline health',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.2.0',
        security_mode: SecurityMode.FAST_DISCOVERY,
    },
    {
        id: 'auditor',
        parentAgentId: 'quality-agent',
        name: 'The Auditor',
        role: 'Rules & Metrics',
        description: 'Enforcement of business constraints and KPI tracking',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.1.0',
        security_mode: SecurityMode.BALANCED,
    },
    {
        id: 'investigator',
        parentAgentId: 'quality-agent',
        name: 'The Investigator',
        role: 'ML & Anomaly Detection',
        description: 'Deep unsupervised analysis for unknown quality issues',
        status: 'idle',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '2.0.0',
    },
    {
        id: 'diagnostician',
        parentAgentId: 'quality-agent',
        name: 'The Diagnostician',
        role: 'Root Cause Analysis',
        description: 'Contextualizing issues to speed up resolution',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.5',
    },
    {
        id: 'governor',
        parentAgentId: 'quality-agent',
        name: 'The Governor',
        role: 'Reporting & Orchestration',
        description: 'Managing interface between system and humans/tools',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.3.0',
        security_mode: SecurityMode.ULTRA_SECURE,
    },
];
export const POLICY_SUB_AGENTS = [
    {
        id: 'sentinel',
        parentAgentId: 'policy-agent',
        name: 'The Sentinel',
        role: 'Compliance Monitoring',
        description: 'Continuous surveillance of policy compliance',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.1',
        security_mode: SecurityMode.ULTRA_SECURE,
    },
    {
        id: 'codifier',
        parentAgentId: 'policy-agent',
        name: 'The Codifier',
        role: 'Policy-to-Code Translation',
        description: 'Translating natural language policies to executable rules',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.1.0',
    },
    {
        id: 'enforcer',
        parentAgentId: 'policy-agent',
        name: 'The Enforcer',
        role: 'Automated Enforcement',
        description: 'Real-time policy enforcement and violation response',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.0.1',
    },
    {
        id: 'arbiter',
        parentAgentId: 'policy-agent',
        name: 'The Arbiter',
        role: 'Impact Analysis',
        description: 'Analyzing policy changes and downstream effects',
        status: 'idle',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '0.9.0',
    },
    {
        id: 'steward',
        parentAgentId: 'policy-agent',
        name: 'The Steward',
        role: 'Lifecycle Orchestration',
        description: 'Managing policy lifecycle from drafting to retirement',
        status: 'active',
        lastHeartbeat: new Date(),
        errorCount: 0,
        version: '1.2.0',
    },
];
// Helper to generate status emoji
export function getStatusIndicator(status) {
    const indicators = {
        active: '🟢',
        degraded: '🟡',
        error: '🔴',
        idle: '⚪',
    };
    return indicators[status];
}
//# sourceMappingURL=types.js.map