import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/contracts manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('contracts');
  });
  it('is restricted to admin persona', () => {
    expect(manifest.personas).toContain('admin');
  });
  it('has route for /contracts', () => {
    expect(manifest.routes.some(r => r.path === '/contracts')).toBe(true);
  });
});
