import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/triage manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('triage');
  });
  it('is restricted to operations_lead persona', () => {
    expect(manifest.personas).toContain('operations_lead');
  });
  it('has route for /triage-hub', () => {
    expect(manifest.routes.some(r => r.path === '/triage-hub')).toBe(true);
  });
});
