import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'insights',
  name: 'Business Insights',
  version: '0.1.0',
  description: 'Analytics and business intelligence dashboards',
  navigation: [
    {
      name: 'Insights',
      href: '/insights',
      icon: 'BarChart3',
      section: 'Discover',
      personas: ['business_user'],
    },
  ],
  routes: [
    { path: '/insights', component: '@helix/insights/pages/insights-page' },
  ],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/db'],
  dependencies: { recharts: '^2.15.3' },
  personas: ['business_user'],
  events: { publishes: [], subscribes: [] },
};
