import { Issue } from './types/issue';
import { WorkflowDefinition, WorkflowConfig } from './types/workflow';
import { OrchestratorState, RunningEntry, RetryEntry } from './types/orchestrator';
import { TrackerClient } from './tracker/base';
import { WorkspaceManager } from './workspace';
import { AgentRunner, AgentEvent } from './runner';
import { loopArbiter } from '../../lib/agents/semantic/loop-arbiter';

export class Orchestrator {
    private state: OrchestratorState;
    private workflow: WorkflowDefinition;
    private tracker: TrackerClient;
    private workspaceManager: WorkspaceManager;
    private agentRunner: AgentRunner;
    private timerHandle: any = null;

    constructor(
        workflow: WorkflowDefinition,
        tracker: TrackerClient,
        workspaceManager: WorkspaceManager,
        agentRunner: AgentRunner
    ) {
        this.workflow = workflow;
        this.tracker = tracker;
        this.workspaceManager = workspaceManager;
        this.agentRunner = agentRunner;

        this.state = {
            poll_interval_ms: workflow.config.poll_interval_ms || 30000,
            max_concurrent_agents: workflow.config.max_concurrent_agents || 5,
            running: {},
            claimed: new Set(),
            retry_attempts: {},
            completed: new Set(),
            codex_totals: { input_tokens: 0, output_tokens: 0, total_tokens: 0, seconds_running: 0 },
            codex_rate_limits: null
        };
    }

    async start(): Promise<void> {
        console.log('Symphony Orchestrator starting... Initializing Team Brain.');
        await loopArbiter.initializeTeam();
        this.tick();
    }

    stop(): void {
        if (this.timerHandle) {
            clearTimeout(this.timerHandle);
            this.timerHandle = null;
        }
    }

    private async tick(): Promise<void> {
        try {
            await this.reconcileRunningIssues();

            const issues = await this.tracker.fetchCandidateIssues();
            const candidates = this.sortForDispatch(issues);

            for (const issue of candidates) {
                if (this.noAvailableSlots()) break;
                if (this.shouldDispatch(issue)) {
                    await this.dispatchIssue(issue);
                }
            }
        } catch (error) {
            console.error('Error in orchestrator tick:', error);
        } finally {
            this.timerHandle = setTimeout(() => this.tick(), this.state.poll_interval_ms);
        }
    }

    private sortForDispatch(issues: Issue[]): Issue[] {
        return [...issues].sort((a, b) => (a.priority || 99) - (b.priority || 99));
    }

    private noAvailableSlots(): boolean {
        return Object.keys(this.state.running).length >= this.state.max_concurrent_agents;
    }

    private shouldDispatch(issue: Issue): boolean {
        if (this.state.claimed.has(issue.id)) return false;
        const activeStates = this.workflow.config.active_states || [];
        return activeStates.some(s => s.toLowerCase() === issue.state.toLowerCase());
    }

    private async dispatchIssue(issue: Issue): Promise<void> {
        console.log(`Dispatching issue: ${issue.identifier}`);
        const workspacePath = this.workspaceManager.ensureWorkspace(issue.identifier);
        
        // Generate a stable session ID for the Unified Brain Loop
        const sessionId = `sys-${issue.identifier}-${Date.now()}`;
        
        // Seed the mission in the Collective Brain
        await loopArbiter.seedMission(
            issue.identifier, 
            issue.title, 
            issue.description || '', 
            sessionId
        );

        const prompt = this.renderPrompt(issue);

        this.state.claimed.add(issue.id);

        // In a real implementation, this would be a real subprocess or worker
        const promise = this.agentRunner.runAgentAttempt(
            issue,
            workspacePath,
            prompt,
            (event) => this.handleAgentEvent(issue.id, event)
        ).then(() => {
            this.completeIssue(issue.id);
        }).catch((err) => {
            this.failIssue(issue.id, err.message);
        });

        this.state.running[issue.id] = {
            worker_handle: promise,
            identifier: issue.identifier,
            issue,
            session_id: sessionId,
            codex_app_server_pid: null,
            last_codex_message: null,
            last_codex_event: null,
            last_codex_timestamp: null,
            codex_input_tokens: 0,
            codex_output_tokens: 0,
            codex_total_tokens: 0,
            retry_attempt: 0,
            started_at: new Date().toISOString()
        };
    }

    private async reconcileRunningIssues(): Promise<void> {
        const runningIds = Object.keys(this.state.running);
        if (runningIds.length === 0) return;

        const refreshed = await this.tracker.fetchIssueStatesByIds(runningIds);
        const terminalStates = (this.workflow.config.terminal_states || []).map(s => s.toLowerCase());

        for (const issue of refreshed) {
            if (terminalStates.includes(issue.state.toLowerCase())) {
                console.log(`Issue ${issue.identifier} reached terminal state ${issue.state}. Terminating worker.`);
                this.terminateRunningIssue(issue.id);
            }
        }
    }

    private terminateRunningIssue(issueId: string): void {
        const entry = this.state.running[issueId];
        if (entry) {
            // In a real implementation, we'd kill the subprocess here
            delete this.state.running[issueId];
            this.state.claimed.delete(issueId);
        }
    }

    private async completeIssue(issueId: string): Promise<void> {
        console.log(`Issue completed: ${issueId}`);
        const entry = this.state.running[issueId];
        
        if (entry) {
            // Record the Review Turn for David (Automated Review)
            await loopArbiter.recordDeveloperTurn(
                'David', 
                entry.identifier, 
                [], 
                `Review completed successfully for task ${entry.identifier}. PR state pushed to Brain.`
            );
        }

        delete this.state.running[issueId];
        this.state.completed.add(issueId);
    }

    private failIssue(issueId: string, error: string): void {
        console.error(`Issue failed: ${issueId}, error: ${error}`);
        delete this.state.running[issueId];
        this.state.claimed.delete(issueId);
        // TODO: Implement retry logic
    }

    private handleAgentEvent(issueId: string, event: AgentEvent): void {
        const entry = this.state.running[issueId];
        if (entry) {
            entry.last_codex_event = event.type;
            entry.last_codex_timestamp = event.timestamp;
            // Update token counts if available in payload
        }
    }

    private renderPrompt(issue: Issue): string {
        return this.workflow.prompt_template
            .replace('{{issue.id}}', issue.id)
            .replace('{{issue.identifier}}', issue.identifier)
            .replace('{{issue.title}}', issue.title)
            .replace('{{issue.description}}', issue.description || '');
    }
}
