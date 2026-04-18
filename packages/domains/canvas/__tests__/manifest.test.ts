import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/canvas manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('canvas');
  });
  it('is restricted to cdo persona', () => {
    expect(manifest.personas).toContain('cdo');
  });
  it('has route for /canvas', () => {
    expect(manifest.routes.some(r => r.path === '/canvas')).toBe(true);
  });
});
