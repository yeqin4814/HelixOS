import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'easl',
  name: 'EASL Center',
  version: '0.1.0',
  description: 'EASL clinical guidelines and compliance',
  navigation: [
    {
      name: 'EASL Center',
      href: '/easl-center',
      icon: 'BookOpen',
      section: 'Workspace',
      personas: ['scientist'],
    },
  ],
  routes: [
    { path: '/easl-center', component: '@helix/easl/pages/easl-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['scientist'],
  events: { publishes: [], subscribes: [] },
};
