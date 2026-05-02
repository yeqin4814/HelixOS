import { describe, expect, it } from 'vitest';

import { parseCitationMarkers } from './citation-parser';

describe('parseCitationMarkers', () => {
  it('should return an empty array for empty content', () => {
    expect(parseCitationMarkers('')).toEqual([]);
  });

  it('should return an empty array when no citations are present', () => {
    expect(parseCitationMarkers('No citations here')).toEqual([]);
  });

  it('should parse a single citation marker', () => {
    expect(parseCitationMarkers('Single citation [ID: 123]')).toEqual([
      { id: '123', originalMarker: '[ID: 123]', position: 16 },
    ]);
  });

  it('should parse multiple citations in order of appearance', () => {
    expect(parseCitationMarkers('Two [ID: abc] and [ID: xyz]')).toEqual([
      { id: 'abc', originalMarker: '[ID: abc]', position: 4 },
      { id: 'xyz', originalMarker: '[ID: xyz]', position: 18 },
    ]);
  });

  it('should parse UUID-style identifiers', () => {
    expect(parseCitationMarkers('UUID [ID: 550e8400-e29b-41d4-a716-446655440000]')).toEqual([
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        originalMarker: '[ID: 550e8400-e29b-41d4-a716-446655440000]',
        position: 5,
      },
    ]);
  });

  it('should parse a citation marker at the start of content', () => {
    expect(parseCitationMarkers('[ID: 123] at start')).toEqual([
      { id: '123', originalMarker: '[ID: 123]', position: 0 },
    ]);
  });

  it('should parse a citation marker at the end of content', () => {
    expect(parseCitationMarkers('at end [ID: 456]')).toEqual([
      { id: '456', originalMarker: '[ID: 456]', position: 7 },
    ]);
  });

  it('should preserve duplicate citations as separate references', () => {
    expect(parseCitationMarkers('[ID: 123] duplicate [ID: 123]')).toEqual([
      { id: '123', originalMarker: '[ID: 123]', position: 0 },
      { id: '123', originalMarker: '[ID: 123]', position: 20 },
    ]);
  });

  it('should skip malformed markers with empty ids', () => {
    expect(parseCitationMarkers('[ID: ] invalid')).toEqual([]);
  });

  it('should reject nested bracket markers', () => {
    expect(parseCitationMarkers('Nested [[ID: 123]] case')).toEqual([]);
  });

  it('should allow hyphen and underscore characters in ids', () => {
    expect(parseCitationMarkers('[ID: abc123-def_456]')).toEqual([
      { id: 'abc123-def_456', originalMarker: '[ID: abc123-def_456]', position: 0 },
    ]);
  });

  it('should throw when content is not a string', () => {
    expect(() => parseCitationMarkers(null as unknown as string)).toThrowError('Content must be a string');
  });
});