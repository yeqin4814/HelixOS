import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';

describe('@helix/db package', () => {
  const pkgDir = join(__dirname, '..');

  it('has package.json with correct name', () => {
    const pkg = JSON.parse(
      require('fs').readFileSync(join(pkgDir, 'package.json'), 'utf-8')
    );
    expect(pkg.name).toBe('@helix/db');
  });

  it('has src directory with db files', () => {
    const srcDir = join(pkgDir, 'src');
    expect(existsSync(srcDir)).toBe(true);
    const files = readdirSync(srcDir).filter(f => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(0);
  });

  it('has index.ts barrel export', () => {
    expect(existsSync(join(pkgDir, 'src', 'index.ts'))).toBe(true);
  });

  it('has migrations directory', () => {
    expect(existsSync(join(pkgDir, 'migrations'))).toBe(true);
  });
});
