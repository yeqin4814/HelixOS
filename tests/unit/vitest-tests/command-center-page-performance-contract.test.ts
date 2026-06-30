import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const COMMAND_CENTER_PAGE_PATH = path.join(process.cwd(), 'app/command-center/page.tsx');

describe('Command Center performance contract (M11-3)', () => {
  it('does not use runtime dynamic imports for action handlers', () => {
    const source = fs.readFileSync(COMMAND_CENTER_PAGE_PATH, 'utf-8');

    expect(source).not.toMatch(/await\s+import\(/);
    expect(source).not.toMatch(/await\s+import\(['"]@\/lib\/actions\//);
  });

  it('defines explicit lazy loading and error fallback around RiskHeatmap', () => {
    const source = fs.readFileSync(COMMAND_CENTER_PAGE_PATH, 'utf-8');

    expect(source).toMatch(/const\s+RiskHeatmap\s*=\s*dynamic\(/);
    expect(source).toMatch(/loading:\s*\(\)\s*=>/);
    expect(source).toMatch(/class\s+CommandCenterWidgetErrorBoundary\s+extends\s+React\.Component/);
    expect(source).toMatch(/<CommandCenterWidgetErrorBoundary/);
    expect(source).toMatch(/Risk heatmap unavailable\./);
  });
});
