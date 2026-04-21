import { describe, it, expect } from 'vitest'
import {
  DiscoveryError,
  handleApiError,
  getUserFriendlyErrorMessage,
  isRetryableError,
} from '@/lib/actions/research/error-handler'
import type { SearchResult } from '@/lib/actions/research/search-result'

describe('SearchResult type structure', () => {
  it('should have data, errors, and partial fields', () => {
    const result: SearchResult<string> = {
      data: ['a', 'b'],
      errors: [],
      partial: false,
    }
    expect(result.data).toEqual(['a', 'b'])
    expect(result.errors).toEqual([])
    expect(result.partial).toBe(false)
  })

  it('should hold DiscoveryError instances in errors array', () => {
    const err = new DiscoveryError('fail', 'pubmed')
    const result: SearchResult<string> = {
      data: [],
      errors: [err],
      partial: false,
    }
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]).toBeInstanceOf(DiscoveryError)
    expect(result.errors[0].source).toBe('pubmed')
  })
})

describe('handleApiError', () => {
  it('creates a DiscoveryError with source and message', () => {
    const original = new Error('connection refused')
    const result = handleApiError(original, 'pubmed', 'search')
    expect(result).toBeInstanceOf(DiscoveryError)
    expect(result.source).toBe('pubmed')
    expect(result.message).toContain('pubmed')
    expect(result.message).toContain('search')
    expect(result.message).toContain('connection refused')
    expect(result.originalError).toBe(original)
  })

  it('handles non-Error values', () => {
    const result = handleApiError('string error', 'cochrane', 'fetch')
    expect(result).toBeInstanceOf(DiscoveryError)
    expect(result.message).toContain('string error')
    expect(result.originalError).toBeUndefined()
  })
})

describe('getUserFriendlyErrorMessage', () => {
  it('maps pubmed source correctly', () => {
    const err = new DiscoveryError('fail', 'pubmed')
    expect(getUserFriendlyErrorMessage(err)).toContain('PubMed')
  })

  it('maps clinical-trials source correctly', () => {
    const err = new DiscoveryError('fail', 'clinical-trials')
    expect(getUserFriendlyErrorMessage(err)).toContain('ClinicalTrials.gov')
  })

  it('maps cochrane source correctly', () => {
    const err = new DiscoveryError('fail', 'cochrane')
    expect(getUserFriendlyErrorMessage(err)).toContain('Cochrane')
  })

  it('maps timeout errors', () => {
    const err = new Error('request timed out')
    expect(getUserFriendlyErrorMessage(err)).toContain('timed out')
  })

  it('maps network errors', () => {
    const err = new Error('network failure')
    expect(getUserFriendlyErrorMessage(err)).toContain('Network')
  })

  it('returns generic message for unknown errors', () => {
    const err = new Error('something weird')
    expect(getUserFriendlyErrorMessage(err)).toContain('unexpected error')
  })
})

describe('isRetryableError', () => {
  it.each([
    ['timeout', true],
    ['ECONNREFUSED', true],
    ['503 Service Unavailable', true],
    ['429 Too Many Requests', true],
    ['500 Internal Server Error', true],
    ['502 Bad Gateway', true],
    ['504 Gateway Timeout', true],
    ['ENOTFOUND', true],
    ['network error', true],
    ['temporarily unavailable', true],
  ])('returns %s for "%s"', (msg, expected) => {
    expect(isRetryableError(new Error(msg))).toBe(expected)
  })

  it.each([
    ['invalid query syntax'],
    ['unauthorized access'],
    ['404 Not Found'],
    ['bad request'],
  ])('returns false for non-retryable: "%s"', (msg) => {
    expect(isRetryableError(new Error(msg))).toBe(false)
  })
})
