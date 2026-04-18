import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/policy manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('policy');
  });
  it('is restricted to admin persona', () => {
    expect(manifest.personas).toContain('admin');
  });
  it('has route for /policies', () => {
    expect(manifest.routes.some(r => r.path === '/policies')).toBe(true);
  });
  it('has route for /governance', () => {
    expect(manifest.routes.some(r => r.path === '/governance')).toBe(true);
  });
});
