import { describe, it, expect } from 'vitest';

const BASE_URL = process.env.TEST_BASE_URL ?? 'http://localhost:3100';

describe('Evidence Center User-Facing SLO Tier', () => {
  it('GET /cohorts/intents publishes critical SLO tier metadata', async () => {
    const response = await fetch(`${BASE_URL}/api/evidence-center/cohorts/intents`);

    // User-facing cohort intent API must be classified as critical for readiness gating.
    expect(response.headers.get('X-SLO-Tier')).toBe('critical');
  });

  it('GET /cohorts/definitions publishes critical SLO tier metadata', async () => {
    const response = await fetch(`${BASE_URL}/api/evidence-center/cohorts/definitions`);

    // User-facing cohort definitions API must be classified as critical for readiness gating.
    expect(response.headers.get('X-SLO-Tier')).toBe('critical');
  });
});
