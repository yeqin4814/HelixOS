import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';

describe('@helix/auth package', () => {
  const pkgDir = join(__dirname, '..');

  it('has package.json with correct name', () => {
    const pkg = JSON.parse(
      require('fs').readFileSync(join(pkgDir, 'package.json'), 'utf-8')
    );
    expect(pkg.name).toBe('@helix/auth');
  });

  it('has src directory with auth files', () => {
    const srcDir = join(pkgDir, 'src');
    expect(existsSync(srcDir)).toBe(true);
    const files = readdirSync(srcDir).filter(f => f.endsWith('.ts') || f.endsWith('.tsx'));
    expect(files.length).toBeGreaterThanOrEqual(2);
  });

  it('has index.ts barrel export', () => {
    expect(existsSync(join(pkgDir, 'src', 'index.ts'))).toBe(true);
  });
});
