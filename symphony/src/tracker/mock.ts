import { BaseTrackerClient } from './base';
import { Issue } from '../types/issue';

export class MockTracker extends BaseTrackerClient {
    private issues: Issue[] = [
        {
            id: 'mock-0',
            identifier: 'HELIX-000',
            title: 'Codebase Analysis & Next-Phase Feature Discovery',
            description: 'Audit the existing EASL (Enterprise Agentic Semantic Layer) and platform agent implementations. Propose 3-5 high-impact features for the Clinical & Stakeholder Scaling phase, focusing on Evidence Generation and Payer value.',
            state: 'Todo',
            priority: 0,
            labels: ['discovery', 'strategy'],
            branch_name: 'feature/discovery-phase-2',
            url: 'https://linear.app/mock/issue/HELIX-000',
            blocked_by: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 'mock-1',
            identifier: 'HELIX-A',
            title: 'Clinical Trial Emulation (CTE) Runtime',
            description: 'Implement a functional SQL-driven emulation engine for Time-to-Event (TTE) Blueprints. Replace mock EmulateTargetTrial with actual logic for Kaplan-Meier and Cox queries.',
            state: 'Todo',
            priority: 1,
            labels: ['clinical', 'implementation'],
            branch_name: 'feature/cte-runtime',
            url: 'https://linear.app/mock/issue/HELIX-A',
            blocked_by: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 'mock-2',
            identifier: 'HELIX-B',
            title: 'Payer Value Synthesis (PVS) Agent',
            description: 'Develop an autonomous agent for generating Executive Value Dossiers by mapping RWE study results to Payer Archetypes.',
            state: 'Todo',
            priority: 2,
            labels: ['payer', 'agent'],
            branch_name: 'feature/pvs-agent',
            url: 'https://linear.app/mock/issue/HELIX-B',
            blocked_by: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 'mock-3',
            identifier: 'HELIX-C',
            title: 'Autonomous Compliance & Integrity Monitor (ACIM)',
            description: 'Implement a continuous auditor sub-agent that performs cryptographic verification of clinical narrative outputs for FDA 21 CFR Part 11.',
            state: 'Todo',
            priority: 3,
            labels: ['compliance', 'integrity'],
            branch_name: 'feature/acim-monitor',
            url: 'https://linear.app/mock/issue/HELIX-C',
            blocked_by: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        },
        {
            id: 'mock-4',
            identifier: 'HELIX-D',
            title: 'HCP Behavior Hub (Insights Agent)',
            description: 'Implement an unsupervised clustering module for grouping HCPs by Scientific Engagement Score using LLM-driven k-means simulation.',
            state: 'Todo',
            priority: 4,
            labels: ['hcp', 'insights'],
            branch_name: 'feature/hcp-behavior-hub',
            url: 'https://linear.app/mock/issue/HELIX-D',
            blocked_by: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }
    ];

    async fetchCandidateIssues(): Promise<Issue[]> {
        console.log('[MockTracker] Fetching candidate issues...');
        return this.issues.filter(i => i.state === 'Todo');
    }

    async fetchIssueStatesByIds(ids: string[]): Promise<Issue[]> {
        console.log(`[MockTracker] Fetching states for: ${ids.join(', ')}`);
        return this.issues.filter(i => ids.includes(i.id));
    }
}
