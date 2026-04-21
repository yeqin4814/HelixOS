import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/ai-registry manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('ai-registry');
  });
  it('includes cdo persona', () => {
    expect(manifest.personas).toContain('cdo');
  });
  it('has route for /ai-model-registry', () => {
    expect(manifest.routes.some(r => r.path === '/ai-model-registry')).toBe(true);
  });
});
