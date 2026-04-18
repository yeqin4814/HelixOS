import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'research',
  name: 'Research Suite',
  version: '0.1.0',
  description: 'Research lab and notebook environment',
  navigation: [{
    name: 'Research Lab',
    href: '/research-lab',
    icon: 'Microscope',
    section: 'Workspace',
    personas: ['scientist'],
  }],
  routes: [
    { path: '/research-lab', component: '@helix/research/pages/lab-page' },
    { path: '/research-notebook', component: '@helix/research/pages/notebook-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db', '@helix/agents'],
  dependencies: {},
  personas: ['scientist'],
  events: { publishes: [], subscribes: [] },
};
