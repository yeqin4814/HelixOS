import { IDatabase } from "../types";
import { 
    INotebookRepository, 
    ResearchNotebook, 
    FindingCard, 
    NativeResearchNote, 
    WikiSection,
    GraphEdge,
    NativeNoteSourceType,
    VerificationStatus
} from "@helix/core-domain";
import { ensureResearchSchema } from "../bootstrap";
import { buildMethodsSnapshot, MethodsSnapshot, ScreeningDecisionValue } from "@/lib/actions/research/screening-decision";
import { v4 as uuidv4 } from "uuid";

// --- Database Row Types ---

type NotebookRow = {
    id: string;
    name: string;
    description: string | null;
    created_at: string;
    updated_at: string;
};

type FindingRow = {
    id: string;
    notebook_id: string;
    title: string;
    type: string | null;
    source: string | null;
    year: number | null;
    findings: string | null;
    entities: string | null;
    url: string | null;
    vault_type: string | null;
};

type NativeNoteRow = {
    id: string;
    notebook_id: string;
    title: string;
    content: string;
    source_type: string;
    source_label: string | null;
    source_url: string | null;
    file_name: string | null;
    mime_type: string | null;
    native_metadata: string | null;
    created_at: string;
    updated_at: string;
};

type WikiSectionRow = {
    id: string;
    notebook_id: string;
    title: string;
    content: string;
    source_ids: string | null;
    agent_id: string | null;
    synthesis_type: string | null;
    confidence_score: number | null;
    uncertainty_notes: string | null;
    reasoning: string | null;
    verification_status: string | null;
    verification_history: string | null;
    created_at: string | null;
    updated_at: string;
};

type EdgeRow = {
    id: string;
    notebook_id: string;
    from_id: string;
    to_id: string;
    role: string;
    confidence: number;
};

type ScreeningDecisionRow = {
    id: string;
    notebook_id: string;
    source_id: string;
    source_type: string;
    decision: string;
    relevance_score: number;
    supporting_quote: string | null;
    explanation: string;
    created_at: string;
    updated_at: string;
};

type ScreeningMethodsRow = {
    notebook_id: string;
    query: string;
    generated_at: string;
    included_count: number;
    excluded_count: number;
    needs_review_count: number;
    included_source_ids: string;
    narrative_summary: string;
    last_rerun_at: string | null;
    last_rerun_source_ids: string;
};

export class SqlNotebookRepository implements INotebookRepository {
    constructor(private db: IDatabase) {}

    private async ensureSchema() {
        await ensureResearchSchema(this.db);
    }

    // --- Notebook CRUD ---

    async listNotebooks(): Promise<ResearchNotebook[]> {
        await this.ensureSchema();
        const notebookRows = await this.db.query(
            "SELECT * FROM research_notebooks ORDER BY updated_at DESC"
        ) as NotebookRow[];

        if (notebookRows.length === 0) return [];

        const notebooks: ResearchNotebook[] = [];
        for (const row of notebookRows) {
            const nb = await this.getNotebookById(row.id);
            if (nb) notebooks.push(nb);
        }
        return notebooks;
    }

    async getNotebookById(id: string): Promise<ResearchNotebook | null> {
        await this.ensureSchema();
        const notebookRows = await this.db.query(
            "SELECT * FROM research_notebooks WHERE id = ?",
            [id]
        ) as NotebookRow[];

        const row = notebookRows[0];
        if (!row) return null;

        // Fetch related data
        const [findingRows, noteRows, wikiRows, edgeRows] = await Promise.all([
            this.db.query("SELECT * FROM research_findings WHERE notebook_id = ?", [id]) as Promise<FindingRow[]>,
            this.db.query("SELECT * FROM research_notes WHERE notebook_id = ?", [id]) as Promise<NativeNoteRow[]>,
            this.db.query("SELECT * FROM research_wiki_sections WHERE notebook_id = ?", [id]) as Promise<WikiSectionRow[]>,
            this.db.query("SELECT * FROM research_kg_edges WHERE notebook_id = ?", [id]) as Promise<EdgeRow[]>
        ]);

        return {
            id: row.id,
            name: row.name,
            description: row.description || '',
            findings: findingRows.map(this.mapFinding),
            nativeNotes: noteRows.map(this.mapNote),
            wikiSections: wikiRows.map(this.mapWikiSection),
            graphData: {
                nodes: [], // Calculated on demand in UI or here if needed
                links: edgeRows.map(this.mapEdge)
            },
            createdAt: new Date(row.created_at)
        };
    }

