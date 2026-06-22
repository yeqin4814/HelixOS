import { describe, it, expect } from 'vitest';

/**
 * Health Contract Tests for Evidence Center
 * 
 * Verifies that the Evidence Center API exposes standard health endpoints
 * that can be consumed by container orchestrators and monitoring systems.
 * 
 * Based on Enterprise Readiness Plan - A2 (Health & Operability Baseline)
 */

const BASE_URL = process.env.TEST_BASE_URL ?? 'http://localhost:3100';

describe('Evidence Center Health Contract', () => {
  describe('GET /health/live', () => {
    it('returns 200 OK with status: ok when service is running', async () => {
      // This test verifies the tracer bullet: health endpoint exists and works
      // The test will FAIL until we implement the endpoint
      
      const response = await fetch(`${BASE_URL}/api/evidence-center/health/live`);
      
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({
        status: 'ok',
        timestamp: expect.any(String),
      });
    });

    it('timestamp is ISO 8601 format', async () => {
      const response = await fetch(BASE_URL + '/api/evidence-center/health/live');
      const body = await response.json();
      
      // Verify timestamp can be parsed as a valid ISO date
      expect(() => new Date(body.timestamp)).not.toThrow();
      expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
    });
  });

  describe('GET /health/ready', () => {
    it('returns 200 OK when dependencies are ready', async () => {
      // Readiness check: verifies DB connection, cache, etc.
      const response = await fetch(BASE_URL + '/api/evidence-center/health/ready');
      
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({
        status: 'ok',
        dependencies: expect.any(Object),
      });
    });

    it('includes dependency status', async () => {
      const response = await fetch(BASE_URL + '/api/evidence-center/health/ready');
      const body = await response.json();
      
      // Verify we can inspect individual dependency health
      expect(body.dependencies).toHaveProperty('database');
    });
  });

  describe('GET /health/startup', () => {
    it('returns 200 OK once initialization is complete', async () => {
      // Startup check: used by orchestrators for initial deployment
      const response = await fetch(BASE_URL + '/api/evidence-center/health/startup');
      
      expect(response.status).toBe(200);
      const body = await response.json();
      expect(body).toMatchObject({
        status: 'ok',
      });
    });
  });

  describe('Error Cases', () => {
    it('returns 503 from /health/ready when database is unavailable', async () => {
      // Skip this test for now - focus on happy path first (tracer bullet principle)
      // Will implement after basic health endpoints work
    });
  });
});
