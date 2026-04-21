import { describe, it, expect } from 'vitest';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';

describe('@helix/marketplace manifest', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('marketplace');
  });
  it('includes admin persona', () => {
    expect(manifest.personas).toContain('admin');
  });
  it('includes operations_lead persona', () => {
    expect(manifest.personas).toContain('operations_lead');
  });
  it('has route for /marketplace', () => {
    expect(manifest.routes.some(r => r.path === '/marketplace')).toBe(true);
  });
  it('has route for /agentic-marketplace', () => {
    expect(manifest.routes.some(r => r.path === '/agentic-marketplace')).toBe(true);
  });
});