    async createNotebook(name: string, description?: string): Promise<ResearchNotebook> {
        await this.ensureSchema();
        const id = `col_${uuidv4().substring(0, 8)}`;
        await this.db.execute(
            "INSERT INTO research_notebooks (id, name, description) VALUES (?, ?, ?)",
            [id, name, description || null]
        );

        return {
            id,
            name,
            description: description || '',
            findings: [],
            nativeNotes: [],
            wikiSections: [],
            graphData: { nodes: [], links: [] },
            createdAt: new Date()
        };
    }

    async updateNotebook(id: string, data: Partial<ResearchNotebook>): Promise<void> {
        await this.ensureSchema();
        // Currently only name and description are updated directly on the notebook table
        if (data.name !== undefined || data.description !== undefined) {
            await this.db.execute(
                "UPDATE research_notebooks SET name = COALESCE(?, name), description = COALESCE(?, description), updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?",
                [data.name ?? null, data.description ?? null, id]
            );
        }
    }

    async deleteNotebook(id: string): Promise<void> {
        await this.ensureSchema();
        await this.db.execute("DELETE FROM research_notebooks WHERE id = ?", [id]);
    }

    // --- Finding Management ---

    async addFinding(notebookId: string, finding: FindingCard, vault: 'personal' | 'foundry' = 'personal'): Promise<FindingCard> {
        await this.ensureSchema();
        const id = finding.id || `fnd_${uuidv4().substring(0, 8)}`;
        await this.db.execute(
            `INSERT INTO research_findings 
            (id, notebook_id, title, type, source, year, findings, entities, url, vault_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id, 
                notebookId, 
                finding.title, 
                finding.type, 
                finding.source || null, 
                finding.year || null, 
                finding.findings || null, 
                JSON.stringify(finding.entities || []),
                finding.url || null,
                vault
            ]
        );
        await this.touchNotebook(notebookId);
        return { ...finding, id, vault };
    }

    async removeFinding(notebookId: string, findingId: string): Promise<void> {
        await this.ensureSchema();
        await this.db.execute("DELETE FROM research_findings WHERE id = ? AND notebook_id = ?", [findingId, notebookId]);
        await this.touchNotebook(notebookId);
    }

    async promoteFinding(notebookId: string, findingId: string): Promise<void> {
        await this.ensureSchema();
        await this.db.execute(
            "UPDATE research_findings SET vault_type = 'personal' WHERE id = ? AND notebook_id = ?",
            [findingId, notebookId]
        );
        await this.touchNotebook(notebookId);
    }

    // --- Note Management ---

    async addNote(notebookId: string, note: Partial<NativeResearchNote>): Promise<NativeResearchNote> {
        await this.ensureSchema();
        const id = note.id || `note_${uuidv4().substring(0, 8)}`;
        await this.db.execute(
            `INSERT INTO research_notes
            (id, notebook_id, title, content, source_type, source_label, source_url, file_name, mime_type, native_metadata)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                notebookId,
                note.title || 'Untitled Note',
                note.content || '',
                note.sourceType || 'manual',
                note.sourceLabel || null,
                note.sourceUrl || null,
                note.fileName || null,
                note.mimeType || null,
                note.nativeMetadata ? JSON.stringify(note.nativeMetadata) : null,
            ]
        );
        await this.touchNotebook(notebookId);

