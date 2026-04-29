import { 
    ResearchNotebook, 
    FindingCard, 
    NativeResearchNote, 
    WikiSection,
    GraphEdge
} from "./entities"

export interface INotebookRepository {
    // Notebook CRUD
    listNotebooks(): Promise<ResearchNotebook[]>
    getNotebookById(id: string): Promise<ResearchNotebook | null>
    createNotebook(name: string, description?: string): Promise<ResearchNotebook>
    updateNotebook(id: string, data: Partial<ResearchNotebook>): Promise<void>
    deleteNotebook(id: string): Promise<void>

    // Finding Management
    addFinding(notebookId: string, finding: FindingCard, vault?: 'personal' | 'foundry'): Promise<FindingCard>
    removeFinding(notebookId: string, findingId: string): Promise<void>
    promoteFinding(notebookId: string, findingId: string): Promise<void>

    // Note Management
    addNote(notebookId: string, note: Partial<NativeResearchNote>): Promise<NativeResearchNote>
    getNoteById(noteId: string): Promise<NativeResearchNote | null>
    removeNote(notebookId: string, noteId: string): Promise<void>
    searchContent(notebookId: string, query: string): Promise<{ notes: NativeResearchNote[], findings: FindingCard[] }>

    // Wiki Management
    updateWikiSection(notebookId: string, section: Partial<WikiSection> & { id?: string }): Promise<WikiSection>
    deleteWikiSection(notebookId: string, sectionId: string): Promise<void>

    // Graph Management
    createKnowledgeEdge(notebookId: string, edge: Partial<GraphEdge>): Promise<void>
}
