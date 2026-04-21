import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';

describe('@helix/ui package', () => {
  const pkgDir = join(__dirname, '..');

  it('has package.json with correct name', () => {
    const pkg = JSON.parse(
      require('fs').readFileSync(join(pkgDir, 'package.json'), 'utf-8')
    );
    expect(pkg.name).toBe('@helix/ui');
  });

  it('has src directory with component files', () => {
    const srcDir = join(pkgDir, 'src');
    expect(existsSync(srcDir)).toBe(true);
    const files = readdirSync(srcDir).filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(0);
  });

  it('has index.ts barrel export', () => {
    expect(existsSync(join(pkgDir, 'src', 'index.ts'))).toBe(true);
  });

  it('exports InlineStatus component', () => {
    const indexContent = require('fs').readFileSync(
      join(pkgDir, 'src', 'index.ts'),
      'utf-8'
    );
    expect(indexContent).toContain('inline-status');
  });
});
