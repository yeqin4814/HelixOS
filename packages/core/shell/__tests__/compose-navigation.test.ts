import { describe, it, expect } from 'vitest';
import { composeNavigation } from '../src/compose-navigation';
import type { ModuleManifest } from '@helix/plugins';

describe('composeNavigation', () => {
  const obsManifest: ModuleManifest = {
    id: 'observability', name: 'Observability', version: '1.0.0', description: '',
    navigation: [
      { name: 'Observability', href: '/observability', icon: 'Activity', section: 'Workspace', personas: ['operations_lead'] },
    ],
    routes: [], apiRoutes: [], migrations: [], requires: [],
    dependencies: {}, personas: ['operations_lead'],
    events: { publishes: [], subscribes: [] },
  };

  const qualityManifest: ModuleManifest = {
    id: 'quality', name: 'Quality', version: '1.0.0', description: '',
    navigation: [
      { name: 'Quality', href: '/quality', icon: 'Shield', section: 'Workspace', personas: ['operations_lead', 'admin'] },
    ],
    routes: [], apiRoutes: [], migrations: [], requires: [],
    dependencies: {}, personas: ['operations_lead', 'admin'],
    events: { publishes: [], subscribes: [] },
  };

  it('composes nav items from multiple modules', () => {
    const items = composeNavigation([obsManifest, qualityManifest], 'operations_lead');
    expect(items).toHaveLength(2);
    expect(items.map(i => i.name)).toContain('Observability');
    expect(items.map(i => i.name)).toContain('Quality');
  });

  it('filters by persona', () => {
    const items = composeNavigation([obsManifest, qualityManifest], 'admin');
    expect(items).toHaveLength(1);
    expect(items[0].name).toBe('Quality');
  });

  it('returns empty for persona with no modules', () => {
    const items = composeNavigation([obsManifest, qualityManifest], 'scientist');
    expect(items).toHaveLength(0);
  });

  it('groups by section', () => {
    const items = composeNavigation([obsManifest, qualityManifest], 'operations_lead');
    expect(items.every(i => i.section === 'Workspace')).toBe(true);
  });
});
