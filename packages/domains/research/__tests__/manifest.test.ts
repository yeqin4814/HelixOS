import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/research manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('research');
  });
  it('is restricted to scientist persona', () => {
    expect(manifest.personas).toContain('scientist');
  });
  it('has route for /research-lab', () => {
    expect(manifest.routes.some(r => r.path === '/research-lab')).toBe(true);
  });
  it('has route for /research-notebook', () => {
    expect(manifest.routes.some(r => r.path === '/research-notebook')).toBe(true);
  });
});
