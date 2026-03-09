import { Orchestrator } from './orchestrator';
import { Issue } from './types/issue';
import { WorkflowDefinition } from './types/workflow';
import { TrackerClient } from './tracker/base';
import { WorkspaceManager } from './workspace';
import { AgentRunner } from './runner';

describe('Orchestrator Integration', () => {
    let orchestrator: Orchestrator;
    let mockTracker: jest.Mocked<TrackerClient>;
    let mockWorkspaceManager: jest.Mocked<WorkspaceManager>;
    let mockAgentRunner: jest.Mocked<AgentRunner>;

    const workflow: WorkflowDefinition = {
        config: {
            poll_interval_ms: 100,
            active_states: ['Todo'],
            terminal_states: ['Done']
        },
        prompt_template: 'Implement {{issue.title}}'
    };

    const issue: Issue = {
        id: '1',
        identifier: 'ABC-123',
        title: 'Test Issue',
        description: 'Desc',
        priority: 1,
        state: 'Todo',
        branch_name: null,
        url: null,
        labels: [],
        blocked_by: [],
        created_at: null,
        updated_at: null
    };

    beforeEach(() => {
        mockTracker = {
            fetchCandidateIssues: jest.fn().mockResolvedValue([issue]),
            fetchIssueStatesByIds: jest.fn().mockResolvedValue([issue])
        };
        mockWorkspaceManager = {
            ensureWorkspace: jest.fn().mockReturnValue('/tmp/workspace'),
            getWorkspacePath: jest.fn(),
            cleanupWorkspace: jest.fn(),
        } as any;
        mockAgentRunner = {
            runAgentAttempt: jest.fn().mockResolvedValue(undefined)
        } as any;

        orchestrator = new Orchestrator(
            workflow,
            mockTracker,
            mockWorkspaceManager,
            mockAgentRunner
        );
    });

    afterEach(() => {
        orchestrator.stop();
    });

    it('should dispatch candidate issues', async () => {
        // We use a small timeout to let the tick run
        await orchestrator.start();

        // Wait for the async dispatch to happen
        await new Promise(resolve => setTimeout(resolve, 150));

        expect(mockTracker.fetchCandidateIssues).toHaveBeenCalled();
        expect(mockAgentRunner.runAgentAttempt).toHaveBeenCalledWith(
            expect.objectContaining({ identifier: 'ABC-123' }),
            '/tmp/workspace',
            'Implement Test Issue',
            expect.any(Function)
        );
    });
});
