/**
 * Telemetry Service
 * 
 * Provides metrics on agent latency, cost, and execution health.
 */

export interface AgentMetric {
    id: string;
    name: string;
    status: 'Idle' | 'Processing' | 'Cooling' | 'Error';
    avgLatency: number; // ms
    totalTokens: number;
    successRate: number; // percentage
    lastActive: string;
}

export interface TraceLog {
    id: string;
    timestamp: string;
    agentId: string;
    action: string;
    duration: number;
    tokens: number;
    status: 'Success' | 'Failed';
}

export const telemetryService = {
    getAgentMetrics: async (): Promise<AgentMetric[]> => {
        return [
            { id: 'agt-001', name: 'VoltAgent Orchestrator', status: 'Idle', avgLatency: 450, totalTokens: 124500, successRate: 99.8, lastActive: '2m ago' },
            { id: 'agt-002', name: 'Discovery Search Agent', status: 'Processing', avgLatency: 1200, totalTokens: 88400, successRate: 94.2, lastActive: 'Now' },
            { id: 'agt-003', name: 'Identity Provisioner', status: 'Idle', avgLatency: 310, totalTokens: 12000, successRate: 100, lastActive: '15m ago' },
            { id: 'agt-004', name: 'Quality Watchman', status: 'Idle', avgLatency: 890, totalTokens: 45000, successRate: 98.5, lastActive: '1h ago' }
        ];
    },

    getRecentTraces: async (): Promise<TraceLog[]> => {
        return [
            { id: 'trc-1', timestamp: new Date().toISOString(), agentId: 'agt-002', action: 'Vector Search: Oncology', duration: 1150, tokens: 450, status: 'Success' },
            { id: 'trc-2', timestamp: new Date().toISOString(), agentId: 'agt-001', action: 'Intent Routing', duration: 120, tokens: 85, status: 'Success' },
            { id: 'trc-3', timestamp: new Date().toISOString(), agentId: 'agt-004', action: 'Schema Drift Detection', duration: 2400, tokens: 1200, status: 'Failed' },
            { id: 'trc-4', timestamp: new Date().toISOString(), agentId: 'agt-003', action: 'OAuth Handshake', duration: 450, tokens: 20, status: 'Success' }
        ];
    }
};
