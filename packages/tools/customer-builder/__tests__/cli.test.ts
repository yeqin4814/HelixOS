import { describe, it, expect } from 'vitest';
import { runValidate } from '../src/cli';

describe('CLI validate', () => {
  it('returns success for valid manifest JSON', () => {
    const validJson = JSON.stringify({
      customer: { id: 'test', name: 'Test', tier: 'enterprise', cloud: 'aws', region: 'us-east-1' },
      modules: ['@helix/observability@^1.0.0'],
      suites: [],
      personas: ['admin'],
      branding: { appName: 'Test' },
      features: {},
      env: {},
    });
    const result = runValidate(validJson);
    expect(result.valid).toBe(true);
  });

  it('returns errors for invalid manifest', () => {
    const invalidJson = JSON.stringify({
      customer: { id: '', name: 'Test', tier: 'enterprise', cloud: 'aws', region: 'us-east-1' },
      modules: [],
      suites: [],
      personas: [],
      branding: { appName: 'Test' },
      features: {},
      env: {},
    });
    const result = runValidate(invalidJson);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
