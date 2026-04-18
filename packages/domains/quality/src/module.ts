import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'quality',
  name: 'Data Quality',
  version: '0.1.0',
  description: 'Data quality assessment and monitoring',
  navigation: [
    {
      name: 'Quality',
      href: '/quality',
      icon: 'ShieldCheck',
      section: 'Workspace',
      personas: ['operations_lead'],
    },
  ],
  routes: [
    { path: '/quality', component: '@helix/quality/pages/quality-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['operations_lead'],
  events: { publishes: [], subscribes: [] },
};
