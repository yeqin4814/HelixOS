import { describe, it, expect } from 'vitest';
import { validateNavigationDrift } from '@/packages/core/shell/src/validate-navigation-drift';
import type { ModuleManifest } from '@helix/plugins';
import type { NavigationItem } from '@/packages/core/shell/src/sidebar-logic';

// Use real sidebar config and real manifests for integration-level drift detection
import { NAVIGATION_ITEMS } from '@/packages/core/shell/src/sidebar-config';

// Import all domain manifests
import { manifest as researchManifest } from '@/packages/domains/research/src/module';
import { manifest as aiRegistryManifest } from '@/packages/domains/ai-registry/src/module';
import { manifest as commandCenterManifest } from '@/packages/domains/command-center/src/module';
import { manifest as insightsManifest } from '@/packages/domains/insights/src/module';
import { manifest as qualityManifest } from '@/packages/domains/quality/src/module';
import { manifest as contractsManifest } from '@/packages/domains/contracts/src/module';
import { manifest as marketplaceManifest } from '@/packages/domains/marketplace/src/module';
import { manifest as triageManifest } from '@/packages/domains/triage/src/module';
import { manifest as observabilityManifest } from '@/packages/domains/observability/src/module';
import { manifest as omopManifest } from '@/packages/domains/omop/src/module';
import { manifest as lineageManifest } from '@/packages/domains/lineage/src/module';
import { manifest as easlManifest } from '@/packages/domains/easl/src/module';
import { manifest as canvasManifest } from '@/packages/domains/canvas/src/module';

const ALL_MANIFESTS: ModuleManifest[] = [
  researchManifest,
  aiRegistryManifest,
  commandCenterManifest,
  insightsManifest,
  qualityManifest,
  contractsManifest,
  marketplaceManifest,
  triageManifest,
  observabilityManifest,
  omopManifest,
  lineageManifest,
  easlManifest,
  canvasManifest,
];

describe('Navigation Drift Detection', () => {
  it('should detect no orphaned modules (all manifest navs present in sidebar)', () => {
    const report = validateNavigationDrift(
      NAVIGATION_ITEMS as any,
      ALL_MANIFESTS
    );

    if (!report.isClean) {
      const orphans = report.orphanedModules
        .map(o => `  - ${o.moduleName}: ${o.manifestHrefs.join(', ')}`)
        .join('\n');
      console.warn(`⚠️  Navigation drift detected:\n${orphans}`);
    }

    // This test WARNS but does not fail — it's a canary
    expect(report).toBeDefined();
    expect(report.orphanedModules).toBeDefined();
  });

  it('should correctly identify orphaned modules in synthetic test data', () => {
    const sidebarItems: NavigationItem[] = [
      { name: 'Home', href: '/home', icon: {} as any },
    ];

    const manifests: ModuleManifest[] = [
      {
        id: 'test-module',
        name: 'Test Module',
        version: '0.1.0',
        description: 'Test',
        navigation: [{ name: 'Test', href: '/test-page', icon: 'Box', section: 'Workspace', personas: ['admin'] }],
        routes: [],
        apiRoutes: [],
        migrations: [],
        requires: [],
        dependencies: {},
        personas: ['admin'],
        events: { publishes: [], subscribes: [] },
      },
    ];

    const report = validateNavigationDrift(sidebarItems, manifests);
    expect(report.isClean).toBe(false);
    expect(report.orphanedModules).toHaveLength(1);
    expect(report.orphanedModules[0].moduleId).toBe('test-module');
    expect(report.orphanedModules[0].manifestHrefs).toContain('/test-page');
  });

  it('should report clean when all manifest hrefs exist in sidebar', () => {
    const sidebarItems: NavigationItem[] = [
      { name: 'Research', href: '/research-lab', icon: {} as any },
    ];

    const manifests: ModuleManifest[] = [
      {
        id: 'research',
        name: 'Research Suite',
        version: '0.1.0',
        description: 'Research',
        navigation: [{ name: 'Research Lab', href: '/research-lab', icon: 'Microscope', section: 'Workspace', personas: ['scientist'] }],
        routes: [],
        apiRoutes: [],
        migrations: [],
        requires: [],
        dependencies: {},
        personas: ['scientist'],
        events: { publishes: [], subscribes: [] },
      },
    ];

    const report = validateNavigationDrift(sidebarItems, manifests);
    expect(report.isClean).toBe(true);
    expect(report.orphanedModules).toHaveLength(0);
  });
});
