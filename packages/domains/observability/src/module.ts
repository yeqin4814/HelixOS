import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'observability',
  name: 'Observability Suite',
  version: '0.1.0',
  description: 'Data health monitoring and AI observability',
  navigation: [
    {
      name: 'Observability',
      href: '/observability',
      icon: 'ActivitySquare',
      section: 'Workspace',
      personas: ['operations_lead'],
    },
  ],
  routes: [
    { path: '/observability', component: '@helix/observability/pages/main' },
    { path: '/ai-observability', component: '@helix/observability/pages/ai' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db', '@helix/agents'],
  dependencies: { 'langfuse': '^3.38.20' },
  personas: ['operations_lead'],
  events: { publishes: [], subscribes: [] },
};
