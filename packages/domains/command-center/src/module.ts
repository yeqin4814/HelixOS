import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'command-center',
  name: 'Command Center',
  version: '0.1.0',
  description: 'Executive command center and dashboards',
  navigation: [{
    name: 'Command Center',
    href: '/command-center',
    icon: 'LayoutDashboard',
    section: 'Discover',
    personas: ['president', 'admin'],
  }],
  routes: [
    { path: '/command-center', component: '@helix/command-center/pages/command-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['president', 'admin'],
  events: { publishes: [], subscribes: [] },
};
