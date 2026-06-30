import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const NOTEBOOK_PAGE_PATH = path.join(process.cwd(), 'app/notebook/page.tsx');

describe('Notebook page performance contract (M11-3 NB)', () => {
  it('does not use runtime dynamic imports for research action handlers', () => {
    const source = fs.readFileSync(NOTEBOOK_PAGE_PATH, 'utf-8');

    expect(source).not.toMatch(/await\s+import\(['"]@\/lib\/actions\/research\//);
    expect(source).toMatch(/import\s*\{\s*generateSynthesis\s*\}\s*from\s*['"]@\/lib\/actions\/research\/synthesis-agent-actions['"]/);
    expect(source).toMatch(/import\s*\{\s*updateWikiSection,\s*deleteWikiSection\s*\}\s*from\s*['"]@\/lib\/actions\/research\/wiki-actions['"]/);
    expect(source).toMatch(/import\s*\{\s*sendNotebookChatMessage\s*\}\s*from\s*['"]@\/lib\/actions\/research\/chat-agent-actions['"]/);
  });

  it('defines explicit lazy boundaries for notebook tabs', () => {
    const source = fs.readFileSync(NOTEBOOK_PAGE_PATH, 'utf-8');

    expect(source).toMatch(/const\s+DiscoverTab\s*=\s*dynamic\(/);
    expect(source).toMatch(/const\s+ReviewTab\s*=\s*dynamic\(/);
    expect(source).toMatch(/const\s+SynthesizeTab\s*=\s*dynamic\(/);
    expect(source).toMatch(/loading:\s*\(\)\s*=>\s*tabLoadingFallback/);
    expect(source).toMatch(/<ErrorBoundary/);
  });
});
