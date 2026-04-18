import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/jarvis manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('jarvis');
  });
  it('is restricted to president persona', () => {
    expect(manifest.personas).toContain('president');
  });
  it('declares three.js dependencies', () => {
    expect(manifest.dependencies).toHaveProperty('three');
    expect(manifest.dependencies).toHaveProperty('@react-three/fiber');
    expect(manifest.dependencies).toHaveProperty('@react-three/drei');
  });
  it('has route for /jarvis', () => {
    expect(manifest.routes.some(r => r.path === '/jarvis')).toBe(true);
  });
});
