import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

describe('Suite packages', () => {
  const suitesDir = join(__dirname, '..');

  describe('@helix/suite-data-office', () => {
    const pkgPath = join(suitesDir, 'data-office/package.json');
    it('exists', () => expect(existsSync(pkgPath)).toBe(true));
    it('has correct name', () => {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      expect(pkg.name).toBe('@helix/suite-data-office');
    });
    it('includes observability, quality, triage, lineage, omop, contracts, command-center', () => {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      expect(pkg.dependencies['@helix/observability']).toBeDefined();
      expect(pkg.dependencies['@helix/quality']).toBeDefined();
      expect(pkg.dependencies['@helix/triage']).toBeDefined();
      expect(pkg.dependencies['@helix/lineage']).toBeDefined();
      expect(pkg.dependencies['@helix/omop']).toBeDefined();
      expect(pkg.dependencies['@helix/contracts']).toBeDefined();
      expect(pkg.dependencies['@helix/command-center']).toBeDefined();
    });
  });

  describe('@helix/suite-research', () => {
    const pkgPath = join(suitesDir, 'research/package.json');
    it('exists', () => expect(existsSync(pkgPath)).toBe(true));
    it('has correct name', () => {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      expect(pkg.name).toBe('@helix/suite-research');
    });
    it('includes research, evidence-center, easl', () => {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      expect(pkg.dependencies['@helix/research']).toBeDefined();
      expect(pkg.dependencies['@helix/evidence-center']).toBeDefined();
      expect(pkg.dependencies['@helix/easl']).toBeDefined();
    });
  });

  describe('@helix/suite-business', () => {
    const pkgPath = join(suitesDir, 'business/package.json');
    it('exists', () => expect(existsSync(pkgPath)).toBe(true));
    it('has correct name', () => {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      expect(pkg.name).toBe('@helix/suite-business');
    });
    it('includes insights, marketplace, canvas', () => {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      expect(pkg.dependencies['@helix/insights']).toBeDefined();
      expect(pkg.dependencies['@helix/marketplace']).toBeDefined();
      expect(pkg.dependencies['@helix/canvas']).toBeDefined();
    });
  });
});
