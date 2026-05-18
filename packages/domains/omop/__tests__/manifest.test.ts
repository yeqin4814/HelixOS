import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { validateManifest } from '@helix/plugins';
import { manifest } from '../src/module';
import { join } from 'path';

describe('@helix/omop', () => {
  it('has valid manifest', () => {
    const result = validateManifest(manifest);
    expect(result.valid).toBe(true);
  });
  it('declares correct id', () => {
    expect(manifest.id).toBe('omop');
  });
  it('exports prophesy-mapping as public API', () => {
    const indexContent = readFileSync(join(__dirname, '../src/index.ts'), 'utf-8');
    expect(indexContent).toContain('prophesy-mapping');
  });
  it('has route for /omop-conversion', () => {
    expect(manifest.routes.some(r => r.path === '/omop-conversion')).toBe(true);
  });
});
