import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const EVIDENCE_CENTER_PAGE = path.join(process.cwd(), 'app/evidence-center/page.tsx');
const STORE_OWNERSHIP_MAP = path.join(process.cwd(), 'docs/architecture/store-ownership-map.md');

describe('Store ownership contract (M11-5)', () => {
  it('checks in a store ownership map with route ownership entries', () => {
    expect(fs.existsSync(STORE_OWNERSHIP_MAP)).toBe(true);

    const source = fs.readFileSync(STORE_OWNERSHIP_MAP, 'utf-8');
    expect(source).toMatch(/#\s*Store Ownership Map/i);
    expect(source).toMatch(/Evidence Center/i);
    expect(source).toMatch(/Research Notebook/i);
    expect(source).toMatch(/Protocol/i);
  });

  it('keeps evidence-center route free of legacy protocol store imports', () => {
    const source = fs.readFileSync(EVIDENCE_CENTER_PAGE, 'utf-8');

    expect(source).not.toMatch(/protocol-store\.legacy/);
    expect(source).not.toMatch(/from\s+['"]@\/lib\/stores\/protocol-store['"]/);
  });
});
