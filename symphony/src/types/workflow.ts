export interface WorkflowDefinition {
    config: WorkflowConfig;
    prompt_template: string;
}

export interface WorkflowConfig {
    tracker?: {
        kind: 'linear';
        project_id?: string;
        team_id?: string;
    };
    poll_interval_ms?: number;
    max_concurrent_agents?: number;
    active_states?: string[];
    terminal_states?: string[];
    workspace_root?: string;
    coding_agent?: {
        executable: string;
        args?: string[];
        timeout_ms?: number;
    };
    hooks?: {
        after_create?: string;
    };
    [key: string]: any;
}
