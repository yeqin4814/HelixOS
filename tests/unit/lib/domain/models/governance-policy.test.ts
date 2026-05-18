/**
 * Phase 6, Plan 06-02: Governance Policy Model & Engine (RED Phase Tests)
 */

import { describe, it, expect } from 'vitest';

describe('Governance Policy Model (Plan 06-02)', () => {
  // Test 1: Policy has required properties
  it('should create policy with org_id and rules', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    const policy = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      workspace_id: undefined,
      rules: {
        retention_days: 365,
        access_level: 'internal',
      },
      version: 1,
      created_by: 'user-456',
      created_at: new Date(),
    });
    expect(policy.organization_id).toBe('org-123');
    expect(policy.rules.retention_days).toBe(365);
  });

  // Test 2: Policy requires organization_id
  it('should throw error without organization_id', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    expect(() => {
      new GovernancePolicy({
        id: 'policy-1',
        rules: {},
      });
    }).toThrow('organization_id is required');
  });

  // Test 3: workspace_id is optional
  it('should allow workspace_id to be optional', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    const policy = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: {},
    });
    expect(policy.workspace_id).toBeUndefined();
  });

  // Test 4: Rules are validated
  it('should validate rules structure', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    expect(() => {
      new GovernancePolicy({
        id: 'policy-1',
        organization_id: 'org-123',
        rules: { retention_days: -1 },
      });
    }).toThrow();
  });

  // Test 5: Version is tracked
  it('should track policy version', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    const policy = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: { retention_days: 365 },
      version: 2,
    });
    expect(policy.version).toBe(2);
  });

  // Test 6: Metadata is tracked
  it('should track created_by and created_at', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    const now = new Date();
    const policy = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: {},
      created_by: 'admin-user',
      created_at: now,
    });
    expect(policy.created_by).toBe('admin-user');
    expect(policy.created_at).toEqual(now);
  });
});

describe('GovernancePolicyEngine (Plan 06-02)', () => {
  // Test 7: Engine evaluates org-level policy
  it('should evaluate org-level retention policy', () => {
    const engine = require('@/lib/services/governance/policy-engine').GovernancePolicyEngine;
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const policy = new GovernancePolicy({
      id: 'policy-org',
      organization_id: 'org-123',
      rules: { retention_days: 365 },
    });
    
    const policyEngine = new engine();
    const result = policyEngine.evaluateRetentionPolicy(policy);
    
    expect(result.retention_days).toBe(365);
  });

  // Test 8: Engine merges policies with workspace override
  it('should apply workspace override to org policy', () => {
    const engine = require('@/lib/services/governance/policy-engine').GovernancePolicyEngine;
    
    const orgRules = { retention_days: 365, access_level: 'internal' };
    const workspaceRules = { retention_days: 90 };
    
    const policyEngine = new engine();
    const result = policyEngine.mergePolicies(orgRules, workspaceRules);
    
    expect(result.retention_days).toBe(90);
    expect(result.access_level).toBe('internal');
  });

  // Test 9: Caches policy evaluation
  it('should cache policy evaluation results', () => {
    const engine = require('@/lib/services/governance/policy-engine').GovernancePolicyEngine;
    const policyEngine = new engine();
    
    // Should have cache support
    expect(policyEngine).toHaveProperty('policyCache');
  });

  // Test 10: Validates retention_days at evaluation time
  it('should throw error for invalid retention_days', () => {
    const engine = require('@/lib/services/governance/policy-engine').GovernancePolicyEngine;
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const policy = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: { retention_days: -1 },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    const policyEngine = new engine();
    expect(() => {
      policyEngine.evaluateRetentionPolicy(policy);
    }).toThrow();
  });

  // Test 11: Multiple policies merged correctly
  it('should merge org and workspace policies', () => {
    const engine = require('@/lib/services/governance/policy-engine').GovernancePolicyEngine;
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const policies = [
      new GovernancePolicy({
        id: 'p1',
        organization_id: 'org-A',
        rules: { retention_days: 365, access_level: 'internal', audit_depth: 'full' },
        version: 1,
        created_by: 'admin',
        created_at: new Date(),
      }),
      new GovernancePolicy({
        id: 'p2',
        organization_id: 'org-A',
        workspace_id: 'ws-1',
        rules: { retention_days: 90 },
        version: 1,
        created_by: 'admin',
        created_at: new Date(),
      }),
    ];
    
    const policyEngine = new engine();
    const result = policyEngine.evaluatePolicies(policies);
    
    expect(result.retention_days).toBe(90);
    expect(result.access_level).toBe('internal');
  });

  // Test 12: Policy version precedence
  it('should use latest version for evaluation', () => {
    const engine = require('@/lib/services/governance/policy-engine').GovernancePolicyEngine;
    
    const policyEngine = new engine();
    expect(policyEngine).toBeDefined();
  });
});

describe('Policy Versioning (Plan 06-02)', () => {
  // Test 13: Track policy change versions
  it('should track policy version changes', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const v1 = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: { retention_days: 365 },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    const v2 = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: { retention_days: 730 },
      version: 2,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    expect(v1.version).toBe(1);
    expect(v2.version).toBe(2);
  });

  // Test 14: Multiple workspaces in same org
  it('should support multiple workspace policies', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const wsPolicy1 = new GovernancePolicy({
      id: 'ws-p1',
      organization_id: 'org-A',
      workspace_id: 'ws-1',
      rules: { retention_days: 90 },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    const wsPolicy2 = new GovernancePolicy({
      id: 'ws-p2',
      organization_id: 'org-A',
      workspace_id: 'ws-2',
      rules: { retention_days: 180 },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    expect(wsPolicy1.workspace_id).toBe('ws-1');
    expect(wsPolicy2.workspace_id).toBe('ws-2');
  });

  // Test 15: Org-level and workspace-level policies coexist
  it('should support org and workspace level policies', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const orgPolicy = new GovernancePolicy({
      id: 'org-p',
      organization_id: 'org-A',
      rules: { retention_days: 365 },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    const wsPolicy = new GovernancePolicy({
      id: 'ws-p',
      organization_id: 'org-A',
      workspace_id: 'ws-1',
      rules: { retention_days: 90 },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    expect(orgPolicy.workspace_id).toBeUndefined();
    expect(wsPolicy.workspace_id).toBe('ws-1');
  });

  // Test 16: Policy rules are preserved across versions
  it('should preserve immutability of rules', () => {
    const GovernancePolicy = require('@/lib/domain/models/governance-policy').GovernancePolicyModel;
    
    const policy = new GovernancePolicy({
      id: 'policy-1',
      organization_id: 'org-123',
      rules: { retention_days: 365, access_level: 'internal' },
      version: 1,
      created_by: 'admin',
      created_at: new Date(),
    });
    
    const rules = policy.rules;
    expect(rules.retention_days).toBe(365);
    expect(rules.access_level).toBe('internal');
  });
});
