import { describe, it, expect } from 'vitest';
import { SECURITY_HEADERS, getSecurityHeaders } from '../../../lib/security/headers';

describe('SECURITY_HEADERS', () => {
  it('contains X-Content-Type-Options', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'X-Content-Type-Options');
    expect(header).toBeDefined();
    expect(header!.value).toBe('nosniff');
  });

  it('contains X-Frame-Options', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'X-Frame-Options');
    expect(header).toBeDefined();
    expect(header!.value).toBe('DENY');
  });

  it('contains X-XSS-Protection', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'X-XSS-Protection');
    expect(header).toBeDefined();
    expect(header!.value).toBe('1; mode=block');
  });

  it('contains Referrer-Policy', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'Referrer-Policy');
    expect(header).toBeDefined();
    expect(header!.value).toBe('strict-origin-when-cross-origin');
  });

  it('contains Permissions-Policy', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'Permissions-Policy');
    expect(header).toBeDefined();
    expect(header!.value).toBe('camera=(), microphone=(), geolocation=()');
  });

  it('contains Strict-Transport-Security with preload', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'Strict-Transport-Security');
    expect(header).toBeDefined();
    expect(header!.value).toContain('preload');
    expect(header!.value).toBe('max-age=63072000; includeSubDomains; preload');
  });

  it('contains Content-Security-Policy', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'Content-Security-Policy');
    expect(header).toBeDefined();
    expect(header!.value).toContain("default-src 'self'");
  });

  it('all headers have non-empty values', () => {
    for (const header of SECURITY_HEADERS) {
      expect(header.value.length).toBeGreaterThan(0);
    }
  });

  it('CSP includes frame-ancestors none', () => {
    const header = SECURITY_HEADERS.find(h => h.key === 'Content-Security-Policy');
    expect(header).toBeDefined();
    expect(header!.value).toContain("frame-ancestors 'none'");
  });
});

describe('getSecurityHeaders', () => {
  it('returns config for all routes', () => {
    const result = getSecurityHeaders();
    expect(result).toHaveLength(1);
    expect(result[0].source).toBe('/:path*');
    expect(result[0].headers).toBe(SECURITY_HEADERS);
  });
});
