import { describe, it, expect } from 'vitest';
import { generateRouteFiles } from '../src/generate-routes';
import type { ModuleManifest } from '@helix/plugins';

describe('generateRouteFiles', () => {
  const manifest: ModuleManifest = {
    id: 'observability', name: 'Observability', version: '1.0.0', description: '',
    navigation: [],
    routes: [
      { path: '/observability', component: '@helix/observability/pages/main' },
      { path: '/observability/benchmark', component: '@helix/observability/pages/benchmark' },
    ],
    apiRoutes: [
      { path: '/api/observability/metrics', handler: '@helix/observability/api/metrics' },
    ],
    migrations: [], requires: [], dependencies: {}, personas: [],
    events: { publishes: [], subscribes: [] },
  };

  it('generates page files for each route', () => {
    const files = generateRouteFiles([manifest]);
    expect(files).toContainEqual({
      path: 'app/observability/page.tsx',
      content: expect.stringContaining("export { default } from '@helix/observability/pages/main'"),
    });
    expect(files).toContainEqual({
      path: 'app/observability/benchmark/page.tsx',
      content: expect.stringContaining("export { default } from '@helix/observability/pages/benchmark'"),
    });
  });

  it('generates API route files', () => {
    const files = generateRouteFiles([manifest]);
    expect(files).toContainEqual({
      path: 'app/api/observability/metrics/route.ts',
      content: expect.stringContaining("@helix/observability/api/metrics"),
    });
  });

  it('handles multiple modules without conflicts', () => {
    const manifest2: ModuleManifest = {
      ...manifest,
      id: 'quality',
      routes: [{ path: '/quality', component: '@helix/quality/pages/main' }],
      apiRoutes: [],
    };
    const files = generateRouteFiles([manifest, manifest2]);
    const pagePaths = files.map(f => f.path);
    expect(pagePaths).toContain('app/observability/page.tsx');
    expect(pagePaths).toContain('app/quality/page.tsx');
  });
});
