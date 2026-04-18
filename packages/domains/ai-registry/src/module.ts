import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'ai-registry',
  name: 'AI Model Registry',
  version: '0.1.0',
  description: 'AI/ML model governance and registry',
  navigation: [
    {
      name: 'AI Registry',
      href: '/ai-model-registry',
      icon: 'Cpu',
      section: 'Workspace',
      personas: ['cdo', 'operations_lead'],
    },
  ],
  routes: [
    { path: '/ai-model-registry', component: '@helix/ai-registry/pages/registry-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db', '@helix/agents'],
  dependencies: {},
  personas: ['cdo', 'operations_lead'],
  events: { publishes: [], subscribes: [] },
};
