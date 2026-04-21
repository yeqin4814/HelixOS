import { describe, it, expect } from 'vitest';
import type { ModuleManifest, NavigationEntry, RouteEntry } from '../src/module-manifest';
import { validateManifest } from '../src/module-manifest';

describe('ModuleManifest', () => {
  const validManifest: ModuleManifest = {
    id: 'observability',
    name: 'Observability Suite',
    version: '1.0.0',
    description: 'Data health monitoring',
    navigation: [
      {
        name: 'Observability',
        href: '/observability',
        icon: 'ActivitySquare',
        section: 'Workspace',
        personas: ['operations_lead'],
      },
    ],
    routes: [
      { path: '/observability', component: '@helix/observability/pages/main' },
    ],
    apiRoutes: [],
    migrations: [],
    requires: ['@helix/db', '@helix/auth'],
    dependencies: { langfuse: '^3.38.20' },
    personas: ['operations_lead'],
    events: { publishes: [], subscribes: [] },
  };

  it('validates a correct manifest', () => {
    const result = validateManifest(validManifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects manifest without id', () => {
    const bad = { ...validManifest, id: '' };
    const result = validateManifest(bad);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('id is required');
  });

  it('rejects manifest with invalid version', () => {
    const bad = { ...validManifest, version: 'not-semver' };
    const result = validateManifest(bad);
    expect(result.valid).toBe(false);
  });

  it('rejects manifest with empty navigation name', () => {
    const bad: ModuleManifest = {
      ...validManifest,
      navigation: [{ ...validManifest.navigation[0], name: '' }],
    };
    const result = validateManifest(bad);
    expect(result.valid).toBe(false);
  });

  it('rejects manifest with duplicate route paths', () => {
    const bad: ModuleManifest = {
      ...validManifest,
      routes: [
        { path: '/observability', component: 'a' },
        { path: '/observability', component: 'b' },
      ],
    };
    const result = validateManifest(bad);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('duplicate'))).toBe(true);
  });

  it('rejects manifest with route path not starting with /', () => {
    const bad: ModuleManifest = {
      ...validManifest,
      routes: [{ path: 'observability', component: 'a' }],
    };
    const result = validateManifest(bad);
    expect(result.valid).toBe(false);
  });
});
