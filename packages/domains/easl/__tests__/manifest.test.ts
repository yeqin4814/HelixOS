import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/easl manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('easl');
  });
  it('includes scientist persona', () => {
    expect(manifest.personas).toContain('scientist');
  });
  it('has route for /easl-center', () => {
    expect(manifest.routes.some(r => r.path === '/easl-center')).toBe(true);
  });
});
