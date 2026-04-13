import { NativeResearchNote, ResearchNotebook } from "@/types/research";

export interface NotebookMetadata {
    title: string;
    description?: string;
    [key: string]: any;
}

export interface NoteDefinition {
    id: string;
    filename?: string;
    title: string;
    content: string;
    metadata: any;
    updatedAt: Date;
}

export interface INotebookRepository {
    listNotebooks(): Promise<ResearchNotebook[]>;
    getNotebook(id: string): Promise<ResearchNotebook | null>;
    createNotebook(name: string, description?: string): Promise<ResearchNotebook>;
    deleteNotebook(id: string): Promise<boolean>;
    
    // Note Operations
    listNotes(notebookId?: string): Promise<NoteDefinition[]>;
    getNote(id: string): Promise<NoteDefinition | null>;
    saveNote(id: string, content: string, metadata: any): Promise<NoteDefinition>;
    deleteNote(id: string): Promise<boolean>;
}
