export interface ComponentSizeAnalysis {
  filePath: string;
  lines: number;
  exports: number;
  hooks: number;
  jsx: boolean;
}

export interface ComponentSizeReport {
  results: ComponentSizeAnalysis[];
  threshold: number;
}

export function analyzeComponentSize(filePath: string, content: string): ComponentSizeAnalysis {
  const lineCount = content.split('\n').length;

  // Count exported components: `export function`, `export const`, `export default`
  const exportMatches = content.match(/\bexport\s+(default\s+)?(?:function|const|class)\b/g);
  const exports = exportMatches ? exportMatches.length : 0;

  // Count hook calls: useState, useEffect, useMemo, useCallback, useRef, useContext, custom use*
  const hookMatches = content.match(/\buse[A-Z]\w*\s*\(/g);
  const hooks = hookMatches ? hookMatches.length : 0;

  // Detect JSX: look for < followed by uppercase or lowercase tag with >
  const jsx = /<[A-Za-z][A-Za-z0-9.]*[\s/>]/.test(content);

  return { filePath, lines: lineCount, exports, hooks, jsx };
}

export function formatSizeReport(report: ComponentSizeReport): string {
  const { results, threshold } = report;

  const oversized = results
    .filter((r) => r.lines > threshold)
    .sort((a, b) => b.lines - a.lines);

  const header = `Component Size Report (threshold: ${threshold} lines)`;
  const separator = '='.repeat(header.length);

  if (oversized.length === 0) {
    return [header, separator, '', 'No oversized components found.'].join('\n');
  }

  const tableHeader = '| File | Lines | Exports | Hooks | JSX |';
  const tableSep = '|------|-------|---------|-------|-----|';
  const rows = oversized.map(
    (r) => `| ${r.filePath} | ${r.lines} | ${r.exports} | ${r.hooks} | ${r.jsx ? '✓' : '✗'} |`
  );

  return [header, separator, '', tableHeader, tableSep, ...rows].join('\n');
}
