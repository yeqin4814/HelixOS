import type { ModuleManifest } from '@helix/plugins';

export const manifest: ModuleManifest = {
  id: 'jarvis',
  name: 'Jarvis 3D Visualization',
  version: '0.1.0',
  description: 'Executive 3D visualization dashboard',
  navigation: [{
    name: 'Jarvis',
    href: '/jarvis',
    icon: 'BrainCircuit',
    section: 'Discover',
    personas: ['president'],
  }],
  routes: [{ path: '/jarvis', component: '@helix/jarvis/pages/jarvis-page' }],
  apiRoutes: [],
  migrations: [],
  requires: ['@helix/ui', '@helix/auth'],
  dependencies: {
    'three': '^0.183.2',
    '@react-three/fiber': '^9.5.0',
    '@react-three/drei': '^10.7.7',
    '@types/three': '^0.183.1',
  },
  personas: ['president'],
  events: { publishes: [], subscribes: [] },
};
