import { Issue } from '../types/issue';

export interface TrackerClient {
    fetchCandidateIssues(): Promise<Issue[]>;
    fetchIssueStatesByIds(ids: string[]): Promise<Issue[]>;
}

export abstract class BaseTrackerClient implements TrackerClient {
    abstract fetchCandidateIssues(): Promise<Issue[]>;
    abstract fetchIssueStatesByIds(ids: string[]): Promise<Issue[]>;

    protected normalizeIssue(raw: any): Issue {
        return {
            id: raw.id,
            identifier: raw.identifier || raw.key,
            title: raw.title || raw.summary,
            description: raw.description || null,
            priority: raw.priority || null,
            state: raw.state?.name || raw.state || 'unknown',
            branch_name: raw.branchName || null,
            url: raw.url || null,
            labels: (raw.labels || []).map((l: any) => (typeof l === 'string' ? l : l.name).toLowerCase()),
            blocked_by: (raw.blockedBy || []).map((b: any) => ({
                id: b.id || null,
                identifier: b.identifier || b.key || null,
                state: b.state?.name || b.state || null
            })),
            created_at: raw.createdAt || null,
            updated_at: raw.updatedAt || null
        };
    }
}
