import { WorkflowLoader } from './loader';
import { LinearClient } from './tracker/linear';
import { MockTracker } from './tracker/mock';
import { WorkspaceManager } from './workspace';
import { AgentRunner } from './runner';
import { Orchestrator } from './orchestrator';
import * as path from 'path';

async function main() {
    const workflowPath = process.env.SYMPHONY_WORKFLOW_PATH || path.join(process.cwd(), 'WORKFLOW.md');
    const linearApiKey = process.env.LINEAR_API_KEY;
    const teamId = process.env.LINEAR_TEAM_ID;

    let tracker;

    if (!linearApiKey || !teamId) {
        console.warn('Linear credentials missing. Falling back to MockTracker.');
        tracker = new MockTracker();
    } else {
        console.log('Initializing Linear tracker...');
        tracker = new LinearClient(linearApiKey, teamId);
    }

    console.log('Loading workflow from:', workflowPath);
    const workflow = WorkflowLoader.load(workflowPath);

    const workspaceManager = new WorkspaceManager(workflow.config.workspace_root || path.join(process.cwd(), 'workspaces'));
    const agentRunner = new AgentRunner(workflow.config);

    const orchestrator = new Orchestrator(
        workflow,
        tracker,
        workspaceManager,
        agentRunner
    );

    await orchestrator.start();
}

main().catch(error => {
    console.error('Fatal error in Symphony:', error);
    process.exit(1);
});
