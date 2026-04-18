import { describe, it, expect } from 'vitest';
import { validateCustomerManifest } from '../src/validate-manifest';
import type { CustomerManifest } from '../src/manifest-schema';

describe('Customer manifest validation', () => {
  const validManifest: CustomerManifest = {
    customer: {
      id: 'pharma-co-123',
      name: 'PharmaCo',
      tier: 'enterprise',
      cloud: 'aws',
      region: 'us-east-1',
    },
    modules: ['@helix/observability@^1.0.0', '@helix/quality@^1.0.0'],
    suites: [],
    personas: ['admin', 'operations_lead'],
    branding: {
      appName: 'PharmaCo Data Platform',
    },
    features: {},
    env: {},
  };

  it('validates a correct customer manifest', () => {
    const result = validateCustomerManifest(validManifest);
    expect(result.valid).toBe(true);
  });

  it('rejects manifest without customer id', () => {
    const bad = { ...validManifest, customer: { ...validManifest.customer, id: '' } };
    const result = validateCustomerManifest(bad);
    expect(result.valid).toBe(false);
  });

  it('rejects manifest with invalid module format', () => {
    const bad = { ...validManifest, modules: ['not-a-helix-package'] };
    const result = validateCustomerManifest(bad);
    expect(result.valid).toBe(false);
  });

  it('rejects manifest with no modules and no suites', () => {
    const bad = { ...validManifest, modules: [], suites: [] };
    const result = validateCustomerManifest(bad);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('at least one module or suite'))).toBe(true);
  });

  it('rejects invalid cloud provider', () => {
    const bad = {
      ...validManifest,
      customer: { ...validManifest.customer, cloud: 'digitalocean' as any },
    };
    const result = validateCustomerManifest(bad);
    expect(result.valid).toBe(false);
  });

  it('rejects invalid tier', () => {
    const bad = {
      ...validManifest,
      customer: { ...validManifest.customer, tier: 'free' as any },
    };
    const result = validateCustomerManifest(bad);
    expect(result.valid).toBe(false);
  });

  it('accepts manifest with suites instead of modules', () => {
    const withSuites = { ...validManifest, modules: [], suites: ['@helix/suite-data-office'] };
    const result = validateCustomerManifest(withSuites);
    expect(result.valid).toBe(true);
  });
});
