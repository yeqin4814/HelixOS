import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'policy',
  name: 'Policy & Governance',
  version: '0.1.0',
  description: 'Policy management and governance controls',
  navigation: [{
    name: 'Policies',
    href: '/policies',
    icon: 'Scale',
    section: 'Workspace',
    personas: ['admin', 'cdo'],
  }],
  routes: [
    { path: '/policies', component: '@helix/policy/pages/policies-page' },
    { path: '/governance', component: '@helix/policy/pages/governance-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['admin', 'cdo'],
  events: { publishes: [], subscribes: [] },
};
