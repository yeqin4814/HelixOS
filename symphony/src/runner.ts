import { spawn, ChildProcess } from 'child_process';
import { Issue } from './types/issue';
import { WorkflowConfig } from './types/workflow';

export interface AgentEvent {
    type: string;
    payload: any;
    timestamp: string;
}

export class AgentRunner {
    constructor(private config: WorkflowConfig) { }

    runAgentAttempt(
        issue: Issue,
        workspacePath: string,
        prompt: string,
        onEvent: (event: AgentEvent) => void
    ): Promise<void> {
        return new Promise((resolve, reject) => {
            const executable = this.config.coding_agent?.executable || 'npx';
            const args = this.config.coding_agent?.args || ['antigravity', 'run'];

            const child = spawn(executable, args, {
                cwd: workspacePath,
                env: {
                    ...process.env,
                    SYMPHONY_ISSUE_ID: issue.id,
                    SYMPHONY_ISSUE_IDENTIFIER: issue.identifier,
                    SYMPHONY_PROMPT: prompt
                },
                stdio: ['pipe', 'pipe', 'pipe']
            });

            child.stdout.on('data', (data) => {
                const lines = data.toString().split('\n');
                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const event = JSON.parse(line);
                        onEvent({
                            type: event.type || 'unknown',
                            payload: event,
                            timestamp: new Date().toISOString()
                        });
                    } catch (e) {
                        // Non-JSON output - maybe log as info?
                    }
                }
            });

            child.stderr.on('data', (data) => {
                console.error(`Agent stderr: ${data}`);
            });

            child.on('close', (code) => {
                if (code === 0) {
                    resolve();
                } else {
                    reject(new Error(`Agent exited with code ${code}`));
                }
            });

            // Send the prompt if the agent protocol requires it over stdin
            child.stdin.write(JSON.stringify({ type: 'start', prompt, issue }));
            child.stdin.end();
        });
    }
}
