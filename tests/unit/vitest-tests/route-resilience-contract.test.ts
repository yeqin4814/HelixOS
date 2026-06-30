import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const INSIGHTS_PAGE = path.join(process.cwd(), 'app/insights/page.tsx');
const EVIDENCE_CENTER_PAGE = path.join(process.cwd(), 'app/evidence-center/page.tsx');
const COMMAND_CENTER_PAGE = path.join(process.cwd(), 'app/command-center/page.tsx');
const MARKETPLACE_PAGE = path.join(process.cwd(), 'app/marketplace/page.tsx');
const ROUTE_RESILIENCE_BOUNDARY = path.join(process.cwd(), 'components/layout/route-resilience-boundary.tsx');

describe('Route resilience contract (M11-6)', () => {
  for (const [label, filePath] of [
    ['Command Center', COMMAND_CENTER_PAGE],
    ['Marketplace', MARKETPLACE_PAGE],
    ['Insights', INSIGHTS_PAGE],
    ['Evidence Center', EVIDENCE_CENTER_PAGE],
  ] as const) {
    it(`wraps ${label} with a route resilience boundary`, () => {
      const source = fs.readFileSync(filePath, 'utf-8');

      expect(source).toMatch(/RouteResilienceBoundary/);
      expect(source).toMatch(/routeFallbackTitle/);
    });
  }

  it('exposes a query-param failure probe in the shared boundary', () => {
    const source = fs.readFileSync(ROUTE_RESILIENCE_BOUNDARY, 'utf-8');

    expect(source).toMatch(/routeResilienceFail/);
    expect(source).toMatch(/RouteResilienceProbe/);
  });
});
