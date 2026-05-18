/**
 * Governance Policy Engine (Plan 06-02)
 * 
 * Evaluates and merges governance policies at runtime.
 * Supports policy inheritance: org-level baseline + workspace-level overrides
 */

import type { GovernancePolicy, GovernancePolicyRules } from '@/lib/domain/models/governance-policy';

export class GovernancePolicyEngine {
  // Simple in-memory cache with TTL
  private policyCache = new Map<string, GovernancePolicy[]>();
  private cacheExpiry = 5 * 60 * 1000; // 5 minutes

  /**
   * Merge org and workspace policies
   * Workspace rules override org rules
   */
  mergePolicies(
    orgRules: GovernancePolicyRules,
    workspaceRules?: GovernancePolicyRules
  ): GovernancePolicyRules {
    if (!workspaceRules) {
      return orgRules;
    }

    // Workspace rules override org rules
    return {
      ...orgRules,
      ...workspaceRules,
    };
  }

  /**
   * Evaluate policies with inheritance
   * Returns merged rules with workspace overrides applied
   */
  evaluatePolicies(policies: GovernancePolicy[]): GovernancePolicyRules {
    const orgPolicy = policies.find(p => !p.workspace_id);
    const workspacePolicy = policies.find(p => p.workspace_id);

    const orgRules = orgPolicy?.rules || {};
    const workspaceRules = workspacePolicy?.rules || {};

    return this.mergePolicies(orgRules, workspaceRules);
  }

  /**
   * Evaluate retention policy specifically
   */
  evaluateRetentionPolicy(policy: GovernancePolicy): { retention_days: number } {
    const { retention_days = 365 } = policy.rules;

    if (retention_days < 0) {
      throw new Error('retention_days must be >= 0');
    }

    return { retention_days };
  }

  /**
   * Get policies for a given organization and workspace context
   */
  getPoliciesForContext(
    organizationId: string,
    workspaceId?: string
  ): GovernancePolicy[] {
    const cacheKey = `${organizationId}:${workspaceId || 'default'}`;

    if (this.policyCache.has(cacheKey)) {
      return this.policyCache.get(cacheKey) || [];
    }

    // In a real implementation, this would query the database
    // For now, return empty array (will be populated by repository)
    return [];
  }

  /**
   * Cache policies
   */
  setPoliciesInCache(
    organizationId: string,
    workspaceId: string | undefined,
    policies: GovernancePolicy[]
  ): void {
    const cacheKey = `${organizationId}:${workspaceId || 'default'}`;
    this.policyCache.set(cacheKey, policies);

    // Auto-expire cache
    setTimeout(() => this.policyCache.delete(cacheKey), this.cacheExpiry);
  }

  /**
   * Clear cache (useful for testing or when policies change)
   */
  clearCache(): void {
    this.policyCache.clear();
  }

  /**
   * Validate policy rules
   */
  validateRules(rules: GovernancePolicyRules): string[] {
    const errors: string[] = [];

    if (rules.retention_days !== undefined && rules.retention_days < 0) {
      errors.push('retention_days must be >= 0');
    }

    if (rules.access_level && !['internal', 'restricted', 'public'].includes(rules.access_level)) {
      errors.push('Invalid access_level');
    }

    if (rules.audit_depth && !['basic', 'full', 'forensic'].includes(rules.audit_depth)) {
      errors.push('Invalid audit_depth');
    }

    if (rules.evidence_classification && !['public', 'internal', 'confidential'].includes(rules.evidence_classification)) {
      errors.push('Invalid evidence_classification');
    }

    return errors;
  }
}
