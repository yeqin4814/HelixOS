import * as fs from 'fs';
import * as path from 'path';
import { Issue } from './types/issue';

export class WorkspaceManager {
    private root: string;

    constructor(root: string) {
        this.root = root;
        if (!fs.existsSync(this.root)) {
            fs.mkdirSync(this.root, { recursive: true });
        }
    }

    getWorkspacePath(issueIdentifier: string): string {
        const key = this.sanitizeKey(issueIdentifier);
        return path.join(this.root, key);
    }

    ensureWorkspace(issueIdentifier: string): string {
        const workspacePath = this.getWorkspacePath(issueIdentifier);
        if (!fs.existsSync(workspacePath)) {
            fs.mkdirSync(workspacePath, { recursive: true });
        }
        return workspacePath;
    }

    cleanupWorkspace(issueIdentifier: string): void {
        const workspacePath = this.getWorkspacePath(issueIdentifier);
        if (fs.existsSync(workspacePath)) {
            fs.rmSync(workspacePath, { recursive: true, force: true });
        }
    }

    private sanitizeKey(identifier: string): string {
        // Section 4.2: Replace any character not in [A-Za-z0-9._-] with _
        return identifier.replace(/[^A-Za-z0-9._-]/g, '_');
    }
}
