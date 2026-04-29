/**
 * Navigation Drift Validator
 *
 * Compares sidebar-config.ts entries against domain module manifests
 * to detect when new modules are registered but not yet added to navigation.
 *
 * Runs at dev-time only. Does NOT generate nav from manifests (sidebar config
 * has richer metadata: nested items, per-role sortOrder, sectionOverrides, etc.)
 * but ensures no module is "orphaned" from the navigation system.
 */
import type { ModuleManifest } from '@helix/plugins';
import type { NavigationItem } from './sidebar-logic';

export interface DriftReport {
  orphanedModules: Array<{
    moduleId: string;
    moduleName: string;
    manifestHrefs: string[];
    reason: string;
  }>;
  extraSidebarRoutes: Array<{
    sidebarName: string;
    sidebarHref: string;
    reason: string;
  }>;
  isClean: boolean;
}

/**
 * Recursively extract all hrefs from a NavigationItem tree.
 */
function extractHrefs(items: NavigationItem[]): Set<string> {
  const hrefs = new Set<string>();
  for (const item of items) {
    hrefs.add(item.href);
    if (item.items) {
      for (const href of extractHrefs(item.items)) {
        hrefs.add(href);
      }
    }
  }
  return hrefs;
}

/**
 * Validates that every module manifest's navigation entries have a
 * corresponding entry in the sidebar config. Reports orphans.
 */
export function validateNavigationDrift(
  sidebarItems: NavigationItem[],
  manifests: ModuleManifest[]
): DriftReport {
  const sidebarHrefs = extractHrefs(sidebarItems);
  const manifestHrefs = new Set<string>();

  const orphanedModules: DriftReport['orphanedModules'] = [];

  for (const manifest of manifests) {
    const moduleHrefs = manifest.navigation.map(n => n.href);
    moduleHrefs.forEach(h => manifestHrefs.add(h));

    const missing = moduleHrefs.filter(href => !sidebarHrefs.has(href));
    if (missing.length > 0) {
      orphanedModules.push({
        moduleId: manifest.id,
        moduleName: manifest.name,
        manifestHrefs: missing,
        reason: `Module "${manifest.name}" defines ${missing.length} route(s) not in sidebar config`,
      });
    }
  }

  // Reverse check: sidebar entries without any manifest backing
  // (this is informational, not necessarily an error — admin/billing routes are shell-level)
  const extraSidebarRoutes: DriftReport['extraSidebarRoutes'] = [];
  for (const href of sidebarHrefs) {
    if (!manifestHrefs.has(href) && !href.startsWith('/admin')) {
      extraSidebarRoutes.push({
        sidebarName: '',
        sidebarHref: href,
        reason: `Sidebar route "${href}" has no backing domain manifest`,
      });
    }
  }

  return {
    orphanedModules,
    extraSidebarRoutes,
    isClean: orphanedModules.length === 0,
  };
}
