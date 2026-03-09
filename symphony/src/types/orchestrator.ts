import { Issue } from './issue';

export interface OrchestratorState {
    poll_interval_ms: number;
    max_concurrent_agents: number;
    running: Record<string, RunningEntry>;
    claimed: Set<string>;
    retry_attempts: Record<string, RetryEntry>;
    completed: Set<string>;
    codex_totals: CodexTotals;
    codex_rate_limits: any | null;
}

export interface RunningEntry {
    worker_handle: any; // Subprocess or worker reference
    identifier: string;
    issue: Issue;
    session_id: string | null;
    codex_app_server_pid: number | null;
    last_codex_message: string | null;
    last_codex_event: string | null;
    last_codex_timestamp: string | null;
    codex_input_tokens: number;
    codex_output_tokens: number;
    codex_total_tokens: number;
    retry_attempt: number | null;
    started_at: string;
}

export interface RetryEntry {
    issue_id: string;
    identifier: string;
    attempt: number;
    due_at_ms: number;
    error: string | null;
}

export interface CodexTotals {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
    seconds_running: number;
}
