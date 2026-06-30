import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const MARKETPLACE_ROUTE_DIR = path.join(process.cwd(), 'app/marketplace');
const MARKETPLACE_ACTION_FILE = path.join(process.cwd(), 'lib/actions/marketplace-actions.ts');
const DEPRECATED_IMPORT_PATTERN = /from\s+['"]@\/lib\/services\/marketplace-om['"]/;

function collectTypeScriptFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTypeScriptFiles(fullPath));
      continue;
    }
    if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

describe('Marketplace seam conformance (M11-4)', () => {
  it('route/action layer does not import deprecated marketplace-om facade', () => {
    const filesToCheck = [
      ...collectTypeScriptFiles(MARKETPLACE_ROUTE_DIR),
      MARKETPLACE_ACTION_FILE,
    ];

    const violators = filesToCheck.filter((filePath) => {
      const source = fs.readFileSync(filePath, 'utf-8');
      return DEPRECATED_IMPORT_PATTERN.test(source);
    });

    expect(violators).toEqual([]);
  });
});
