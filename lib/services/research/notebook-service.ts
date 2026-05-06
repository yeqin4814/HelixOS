import { db } from "@/lib/db";
import { SqlNotebookRepository } from "@helix/db";
import { 
    ResearchNotebook, 
    FindingCard, 
    NativeResearchNote, 
    WikiSection,
    GraphEdge
} from "@helix/core-domain";
import { MethodsSnapshot, ScreeningDecisionValue } from "@/lib/actions/research/screening-decision";

/**
 * Notebook Service
 * 
 * Orchestrates research notebook operations using Clean Architecture.
 * Bridges the gap between UI/Server Actions and the persistence layer.
 */
export class NotebookService {
    private repo: SqlNotebookRepository;

    constructor() {
        this.repo = new SqlNotebookRepository(db);
    }

    // --- Notebook Management ---

    async listNotebooks(): Promise<ResearchNotebook[]> {
        return this.repo.listNotebooks();
    }

    async getNotebook(id: string): Promise<ResearchNotebook | null> {
        return this.repo.getNotebookById(id);
    }

    async createNotebook(name: string, description?: string): Promise<ResearchNotebook> {
        return this.repo.createNotebook(name, description);
    }

    async deleteNotebook(id: string): Promise<void> {
        return this.repo.deleteNotebook(id);
    }

    // --- Finding Management ---

    async addFinding(notebookId: string, finding: FindingCard, vault: 'personal' | 'foundry' = 'personal'): Promise<FindingCard> {
        return this.repo.addFinding(notebookId, finding, vault);
    }

    async removeFinding(notebookId: string, findingId: string): Promise<void> {
        return this.repo.removeFinding(notebookId, findingId);
    }

    async promoteFinding(notebookId: string, findingId: string): Promise<void> {
        return this.repo.promoteFinding(notebookId, findingId);
    }

    // --- Note Management ---

    async addNote(notebookId: string, note: Partial<NativeResearchNote>): Promise<NativeResearchNote> {
        return this.repo.addNote(notebookId, note);
    }

    async getNote(noteId: string): Promise<NativeResearchNote | null> {
        return this.repo.getNoteById(noteId);
    }

    async removeNote(notebookId: string, noteId: string): Promise<void> {
        return this.repo.removeNote(notebookId, noteId);
    }

    async searchContent(notebookId: string, query: string) {
        return this.repo.searchContent(notebookId, query);
    }

    // --- Wiki Management ---

    async updateWikiSection(notebookId: string, section: Partial<WikiSection> & { id?: string }): Promise<WikiSection> {
        return this.repo.updateWikiSection(notebookId, section);
    }

    async deleteWikiSection(notebookId: string, sectionId: string): Promise<void> {
        return this.repo.deleteWikiSection(notebookId, sectionId);
    }

    // --- Screening Management ---

    async saveScreeningDecision(input: {
        notebookId: string;
        sourceId: string;
        sourceType: string;
        decision: ScreeningDecisionValue;
        relevanceScore: number;
        supportingQuote?: string;
        explanation: string;
        query?: string;
    }) {
        return this.repo.saveScreeningDecision(input);
    }

    async listScreeningState(notebookId: string) {
        return this.repo.listScreeningState(notebookId);
    }

    async markScreeningRerun(notebookId: string, includedSourceIds: string[], query = 'Research notebook screening'): Promise<MethodsSnapshot> {
        return this.repo.markScreeningRerun(notebookId, includedSourceIds, query);
    }

    // --- Graph Management ---

    async createKnowledgeEdge(notebookId: string, edge: Partial<GraphEdge>): Promise<void> {
        return this.repo.createKnowledgeEdge(notebookId, edge);
    }
}

export const notebookService = new NotebookService();
