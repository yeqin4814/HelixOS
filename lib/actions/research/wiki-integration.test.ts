import { describe, it, expect, vi, beforeEach } from 'vitest'
import { compoundEvidenceToWiki, discoverLatentRelationships } from './wiki-actions'
import { notebookService } from '@/lib/services/research/notebook-service'
import * as WikiAgents from '@/packages/core/agents/src/research/wiki-agents'

// Mock dependencies
vi.mock('@/lib/services/research/notebook-service')
vi.mock('@/packages/core/agents/src/research/wiki-agents')
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn()
}))

describe('Research Wiki Integration Flow', () => {
    const notebookId = 'test-notebook'
    const mockFindings = [{ 
        id: 'f1', 
        title: 'Finding 1', 
        findings: 'Clinical study data', 
        type: 'clinical_trial' as any,
        source: 'Test Source',
        relevance: 1.0,
        entities: []
    }]
    const mockExistingSections = [{ id: 's1', title: 'Existing Section', content: 'Pre-existing content', sourceIds: [] } as any]

    beforeEach(() => {
        vi.resetAllMocks()
    })

    describe('compoundEvidenceToWiki', () => {
        it('should create a new section if missionResult mode is create', async () => {
            // Setup Mocks
            vi.mocked(notebookService.getNotebook).mockResolvedValue({ 
                id: notebookId, 
                name: 'Test Notebook',
                description: 'Test intent',
                findings: [],
                wikiSections: [],
                edges: [],
                notes: []
            } as any)
            
            vi.mocked(WikiAgents.runWikiAgentMission).mockResolvedValue({
                mode: 'create',
                title: 'New Section',
                content: 'Synthesized content',
                sectionType: 'SUMMARY',
                confidenceScore: 90
            } as any)
            
            const result = await compoundEvidenceToWiki(notebookId, mockFindings, mockExistingSections)
            
            expect(result.success).toBe(true)
            expect(result.mode).toBe('create')
            expect(notebookService.updateWikiSection).toHaveBeenCalledWith(notebookId, expect.objectContaining({
                title: 'New Section',
                content: 'Synthesized content'
            }))
        })

        it('should update an existing section if missionResult mode is update', async () => {
            // Setup Mocks
            vi.mocked(notebookService.getNotebook).mockResolvedValue({ 
                id: notebookId, 
                name: 'Test Notebook',
                findings: [],
                wikiSections: [],
                edges: [],
                notes: []
            } as any)
            
            vi.mocked(WikiAgents.runWikiAgentMission).mockResolvedValue({
                mode: 'update',
                targetId: 's1',
                title: 'Existing Section (Updated)',
                content: 'Synthesized content deeper findings',
                sectionType: 'SUMMARY'
            } as any)
            
            const result = await compoundEvidenceToWiki(notebookId, mockFindings, mockExistingSections)
            
            expect(result.success).toBe(true)
            expect(result.mode).toBe('update')
            expect(notebookService.updateWikiSection).toHaveBeenCalledWith(notebookId, expect.objectContaining({
                id: 's1',
                content: 'Synthesized content deeper findings'
            }))
        })
    })

    describe('discoverLatentRelationships', () => {
        it('should create semantic latent edges if overlapping entities are found', async () => {
            const sections = [
                { id: 's1', title: 'GLP-1 Study', content: 'Focuses on **Metformin** and **HbA1c** markers.' },
                { id: 's2', title: 'Metformin Metabolism', content: 'How **Metformin** affects **HbA1c** levels.' }
            ]
            vi.mocked(notebookService.getNotebook).mockResolvedValue({ 
                id: notebookId,
                name: 'Test',
                findings: [],
                wikiSections: sections as any,
                edges: [],
                notes: []
            } as any)

            const result = await discoverLatentRelationships(notebookId)
            
            expect(result.success).toBe(true)
            // One latent link should be detected because of 'Metformin' and reciprocity check
            expect(notebookService.createKnowledgeEdge).toHaveBeenCalled()
        })
    })
})
