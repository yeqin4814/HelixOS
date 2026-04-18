export type Persona =
  | 'president'
  | 'admin'
  | 'operations_lead'
  | 'business_user'
  | 'cdo'
  | 'scientist'
  | 'medtech_user';

export interface NavigationEntry {
  name: string;
  href: string;
  icon: string;
  section: 'Discover' | 'Workspace';
  personas: Persona[];
  sortOrder?: number;
  items?: { name: string; href: string; icon: string }[];
}

export interface RouteEntry {
  path: string;
  component: string;
}

export interface ApiRouteEntry {
  path: string;
  handler: string;
}

export interface EventContract {
  publishes: string[];
  subscribes: string[];
}

export interface ModuleManifest {
  id: string;
  name: string;
  version: string;
  description: string;
  navigation: NavigationEntry[];
  routes: RouteEntry[];
  apiRoutes: ApiRouteEntry[];
  migrations: string[];
  requires: string[];
  dependencies: Record<string, string>;
  personas: Persona[];
  events: EventContract;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const SEMVER_RE = /^\d+\.\d+\.\d+(-[\w.]+)?$/;

export function validateManifest(manifest: ModuleManifest): ValidationResult {
  const errors: string[] = [];

  if (!manifest.id || manifest.id.trim() === '') {
    errors.push('id is required');
  }

  if (!manifest.name || manifest.name.trim() === '') {
    errors.push('name is required');
  }

  if (!SEMVER_RE.test(manifest.version)) {
    errors.push(`version "${manifest.version}" is not valid semver`);
  }

  for (const nav of manifest.navigation) {
    if (!nav.name || nav.name.trim() === '') {
      errors.push('navigation entry name is required');
    }
    if (!nav.href.startsWith('/')) {
      errors.push(`navigation href "${nav.href}" must start with /`);
    }
  }

  const routePaths = manifest.routes.map(r => r.path);
  const uniquePaths = new Set(routePaths);
  if (uniquePaths.size !== routePaths.length) {
    errors.push('routes contain duplicate paths');
  }

  for (const route of manifest.routes) {
    if (!route.path.startsWith('/')) {
      errors.push(`route path "${route.path}" must start with /`);
    }
  }

  return { valid: errors.length === 0, errors };
}
