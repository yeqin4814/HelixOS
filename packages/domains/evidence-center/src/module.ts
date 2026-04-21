import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'evidence-center',
  name: 'Evidence Center',
  version: '0.1.0',
  description: 'Evidence generation and protocol engine',
  navigation: [{
    name: 'Evidence Center',
    href: '/evidence-center',
    icon: 'FlaskConical',
    section: 'Workspace',
    personas: ['scientist'],
  }],
  routes: [
    { path: '/evidence-center', component: '@helix/evidence-center/pages/evidence-page' },
    { path: '/protocol-engine', component: '@helix/evidence-center/pages/protocol-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: { 'mammoth': '^1.9.1', 'docx': '^9.5.0', 'pptxgenjs': '^3.12.0' },
  personas: ['scientist'],
  events: { publishes: [], subscribes: [] },
};
