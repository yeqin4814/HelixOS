import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/command-center manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('command-center');
  });
  it('is restricted to president persona', () => {
    expect(manifest.personas).toContain('president');
  });
  it('has route for /command-center', () => {
    expect(manifest.routes.some(r => r.path === '/command-center')).toBe(true);
  });
});
