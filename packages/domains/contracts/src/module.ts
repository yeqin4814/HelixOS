import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'contracts',
  name: 'Contract Management',
  version: '0.1.0',
  description: 'Clinical trial contract management',
  navigation: [
    {
      name: 'Contracts',
      href: '/contracts',
      icon: 'FileText',
      section: 'Workspace',
      personas: ['admin'],
    },
  ],
  routes: [
    { path: '/contracts', component: '@helix/contracts/pages/contracts-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: {},
  personas: ['admin'],
  events: {
    publishes: [
      'NeedContractCreated',
      'NeedContractApproved',
      'NeedContractActivated',
    ],
    subscribes: [],
  },
};
