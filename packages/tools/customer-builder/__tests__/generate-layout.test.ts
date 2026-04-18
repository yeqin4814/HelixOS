import { describe, it, expect } from 'vitest';
import { generateLayout } from '../src/generate-layout';
import type { CustomerManifest } from '../src/manifest-schema';

describe('generateLayout', () => {
  const baseManifest: CustomerManifest = {
    customer: { id: 'test', name: 'Test', tier: 'enterprise', cloud: 'aws', region: 'us-east-1' },
    modules: ['@helix/observability@^1.0.0'],
    suites: [],
    personas: ['operations_lead'],
    branding: { appName: 'TestApp' },
    features: {},
    env: {},
  };

  it('generates a valid layout file', () => {
    const layout = generateLayout(baseManifest);
    expect(layout).toContain('export default function RootLayout');
    expect(layout).toContain('children');
  });

  it('includes branding app name', () => {
    const layout = generateLayout(baseManifest);
    expect(layout).toContain('TestApp');
  });

  it('does not include marketplace provider when marketplace not installed', () => {
    const layout = generateLayout(baseManifest);
    expect(layout).not.toContain('MarketplaceProvider');
  });

  it('includes marketplace provider when marketplace module is installed', () => {
    const withMarketplace = {
      ...baseManifest,
      modules: [...baseManifest.modules, '@helix/marketplace@^1.0.0'],
    };
    const layout = generateLayout(withMarketplace);
    expect(layout).toContain('MarketplaceProvider');
  });
});
