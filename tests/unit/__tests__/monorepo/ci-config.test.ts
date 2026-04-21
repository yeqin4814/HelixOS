import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

describe('CI configuration', () => {
  const rootDir = join(__dirname, '../..');

  it('has publish-packages workflow', () => {
    expect(existsSync(join(rootDir, '.github/workflows/publish-packages.yml'))).toBe(true);
  });

  it('publish workflow triggers on packages changes', () => {
    const content = readFileSync(join(rootDir, '.github/workflows/publish-packages.yml'), 'utf-8');
    expect(content).toContain('packages/**');
  });

  it('publish workflow uses GitHub Packages registry', () => {
    const content = readFileSync(join(rootDir, '.github/workflows/publish-packages.yml'), 'utf-8');
    expect(content).toContain('npm.pkg.github.com');
  });

  it('has build-customer workflow', () => {
    expect(existsSync(join(rootDir, '.github/workflows/build-customer.yml'))).toBe(true);
  });

  it('build-customer workflow is manually triggered', () => {
    const content = readFileSync(join(rootDir, '.github/workflows/build-customer.yml'), 'utf-8');
    expect(content).toContain('workflow_dispatch');
  });

  it('build-customer workflow accepts customer_id input', () => {
    const content = readFileSync(join(rootDir, '.github/workflows/build-customer.yml'), 'utf-8');
    expect(content).toContain('customer_id');
  });
});
