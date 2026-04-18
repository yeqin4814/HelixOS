import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { validateCustomerManifest } from '../../packages/tools/customer-builder/src/validate-manifest';

describe('Dogfood: helix-internal manifest', () => {
  const manifestPath = join(__dirname, '../../customers/helix-internal/helix.manifest.json');

  it('is valid', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    const result = validateCustomerManifest(manifest);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('includes all 16 domain modules', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    expect(manifest.modules).toHaveLength(16);
  });

  it('includes all 7 personas', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    expect(manifest.personas).toHaveLength(7);
  });
});
