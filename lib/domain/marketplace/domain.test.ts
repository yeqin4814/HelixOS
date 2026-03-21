import { describe, it, expect } from 'vitest'
import { Domain } from './domain'

describe('Domain Value Object', () => {
  it('should normalize R&D to rd', () => {
    const domain = new Domain('R&D')
    expect(domain.toString()).toBe('rd')
  })

  it('should normalize Commercial to commercial', () => {
    const domain = new Domain('Commercial')
    expect(domain.toString()).toBe('commercial')
  })

  it('should handle already normalized values', () => {
    const domain = new Domain('rd')
    expect(domain.toString()).toBe('rd')
  })

  it('should provide a display name', () => {
    const domain = new Domain('rd')
    expect(domain.getDisplayName()).toBe('R&D')
  })

  it('should throw error for empty domain', () => {
    expect(() => new Domain('')).toThrow()
  })
})
