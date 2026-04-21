import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'lineage',
  name: 'Data Lineage',
  version: '0.1.0',
  description: 'Data lineage tracking and visualization',
  navigation: [
    {
      name: 'Lineage',
      href: '/lineage',
      icon: 'GitBranch',
      section: 'Workspace',
      personas: ['operations_lead'],
    },
  ],
  routes: [
    { path: '/lineage', component: '@helix/lineage/pages/lineage-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['operations_lead'],
  events: { publishes: [], subscribes: [] },
};
