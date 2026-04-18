import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/insights manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('insights');
  });
  it('is restricted to business_user persona', () => {
    expect(manifest.personas).toContain('business_user');
  });
  it('has route for /insights', () => {
    expect(manifest.routes.some(r => r.path === '/insights')).toBe(true);
  });
  it('declares recharts dependency', () => {
    expect(manifest.dependencies).toHaveProperty('recharts');
  });
});
