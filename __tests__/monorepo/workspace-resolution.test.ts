import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

describe('Turborepo workspace', () => {
  const root = join(__dirname, '../..');

  it('package.json declares workspaces', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf-8'));
    expect(pkg.workspaces).toBeDefined();
    expect(pkg.workspaces).toContain('packages/core/*');
    expect(pkg.workspaces).toContain('packages/domains/*');
    expect(pkg.workspaces).toContain('packages/suites/*');
    expect(pkg.workspaces).toContain('packages/tools/*');
  });

  it('turbo.json exists with build pipeline', () => {
    const turbo = JSON.parse(readFileSync(join(root, 'turbo.json'), 'utf-8'));
    expect(turbo.tasks.build).toBeDefined();
    expect(turbo.tasks.build.dependsOn).toContain('^build');
    expect(turbo.tasks.test).toBeDefined();
    expect(turbo.tasks.typecheck).toBeDefined();
  });

  it('shared tsconfig.base.json exists', () => {
    expect(existsSync(join(root, 'packages/core/config/tsconfig.base.json'))).toBe(true);
  });

  it('shared tsconfig.react.json extends base', () => {
    const tsconfig = JSON.parse(
      readFileSync(join(root, 'packages/core/config/tsconfig.react.json'), 'utf-8')
    );
    expect(tsconfig.extends).toBe('./tsconfig.base.json');
    expect(tsconfig.compilerOptions.jsx).toBe('react-jsx');
  });
});
