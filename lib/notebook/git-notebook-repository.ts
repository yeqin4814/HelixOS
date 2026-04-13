import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import matter from 'gray-matter';
import { INotebookRepository, NoteDefinition } from './repository';
import { ResearchNotebook } from '@/types/research';

const DATA_DIR = path.join(process.cwd(), 'data', 'notebook');

export class GitNotebookRepository implements INotebookRepository {
    private ensureDir() {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
        try {
            execSync('git rev-parse --is-inside-work-tree', { cwd: DATA_DIR, stdio: 'ignore' });
        } catch (e) {
            execSync('git init', { cwd: DATA_DIR });
        }
    }

    async listNotebooks(): Promise<ResearchNotebook[]> {
        // Flat notebooks (files-as-notebooks)
        this.ensureDir();
        return []; // In the Git paradigm, nodes are files within a single implicit notebook for now
    }

    async getNotebook(id: string): Promise<ResearchNotebook | null> {
        return null; // Not applicable to flat git-file paradigm
    }

    async createNotebook(name: string, description?: string): Promise<ResearchNotebook> {
        throw new Error("Creation of structural notebooks not supported in Git Repository. Use SQLite.");
    }

    async deleteNotebook(id: string): Promise<boolean> {
        return false;
    }

    async listNotes(): Promise<NoteDefinition[]> {
        this.ensureDir();
        const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.md'));
        
        return files.map(filename => {
            const filePath = path.join(DATA_DIR, filename);
            const content = fs.readFileSync(filePath, 'utf8');
            const { data } = matter(content);
            return {
                id: filename,
                filename,
                title: data.title || filename.replace('.md', ''),
                content: '', // Don't load content for list
                metadata: data,
                updatedAt: fs.statSync(filePath).mtime
            };
        });
    }

    async getNote(id: string): Promise<NoteDefinition | null> {
        this.ensureDir();
        const filePath = path.join(DATA_DIR, id);
        if (!fs.existsSync(filePath)) return null;

        const content = fs.readFileSync(filePath, 'utf8');
        const { data, content: text } = matter(content);

        return {
            id,
            filename: id,
            title: data.title || id.replace('.md', ''),
            content: text,
            metadata: data,
            updatedAt: fs.statSync(filePath).mtime
        };
    }

    async saveNote(id: string, content: string, metadata: any): Promise<NoteDefinition> {
        this.ensureDir();
        const filePath = path.join(DATA_DIR, id);
        
        const fileContent = matter.stringify(content, {
            ...metadata,
            updatedAt: new Date().toISOString()
        });
        
        fs.writeFileSync(filePath, fileContent, 'utf8');
        
        try {
            execSync(`git add "${id}"`, { cwd: DATA_DIR });
            execSync(`git commit -m "Notebook Update: ${id}"`, { cwd: DATA_DIR });
        } catch (e) {
            console.log('Git commit skipped: no changes or error');
        }

        return this.getNote(id) as Promise<NoteDefinition>;
    }

    async deleteNote(id: string): Promise<boolean> {
        this.ensureDir();
        const filePath = path.join(DATA_DIR, id);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            try {
                execSync(`git rm "${id}"`, { cwd: DATA_DIR });
                execSync(`git commit -m "Notebook Delete: ${id}"`, { cwd: DATA_DIR });
            } catch (e) {}
            return true;
        }
        return false;
    }
}
