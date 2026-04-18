import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/quality manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('quality');
  });
  it('is restricted to operations_lead persona', () => {
    expect(manifest.personas).toContain('operations_lead');
  });
  it('has route for /quality', () => {
    expect(manifest.routes.some(r => r.path === '/quality')).toBe(true);
  });
});
