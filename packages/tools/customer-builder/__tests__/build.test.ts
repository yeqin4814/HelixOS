import { describe, it, expect } from 'vitest';
import { generatePackageJson } from '../src/generate-package-json';
import { generateDockerfile } from '../src/generate-dockerfile';
import type { CustomerManifest } from '../src/manifest-schema';

describe('build pipeline', () => {
  const manifest: CustomerManifest = {
    customer: { id: 'test', name: 'Test', tier: 'enterprise', cloud: 'aws', region: 'us-east-1' },
    modules: ['@helix/observability@^1.0.0', '@helix/quality@^1.0.0'],
    suites: [],
    personas: ['operations_lead'],
    branding: { appName: 'TestApp' },
    features: {},
    env: {},
  };

  describe('generatePackageJson', () => {
    it('includes only listed modules as dependencies', () => {
      const pkg = generatePackageJson(manifest);
      expect(pkg.dependencies['@helix/observability']).toBe('^1.0.0');
      expect(pkg.dependencies['@helix/quality']).toBe('^1.0.0');
      expect(pkg.dependencies['@helix/jarvis']).toBeUndefined();
    });

    it('always includes core packages', () => {
      const pkg = generatePackageJson(manifest);
      expect(pkg.dependencies['@helix/ui']).toBeDefined();
      expect(pkg.dependencies['@helix/db']).toBeDefined();
      expect(pkg.dependencies['@helix/auth']).toBeDefined();
      expect(pkg.dependencies['@helix/shell']).toBeDefined();
    });

    it('sets customer app name', () => {
      const pkg = generatePackageJson(manifest);
      expect(pkg.name).toBe('helix-test');
    });
  });

  describe('generateDockerfile', () => {
    it('generates multi-stage Dockerfile', () => {
      const dockerfile = generateDockerfile(manifest);
      expect(dockerfile).toContain('FROM node:20-alpine AS deps');
      expect(dockerfile).toContain('FROM node:20-alpine AS builder');
      expect(dockerfile).toContain('FROM node:20-alpine AS runner');
      expect(dockerfile).toContain('next start');
    });

    it('copies only standalone output', () => {
      const dockerfile = generateDockerfile(manifest);
      expect(dockerfile).toContain('.next/standalone');
    });
  });
});
