import * as fs from 'fs';
import * as path from 'path';
import matter from 'gray-matter';
import { WorkflowDefinition, WorkflowConfig } from './types/workflow';

export class WorkflowLoader {
    static load(workflowPath: string): WorkflowDefinition {
        if (!fs.existsSync(workflowPath)) {
            throw new Error(`Workflow file not found at: ${workflowPath}`);
        }

        const fileContent = fs.readFileSync(workflowPath, 'utf8');
        const { data, content } = matter(fileContent);

        const config: WorkflowConfig = {
            poll_interval_ms: data.poll_interval_ms || 30000,
            max_concurrent_agents: data.max_concurrent_agents || 5,
            active_states: data.active_states || ['Todo', 'In Progress'],
            terminal_states: data.terminal_states || ['Done', 'Canceled'],
            workspace_root: data.workspace_root || path.join(process.cwd(), 'workspaces'),
            ...data
        };

        return {
            config,
            prompt_template: content.trim()
        };
    }
}
