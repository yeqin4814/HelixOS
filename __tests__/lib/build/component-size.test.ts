import { describe, it, expect } from 'vitest';
import {
  analyzeComponentSize,
  formatSizeReport,
  type ComponentSizeAnalysis,
  type ComponentSizeReport,
} from '@/lib/build/component-size';

const SMALL_COMPONENT = `
import React from 'react';

export function Button({ label }: { label: string }) {
  return <button>{label}</button>;
}
`.trim();

const COMPONENT_WITH_HOOKS = `
import React, { useState, useEffect } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = String(count);
  }, [count]);

  return (
    <div>
      <span>{count}</span>
      <button onClick={() => setCount(c => c + 1)}>+</button>
    </div>
  );
}
`.trim();

const MULTI_EXPORT = `
import React from 'react';

export function Header() {
  return <header><h1>Title</h1></header>;
}

export function Footer() {
  return <footer><p>Footer</p></footer>;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
`.trim();

function makeLargeComponent(lines: number): string {
  const parts = [
    'import React from "react";',
    '',
    'export function Large() {',
    '  return (',
    '    <div>',
  ];
  for (let i = 0; i < lines - 8; i++) {
    parts.push(`      <p>Line ${i}</p>`);
  }
  parts.push('    </div>', '  );', '}');
  return parts.join('\n');
}

describe('component-size', () => {
  describe('analyzeComponentSize', () => {
    it('returns line count', () => {
      const result = analyzeComponentSize('Button.tsx', SMALL_COMPONENT);
      expect(result.lines).toBe(SMALL_COMPONENT.split('\n').length);
    });

    it('counts exported components', () => {
      const result = analyzeComponentSize('Button.tsx', SMALL_COMPONENT);
      expect(result.exports).toBe(1);
    });

    it('counts multiple exports including default', () => {
      const result = analyzeComponentSize('Layout.tsx', MULTI_EXPORT);
      expect(result.exports).toBe(3);
    });

    it('counts hooks used', () => {
      const result = analyzeComponentSize('Counter.tsx', COMPONENT_WITH_HOOKS);
      expect(result.hooks).toBe(2);
    });

    it('returns zero hooks when none used', () => {
      const result = analyzeComponentSize('Button.tsx', SMALL_COMPONENT);
      expect(result.hooks).toBe(0);
    });

    it('detects JSX presence', () => {
      const result = analyzeComponentSize('Button.tsx', SMALL_COMPONENT);
      expect(result.jsx).toBe(true);
    });

    it('detects no JSX in non-component files', () => {
      const result = analyzeComponentSize('utils.ts', 'export const x = 1;\nexport const y = 2;');
      expect(result.jsx).toBe(false);
    });

    it('includes filePath in result', () => {
      const result = analyzeComponentSize('src/Button.tsx', SMALL_COMPONENT);
      expect(result.filePath).toBe('src/Button.tsx');
    });
  });

  describe('ComponentSizeReport', () => {
    it('flags components over default threshold (500 lines)', () => {
      const large = makeLargeComponent(600);
      const analysis = analyzeComponentSize('Large.tsx', large);
      const report: ComponentSizeReport = {
        results: [analysis],
        threshold: 500,
      };
      expect(report.results[0].lines).toBeGreaterThan(500);
    });

    it('does not flag components under threshold', () => {
      const analysis = analyzeComponentSize('Button.tsx', SMALL_COMPONENT);
      const report: ComponentSizeReport = {
        results: [analysis],
        threshold: 500,
      };
      expect(report.results[0].lines).toBeLessThan(500);
    });
  });

  describe('formatSizeReport', () => {
    it('produces markdown table output', () => {
      const results: ComponentSizeAnalysis[] = [
        { filePath: 'Big.tsx', lines: 800, exports: 2, hooks: 5, jsx: true },
        { filePath: 'Small.tsx', lines: 50, exports: 1, hooks: 0, jsx: true },
      ];
      const report: ComponentSizeReport = { results, threshold: 500 };
      const output = formatSizeReport(report);
      expect(output).toContain('Big.tsx');
      expect(output).toContain('800');
    });

    it('only shows components over threshold', () => {
      const results: ComponentSizeAnalysis[] = [
        { filePath: 'Big.tsx', lines: 800, exports: 2, hooks: 5, jsx: true },
        { filePath: 'Small.tsx', lines: 50, exports: 1, hooks: 0, jsx: true },
      ];
      const report: ComponentSizeReport = { results, threshold: 500 };
      const output = formatSizeReport(report);
      expect(output).toContain('Big.tsx');
      expect(output).not.toContain('Small.tsx');
    });

    it('sorts by line count descending', () => {
      const results: ComponentSizeAnalysis[] = [
        { filePath: 'Medium.tsx', lines: 600, exports: 1, hooks: 2, jsx: true },
        { filePath: 'Huge.tsx', lines: 1200, exports: 3, hooks: 8, jsx: true },
        { filePath: 'Big.tsx', lines: 800, exports: 2, hooks: 5, jsx: true },
      ];
      const report: ComponentSizeReport = { results, threshold: 500 };
      const output = formatSizeReport(report);
      const hugeIdx = output.indexOf('Huge.tsx');
      const bigIdx = output.indexOf('Big.tsx');
      const medIdx = output.indexOf('Medium.tsx');
      expect(hugeIdx).toBeLessThan(bigIdx);
      expect(bigIdx).toBeLessThan(medIdx);
    });

    it('uses configurable threshold', () => {
      const results: ComponentSizeAnalysis[] = [
        { filePath: 'A.tsx', lines: 300, exports: 1, hooks: 1, jsx: true },
      ];
      const report: ComponentSizeReport = { results, threshold: 200 };
      const output = formatSizeReport(report);
      expect(output).toContain('A.tsx');
    });

    it('shows "no oversized components" when all under threshold', () => {
      const results: ComponentSizeAnalysis[] = [
        { filePath: 'Small.tsx', lines: 50, exports: 1, hooks: 0, jsx: true },
      ];
      const report: ComponentSizeReport = { results, threshold: 500 };
      const output = formatSizeReport(report);
      expect(output).toContain('No oversized components');
    });

    it('includes header with threshold info', () => {
      const report: ComponentSizeReport = { results: [], threshold: 500 };
      const output = formatSizeReport(report);
      expect(output).toContain('500');
    });
  });
});
