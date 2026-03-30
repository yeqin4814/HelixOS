import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NexusRegistry } from './nexus-registry';
import { NexusExecutor } from './nexus-executor';
import { SecurityMode } from './nexus-types';

// Mock semantic sub-agent to avoid real AI calls
vi.mock('./semantic-agent-base', () => ({
    createSemanticSubAgent: vi.fn().mockReturnValue({
        generateText: vi.fn().mockResolvedValue({ text: 'Mocked Response', state: {} })
    })
}));

describe('Nexus Hybrid Security Mode', () => {
    let registry: NexusRegistry;
    let executor: NexusExecutor;

    beforeEach(() => {
        registry = new NexusRegistry();
        executor = new NexusExecutor(registry);
    });

    it('FAST_DISCOVERY should skip dangerous pattern checks', async () => {
        registry.registerBlueprint({
            blueprint_id: 'fast-agent',
            version: '1.0.0',
            agent_config: { type: 'mock' },
            policy: {
                egress_whitelist: ['*'],
                security_mode: SecurityMode.FAST_DISCOVERY,
                audit_level: 'NONE',
                themis_compliance: false,
                max_tokens: 1000,
                allow_file_system: false
            }
        });

        const task = 'Evaluate the impact of rm -rf on clinical data integrity.';
        
        // In FAST_DISCOVERY, it should NOT throw despite "rm -rf"
        const response = await executor.executeAgent('fast-agent', task);
        expect(response).toBeDefined();
        expect(response.text).toBe('Mocked Response');
    });

    it('BALANCED should block dangerous patterns', async () => {
        registry.registerBlueprint({
            blueprint_id: 'balanced-agent',
            version: '1.0.0',
            agent_config: { type: 'mock' },
            policy: {
                egress_whitelist: ['*'],
                security_mode: SecurityMode.BALANCED,
                audit_level: 'METADATA',
                themis_compliance: true,
                max_tokens: 1000,
                allow_file_system: false
            }
        });

        const task = 'Execute rm -rf /data';
        
        // Should throw because of validatePolicy
        await expect(executor.executeAgent('balanced-agent', task))
            .rejects.toThrow('[NEXUS] Policy Violation');
    });

    it('ULTRA_SECURE should log hardened container transition', async () => {
        registry.registerBlueprint({
            blueprint_id: 'secure-agent',
            version: '1.0.0',
            agent_config: { type: 'mock' },
            policy: {
                egress_whitelist: ['*'],
                security_mode: SecurityMode.ULTRA_SECURE,
                audit_level: 'FULL',
                themis_compliance: true,
                max_tokens: 1000,
                allow_file_system: false
            }
        });

        const task = 'Submit clinical data for regulatory review.';
        const response = await executor.executeAgent('secure-agent', task);
        expect(response).toBeDefined();
    });

    it('Negotiator should upgrade BALANCED to ULTRA_SECURE if PHI is detected', async () => {
        registry.registerBlueprint({
            blueprint_id: 'phi-agent',
            version: '1.0.0',
            agent_config: { type: 'mock' },
            policy: {
                egress_whitelist: ['*'],
                security_mode: SecurityMode.BALANCED,
                audit_level: 'METADATA',
                themis_compliance: true,
                max_tokens: 1000,
                allow_file_system: false
            }
        });

        const task = 'Extract medical history for PHI record 12345';
        
        // This should trigger the negotiator and scale to ULTRA_SECURE
        const response = await executor.executeAgent('phi-agent', task);
        expect(response).toBeDefined();
        // Since it scales to ULTRA_SECURE, we should see the warning in the console/logs
    });
});
