import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'canvas',
  name: 'Data Canvas',
  version: '0.1.0',
  description: 'Visual data exploration canvas',
  navigation: [{
    name: 'Canvas',
    href: '/canvas',
    icon: 'PaintBucket',
    section: 'Workspace',
    personas: ['cdo'],
  }],
  routes: [{ path: '/canvas', component: '@helix/canvas/pages/canvas-page' }],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui'],
  dependencies: {},
  personas: ['cdo'],
  events: { publishes: [], subscribes: [] },
};
