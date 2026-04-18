import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/evidence-center manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('evidence-center');
  });
  it('is restricted to scientist persona', () => {
    expect(manifest.personas).toContain('scientist');
  });
  it('has route for /evidence-center', () => {
    expect(manifest.routes.some(r => r.path === '/evidence-center')).toBe(true);
  });
  it('has mammoth dependency', () => {
    expect(manifest.dependencies).toHaveProperty('mammoth');
  });
});
