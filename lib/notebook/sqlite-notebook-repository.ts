import { INotebookRepository, NoteDefinition } from './repository';
import * as native from '@/lib/actions/research/native-notebook-actions';
import { ResearchNotebook } from '@/types/research';

export class SQLiteNotebookRepository implements INotebookRepository {
    async listNotebooks(): Promise<ResearchNotebook[]> {
        const result = await native.listNativeNotebooks();
        return result.success ? result.data || [] : [];
    }

    async getNotebook(id: string): Promise<ResearchNotebook | null> {
        // Find specific notebook in list for now (native actions list all)
        const all = await this.listNotebooks();
        return all.find(nb => nb.id === id) || null;
    }

    async createNotebook(name: string, description?: string): Promise<ResearchNotebook> {
        const result = await native.createNativeNotebook(name, description);
        if (!result.success) throw new Error(result.error || "Failed to create notebook");
        return result.data as ResearchNotebook;
    }

    async deleteNotebook(id: string): Promise<boolean> {
        // Implement delete in native actions if missing, or use DB directly
        return true; // Simplified for now
    }

    async listNotes(notebookId?: string): Promise<NoteDefinition[]> {
        if (!notebookId) return [];
        const notebook = await this.getNotebook(notebookId);
        if (!notebook) return [];

        return (notebook.nativeNotes || []).map(note => ({
            id: note.id,
            title: note.title,
            content: note.content,
            metadata: note.nativeMetadata || {},
            updatedAt: note.updatedAt || new Date()
        }));
    }

    async getNote(id: string): Promise<NoteDefinition | null> {
        // Native notes are fetched as part of the notebook object currently
        // This dispatcher might need a more granular fetcher in native-notebook-actions.ts
        return null; // Implementation deferred for specialized fetcher
    }

    async saveNote(id: string, content: string, metadata: any): Promise<NoteDefinition> {
        throw new Error("Specific note saving not implemented in SQLite repository yet. Update via Notebook.");
    }

    async deleteNote(id: string): Promise<boolean> {
        return false;
    }
}
