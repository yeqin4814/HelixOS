import { describe, it, expect } from 'vitest'
import { classifyStoreError, StoreError } from '../../../lib/stores/store-error'

describe('classifyStoreError', () => {
  it('classifies network errors as retryable', () => {
    const error = new TypeError('Failed to fetch')
    const result = classifyStoreError(error, 'save')
    expect(result.retryable).toBe(true)
    expect(result.message).toContain('Failed to fetch')
  })

  it('classifies 400-level errors as not retryable', () => {
    const error = Object.assign(new Error('Bad Request'), { status: 400 })
    const result = classifyStoreError(error, 'save')
    expect(result.retryable).toBe(false)
  })

  it('classifies 404 errors as not retryable', () => {
    const error = Object.assign(new Error('Not Found'), { status: 404 })
    const result = classifyStoreError(error, 'delete')
    expect(result.retryable).toBe(false)
  })

  it('classifies 500-level errors as retryable', () => {
    const error = Object.assign(new Error('Internal Server Error'), { status: 500 })
    const result = classifyStoreError(error, 'save')
    expect(result.retryable).toBe(true)
  })

  it('classifies 503 errors as retryable', () => {
    const error = Object.assign(new Error('Service Unavailable'), { status: 503 })
    const result = classifyStoreError(error, 'fetch')
    expect(result.retryable).toBe(true)
  })

  it('classifies unknown errors as retryable', () => {
    const result = classifyStoreError('something weird', 'save')
    expect(result.retryable).toBe(true)
    expect(result.message).toBe('An unknown error occurred')
  })

  it('sets the correct operation', () => {
    const operations: StoreError['operation'][] = ['save', 'delete', 'version', 'fetch', 'upload']
    for (const op of operations) {
      const result = classifyStoreError(new Error('test'), op)
      expect(result.operation).toBe(op)
    }
  })

  it('sets a timestamp', () => {
    const before = Date.now()
    const result = classifyStoreError(new Error('test'), 'save')
    const after = Date.now()
    expect(result.timestamp).toBeGreaterThanOrEqual(before)
    expect(result.timestamp).toBeLessThanOrEqual(after)
  })
})