        const createdNote = await this.getNoteById(id);
        if (!createdNote) throw new Error("Failed to retrieve created note");
        return createdNote;
    }

    async getNoteById(noteId: string): Promise<NativeResearchNote | null> {
        await this.ensureSchema();
        const rows = await this.db.query(
            "SELECT * FROM research_notes WHERE id = ? LIMIT 1",
            [noteId]
        ) as NativeNoteRow[];

        if (!rows[0]) return null;
        return this.mapNote(rows[0]);
    }

    async removeNote(notebookId: string, noteId: string): Promise<void> {
        await this.ensureSchema();
        await this.db.execute("DELETE FROM research_notes WHERE id = ? AND notebook_id = ?", [noteId, notebookId]);
        await this.touchNotebook(notebookId);
    }

    async searchContent(notebookId: string, query: string): Promise<{ notes: NativeResearchNote[], findings: FindingCard[] }> {
        await this.ensureSchema();
        const likeQuery = `%${query}%`;
        const [noteRows, findingRows] = await Promise.all([
            this.db.query(
                `SELECT * FROM research_notes
                 WHERE notebook_id = ?
                 AND (title LIKE ? OR content LIKE ?)
                 ORDER BY created_at DESC`,
                [notebookId, likeQuery, likeQuery]
            ) as Promise<NativeNoteRow[]>,
            this.db.query(
                `SELECT * FROM research_findings
                 WHERE notebook_id = ?
                 AND (title LIKE ? OR findings LIKE ?)
                 ORDER BY created_at DESC`,
                [notebookId, likeQuery, likeQuery]
            ) as Promise<FindingRow[]>,
        ]);

        return {
            notes: noteRows.map(this.mapNote),
            findings: findingRows.map(this.mapFinding)
        };
    }

    // --- Wiki Management ---

    async updateWikiSection(notebookId: string, section: Partial<WikiSection> & { id?: string }): Promise<WikiSection> {
        await this.ensureSchema();
        const id = section.id || `wiki_${uuidv4().substring(0, 8)}`;
        const sourceIds = Array.isArray(section.sourceIds) ? section.sourceIds : [];
        const verificationHistory = Array.isArray(section.verificationHistory) ? section.verificationHistory : [];
        await this.db.execute(
            `INSERT INTO research_wiki_sections (
                id, notebook_id, title, content, source_ids, agent_id,
                synthesis_type, confidence_score, uncertainty_notes, reasoning,
                verification_status, verification_history, created_at
            )
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET
             title = excluded.title,
             content = excluded.content,
             source_ids = excluded.source_ids,
             agent_id = excluded.agent_id,
             synthesis_type = excluded.synthesis_type,
             confidence_score = excluded.confidence_score,
             uncertainty_notes = excluded.uncertainty_notes,
             reasoning = excluded.reasoning,
             verification_status = excluded.verification_status,
             verification_history = excluded.verification_history,
             created_at = excluded.created_at,
             updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`,
            [
                id,
                notebookId,
                section.title || "Untitled Section",
                section.content || "",
                JSON.stringify(sourceIds),
                section.agentId || null,
                section.sectionType || 'SUMMARY',
                section.confidenceScore || 1.0,
                section.uncertaintyNotes || null,
                section.reasoning || null,
                section.verificationStatus || 'PENDING',
                JSON.stringify(verificationHistory),
                section.createdAt?.toISOString() || new Date().toISOString()
            ]
        );
        await this.touchNotebook(notebookId);
        return {
            ...section,
            id,
            title: section.title || "Untitled Section",
            content: section.content || "",
            sourceIds: sourceIds as WikiSection["sourceIds"],
            verificationStatus: section.verificationStatus || 'PENDING',
            verificationHistory,
            createdAt: section.createdAt || new Date(),
            updatedAt: new Date()
        };
    }

    async deleteWikiSection(notebookId: string, sectionId: string): Promise<void> {
        await this.ensureSchema();
        await this.db.execute("DELETE FROM research_wiki_sections WHERE id = ? AND notebook_id = ?", [sectionId, notebookId]);
        await this.touchNotebook(notebookId);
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
        await this.ensureSchema();
        const id = `scr_${uuidv4().substring(0, 8)}`;
        await this.db.execute(
            `INSERT INTO research_screening_decisions (
                id, notebook_id, source_id, source_type, decision, relevance_score, supporting_quote, explanation
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(notebook_id, source_id) DO UPDATE SET
                source_type = excluded.source_type,
                decision = excluded.decision,
                relevance_score = excluded.relevance_score,
                supporting_quote = excluded.supporting_quote,
                explanation = excluded.explanation,
                updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`,
            [
                id,
                input.notebookId,
                input.sourceId,
                input.sourceType,
                input.decision,
                input.relevanceScore,
                input.supportingQuote || null,
                input.explanation,
            ]
        );

        const methods = await this.rebuildScreeningMethods(input.notebookId, input.query);
        await this.touchNotebook(input.notebookId);

        const rows = await this.db.query(
            "SELECT * FROM research_screening_decisions WHERE notebook_id = ? AND source_id = ? LIMIT 1",
            [input.notebookId, input.sourceId]
        ) as ScreeningDecisionRow[];

        return {
            decision: this.mapScreeningDecision(rows[0]),
            methodsSnapshot: methods,
        };
    }

    async listScreeningState(notebookId: string) {
        await this.ensureSchema();
        const decisions = await this.db.query(
            "SELECT * FROM research_screening_decisions WHERE notebook_id = ? ORDER BY updated_at DESC, created_at DESC",
            [notebookId]
        ) as ScreeningDecisionRow[];

        let methods = await this.fetchMethodsSnapshot(notebookId);
        if (!methods) {
            methods = await this.rebuildScreeningMethods(notebookId);
        }

        return {
            decisions: decisions.map((row) => this.mapScreeningDecision(row)),
            methodsSnapshot: methods,
        };
    }

    async markScreeningRerun(notebookId: string, includedSourceIds: string[], query = 'Research notebook screening'): Promise<MethodsSnapshot & { lastRerunAt?: string; lastRerunSourceIds?: string[] }> {
        await this.ensureSchema();
        const methods = await this.rebuildScreeningMethods(notebookId, query);
        const rerunAt = new Date().toISOString();
        await this.db.execute(
            `UPDATE research_screening_methods
             SET last_rerun_at = ?,
                 last_rerun_source_ids = ?
             WHERE notebook_id = ?`,
            [rerunAt, JSON.stringify(includedSourceIds), notebookId]
        );

        return {
            ...methods,
            lastRerunAt: rerunAt,
            lastRerunSourceIds: includedSourceIds,
        };
    }

    // --- Graph Management ---

    async createKnowledgeEdge(notebookId: string, edge: Partial<GraphEdge>): Promise<void> {
        await this.ensureSchema();
        const id = edge.id || `edge_${uuidv4().substring(0, 8)}`;
        await this.db.execute(
            `INSERT OR IGNORE INTO research_kg_edges (id, notebook_id, from_id, to_id, role, confidence)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, notebookId, edge.source, edge.target, edge.type || 'SIMILAR', edge.weight || 0.8]
        );
    }

    // --- Helpers ---

    private async touchNotebook(notebookId: string) {
        await this.db.execute(
            "UPDATE research_notebooks SET updated_at = (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) WHERE id = ?", 
            [notebookId]
        );
    }

    private async rebuildScreeningMethods(notebookId: string, query = 'Research notebook screening'): Promise<MethodsSnapshot & { lastRerunAt?: string; lastRerunSourceIds?: string[] }> {
        const decisionRows = await this.db.query(
            "SELECT * FROM research_screening_decisions WHERE notebook_id = ? ORDER BY updated_at DESC, created_at DESC",
            [notebookId]
        ) as ScreeningDecisionRow[];
        const existingMethods = await this.fetchMethodsRow(notebookId);
        const snapshot = buildMethodsSnapshot({
            query: existingMethods?.query || query,
            generatedAt: new Date().toISOString(),
            sources: decisionRows.map((row) => ({
                id: row.source_id,
                sourceType: row.source_type,
                decision: row.decision as ScreeningDecisionValue,
            })),
        });

        await this.db.execute(
            `INSERT INTO research_screening_methods (
                notebook_id, query, generated_at, included_count, excluded_count, needs_review_count, included_source_ids, narrative_summary, last_rerun_at, last_rerun_source_ids
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(notebook_id) DO UPDATE SET
                query = excluded.query,
                generated_at = excluded.generated_at,
                included_count = excluded.included_count,
                excluded_count = excluded.excluded_count,
                needs_review_count = excluded.needs_review_count,
                included_source_ids = excluded.included_source_ids,
                narrative_summary = excluded.narrative_summary`,
            [
                notebookId,
                snapshot.query,
                snapshot.generatedAt,
                snapshot.includedCount,
                snapshot.excludedCount,
                snapshot.needsReviewCount,
                JSON.stringify(snapshot.includedSourceIds),
                snapshot.narrativeSummary,
                existingMethods?.last_rerun_at || null,
                existingMethods?.last_rerun_source_ids || '[]',
            ]
        );

        return {
            ...snapshot,
            lastRerunAt: existingMethods?.last_rerun_at || undefined,
            lastRerunSourceIds: existingMethods?.last_rerun_source_ids ? JSON.parse(existingMethods.last_rerun_source_ids) : [],
        };
    }

    private async fetchMethodsRow(notebookId: string): Promise<ScreeningMethodsRow | null> {
        const rows = await this.db.query(
            "SELECT * FROM research_screening_methods WHERE notebook_id = ? LIMIT 1",
            [notebookId]
        ) as ScreeningMethodsRow[];
        return rows[0] || null;
    }

    private async fetchMethodsSnapshot(notebookId: string): Promise<(MethodsSnapshot & { lastRerunAt?: string; lastRerunSourceIds?: string[] }) | null> {
        const row = await this.fetchMethodsRow(notebookId);
        return row ? this.mapMethodsSnapshot(row) : null;
    }

    private mapScreeningDecision(row: ScreeningDecisionRow) {
        return {
            id: row.id,
            notebookId: row.notebook_id,
            sourceId: row.source_id,
            sourceType: row.source_type,
            decision: row.decision as ScreeningDecisionValue,
            relevanceScore: row.relevance_score,
            supportingQuote: row.supporting_quote || undefined,
            explanation: row.explanation,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    private mapMethodsSnapshot(row: ScreeningMethodsRow): MethodsSnapshot & { lastRerunAt?: string; lastRerunSourceIds?: string[] } {
        return {
            query: row.query,
            generatedAt: row.generated_at,
            includedCount: row.included_count,
            excludedCount: row.excluded_count,
            needsReviewCount: row.needs_review_count,
            includedSourceIds: row.included_source_ids ? JSON.parse(row.included_source_ids) : [],
            narrativeSummary: row.narrative_summary,
            lastRerunAt: row.last_rerun_at || undefined,
            lastRerunSourceIds: row.last_rerun_source_ids ? JSON.parse(row.last_rerun_source_ids) : [],
        };
    }

    private mapNote(row: NativeNoteRow): NativeResearchNote {
        return {
            id: row.id,
            notebookId: row.notebook_id,
            title: row.title,
            content: row.content,
            sourceType: row.source_type as NativeNoteSourceType,
            sourceLabel: row.source_label || undefined,
            sourceUrl: row.source_url || undefined,
            fileName: row.file_name || undefined,
            mimeType: row.mime_type || undefined,
            nativeMetadata: row.native_metadata ? JSON.parse(row.native_metadata) : undefined,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at)
        };
    }

    private mapFinding(row: FindingRow): FindingCard {
        return {
            id: row.id,
            title: row.title,
            type: (row.type as any) || 'publication',
            source: row.source || 'Unknown',
            year: row.year || undefined,
            findings: row.findings || '',
            entities: row.entities ? JSON.parse(row.entities) : [],
            url: row.url || undefined,
            vault: (row.vault_type as any) || 'personal',
            relevance: 1, // Default relevance
            createdAt: new Date() // findings table might not have created_at in some schemas
        };
    }

    private mapWikiSection(row: WikiSectionRow): WikiSection {
        return {
            id: row.id,
            title: row.title,
            content: row.content,
            sourceIds: (row.source_ids ? JSON.parse(row.source_ids) : []) as WikiSection["sourceIds"],
            agentId: row.agent_id || undefined,
            sectionType: row.synthesis_type as any,
            confidenceScore: row.confidence_score || undefined,
            uncertaintyNotes: row.uncertainty_notes || undefined,
            reasoning: row.reasoning || undefined,
            verificationStatus: row.verification_status as VerificationStatus | undefined,
            verificationHistory: row.verification_history ? JSON.parse(row.verification_history) : [],
            createdAt: row.created_at ? new Date(row.created_at) : new Date(),
            updatedAt: new Date(row.updated_at)
        };
    }

    private mapEdge(row: EdgeRow): GraphEdge {
        return {
            id: row.id,
            source: row.from_id,
            target: row.to_id,
            type: row.role as any,
            weight: row.confidence
        };
    }
}
