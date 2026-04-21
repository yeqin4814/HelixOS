import { describe, it, expect } from 'vitest';
import {
  DEFAULT_BUDGETS,
  checkBundleBudget,
  formatBundleReport,
  type BundleBudget,
  type BundleCheckResult,
} from '@/lib/build/bundle-budget';

describe('bundle-budget', () => {
  describe('DEFAULT_BUDGETS', () => {
    it('has 3 entries', () => {
      expect(DEFAULT_BUDGETS).toHaveLength(3);
    });
  });

  describe('checkBundleBudget', () => {
    it("returns 'ok' when under warnSizeKB", () => {
      const result = checkBundleBudget('main', 100);
      expect(result.status).toBe('ok');
      expect(result.sizeKB).toBe(100);
      expect(result.name).toBe('main');
    });

    it("returns 'warn' when between warnSizeKB and maxSizeKB", () => {
      const result = checkBundleBudget('main', 220);
      expect(result.status).toBe('warn');
    });

    it("returns 'over' when above maxSizeKB", () => {
      const result = checkBundleBudget('main', 300);
      expect(result.status).toBe('over');
    });

    it('uses custom budgets', () => {
      const custom: BundleBudget[] = [
        { name: 'custom', maxSizeKB: 50, warnSizeKB: 30 },
      ];
      const result = checkBundleBudget('custom', 40, custom);
      expect(result.status).toBe('warn');
      expect(result.budget).toEqual(custom[0]);
    });

    it('falls back to a default budget for unknown names', () => {
      const result = checkBundleBudget('unknown-chunk', 100);
      expect(result).toBeDefined();
      expect(result.status).toBeDefined();
    });
  });

  describe('formatBundleReport', () => {
    it('includes all results', () => {
      const results: BundleCheckResult[] = [
        { name: 'main', sizeKB: 100, budget: DEFAULT_BUDGETS[0], status: 'ok' },
        { name: 'vendor', sizeKB: 450, budget: DEFAULT_BUDGETS[1], status: 'warn' },
      ];
      const report = formatBundleReport(results);
      expect(report).toContain('main');
      expect(report).toContain('vendor');
    });

    it("marks 'over' entries clearly", () => {
      const results: BundleCheckResult[] = [
        { name: 'main', sizeKB: 300, budget: DEFAULT_BUDGETS[0], status: 'over' },
      ];
      const report = formatBundleReport(results);
      expect(report).toMatch(/over|OVER|exceeded|EXCEEDED|❌|✗|FAIL/i);
    });
  });
});
