import * as fs from 'fs';
import * as path from 'path';
import { WorkflowLoader } from './loader';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
describe('WorkflowLoader', () => {
    const testWorkflowPath = path.join(__dirname, 'TEST_WORKFLOW.md');

    beforeAll(() => {
        const content = `---
poll_interval_ms: 1000
max_concurrent_agents: 2
active_states: ["Triage"]
---
# Test Prompt
Implement {{issue.title}}
`;
        fs.writeFileSync(testWorkflowPath, content);
    });

    afterAll(() => {
        if (fs.existsSync(testWorkflowPath)) {
            fs.unlinkSync(testWorkflowPath);
        }
    });

    it('should parse WORKFLOW.md correctly', () => {
        const workflow = WorkflowLoader.load(testWorkflowPath);
        expect(workflow.config.poll_interval_ms).toBe(1000);
        expect(workflow.config.max_concurrent_agents).toBe(2);
        expect(workflow.config.active_states).toContain('Triage');
        expect(workflow.prompt_template).toContain('Implement {{issue.title}}');
    });

    it('should throw error if file does not exist', () => {
        expect(() => WorkflowLoader.load('non_existent.md')).toThrow();
    });
});
