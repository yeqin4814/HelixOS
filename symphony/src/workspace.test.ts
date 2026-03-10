import * as fs from 'fs';
import * as path from 'path';
import { WorkspaceManager } from './workspace';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
describe('WorkspaceManager', () => {
    const testRoot = path.join(__dirname, 'test_workspaces');
    let manager: WorkspaceManager;

    beforeEach(() => {
        manager = new WorkspaceManager(testRoot);
    });

    afterEach(() => {
        if (fs.existsSync(testRoot)) {
            fs.rmSync(testRoot, { recursive: true, force: true });
        }
    });

    it('should sanitize workspace keys correctly', () => {
        const workspacePath = manager.getWorkspacePath('ABC-123/foo!');
        expect(workspacePath).toContain('ABC-123_foo_');
    });

    it('should ensure workspace directory exists', () => {
        const workspacePath = manager.ensureWorkspace('ABC-123');
        expect(fs.existsSync(workspacePath)).toBe(true);
    });

    it('should cleanup workspace correctly', () => {
        const workspacePath = manager.ensureWorkspace('ABC-123');
        expect(fs.existsSync(workspacePath)).toBe(true);
        manager.cleanupWorkspace('ABC-123');
        expect(fs.existsSync(workspacePath)).toBe(false);
    });
});
