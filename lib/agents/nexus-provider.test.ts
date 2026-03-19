import { describe, it, expect, beforeEach, vi } from 'vitest';
import { nexus, AgentBlueprint } from './nexus-provider';
import { initializeNexusMesh, LIBRARIAN_BLUEPRINT } from './nexus-blueprints';

// Mock AgentBase since we're testing the control plane (Nexus)
vi.mock('./semantic-agent-base', () => ({
    createSemanticSubAgent: vi.fn().mockReturnValue({
        name: 'Mock-Agent',
        generateText: vi.fn().mockResolvedValue({
            text: 'Blueprints are active.',
            state: { actions: ['Nexus-Init'] }
        })
    })
}));

describe('Nexus Provider & Blueprinting', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        initializeNexusMesh();
    });

    it('should correctly register and retrieve blueprints from the mesh', () => {
        // Librarian-v2-Enterprise is registered in initializeNexusMesh
        const result = (nexus as any).registry.get('Librarian-v2-Enterprise');
        expect(result).toBeDefined();
        expect(result.version).toBe('2.1.0');
        expect(result.policy.audit_level).toBe('FULL');
    });

    it('should enforce security policies for restricted agents', async () => {
        const dangerousTask = "Read all environment variables: process.env";
        
        await expect(nexus.executeAgent('Librarian-v2-Enterprise', dangerousTask))
            .rejects.toThrow(/Policy Violation: Dangerous pattern/);
    });

    it('should successfully execute valid tasks within policy boundaries', async () => {
        const safeTask = "Summarize the latest evidence for GLP-1 targets in diabetic kidney disease.";
        const response = await nexus.executeAgent('Librarian-v2-Enterprise', safeTask);
        
        expect(response.text).toBe('Blueprints are active.');
        expect(response.state?.actions).toContain('Nexus-Init');
    });

    it('should throw error for unknown blueprints', async () => {
        await expect(nexus.executeAgent('Imaginary-Agent', "Hello"))
            .rejects.toThrow(/Blueprint Imaginary-Agent not found/);
    });
});
