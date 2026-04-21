import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'marketplace',
  name: 'Agent Marketplace',
  version: '0.1.0',
  description: 'Agent and integration marketplace',
  navigation: [
    {
      name: 'Marketplace',
      href: '/marketplace',
      icon: 'Store',
      section: 'Discover',
      personas: ['admin', 'operations_lead'],
    },
  ],
  routes: [
    { path: '/marketplace', component: '@helix/marketplace/pages/marketplace-page' },
    { path: '/agentic-marketplace', component: '@helix/marketplace/pages/agentic-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['admin', 'operations_lead'],
  events: { publishes: [], subscribes: [] },
};
