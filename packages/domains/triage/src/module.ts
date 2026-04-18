import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'triage',
  name: 'Triage Hub',
  version: '0.1.0',
  description: 'Issue triage and resolution management',
  navigation: [
    {
      name: 'Triage Hub',
      href: '/triage-hub',
      icon: 'AlertTriangle',
      section: 'Workspace',
      personas: ['operations_lead'],
    },
  ],
  routes: [
    { path: '/triage-hub', component: '@helix/triage/pages/triage-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['operations_lead'],
  events: { publishes: [], subscribes: [] },
};
