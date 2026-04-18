import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'omop',
  name: 'OMOP Conversion',
  version: '0.1.0',
  description: 'OMOP CDM data conversion and prophesy mapping',
  navigation: [{
    name: 'OMOP Conversion',
    href: '/omop-conversion',
    icon: 'Repeat',
    section: 'Workspace',
    personas: ['operations_lead', 'cdo'],
  }],
  routes: [{ path: '/omop-conversion', component: '@helix/omop/pages/omop-page' }],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['operations_lead', 'cdo'],
  events: { publishes: [], subscribes: [] },
};
