import { describe, it, expect, vi } from 'vitest'
import { DatabaseError, classifyDatabaseError } from '@/lib/db/errors'
import { withRetry } from '@/lib/db/with-retry'

describe('DatabaseError', () => {
  it('has correct code and message', () => {
    const orig = new Error('original')
    const err = new DatabaseError('db broke', 'QUERY_FAILED', orig, 'SELECT 1')
    expect(err.message).toBe('db broke')
    expect(err.code).toBe('QUERY_FAILED')
    expect(err.originalError).toBe(orig)
    expect(err.query).toBe('SELECT 1')
    expect(err.name).toBe('DatabaseError')
    expect(err).toBeInstanceOf(Error)
  })

  it('isRetryable returns true for BUSY', () => {
    const err = new DatabaseError('locked', 'BUSY')
    expect(err.isRetryable).toBe(true)
  })

  it('isRetryable returns true for CONNECTION_FAILED', () => {
    const err = new DatabaseError('conn', 'CONNECTION_FAILED')
    expect(err.isRetryable).toBe(true)
  })

  it('isRetryable returns false for CONSTRAINT_VIOLATION', () => {
    const err = new DatabaseError('dup', 'CONSTRAINT_VIOLATION')
    expect(err.isRetryable).toBe(false)
  })
})

describe('classifyDatabaseError', () => {
  it('identifies SQLITE_BUSY', () => {
    expect(classifyDatabaseError(new Error('SQLITE_BUSY: database is locked'))).toBe('BUSY')
  })

  it('identifies constraint violations', () => {
    expect(classifyDatabaseError(new Error('UNIQUE constraint failed: users.email'))).toBe('CONSTRAINT_VIOLATION')
    expect(classifyDatabaseError(new Error('SQLITE_CONSTRAINT: NOT NULL'))).toBe('CONSTRAINT_VIOLATION')
  })

  it('identifies table not found', () => {
    expect(classifyDatabaseError(new Error('no such table: users'))).toBe('TABLE_NOT_FOUND')
  })

  it('returns UNKNOWN for unrecognized errors', () => {
    expect(classifyDatabaseError(new Error('something weird'))).toBe('UNKNOWN')
    expect(classifyDatabaseError('not even an error')).toBe('UNKNOWN')
  })
})

describe('withRetry', () => {
  it('succeeds on first try', async () => {
    const op = vi.fn().mockResolvedValue('ok')
    const result = await withRetry(op, 3, 0)
    expect(result).toBe('ok')
    expect(op).toHaveBeenCalledTimes(1)
  })

  it('retries on retryable error and succeeds', async () => {
    const busyErr = new DatabaseError('busy', 'BUSY')
    const op = vi.fn()
      .mockRejectedValueOnce(busyErr)
      .mockRejectedValueOnce(busyErr)
      .mockResolvedValue('ok')
    const result = await withRetry(op, 3, 0)
    expect(result).toBe('ok')
    expect(op).toHaveBeenCalledTimes(3)
  })

  it('does NOT retry non-retryable errors', async () => {
    const err = new DatabaseError('dup', 'CONSTRAINT_VIOLATION')
    const op = vi.fn().mockRejectedValue(err)
    await expect(withRetry(op, 3, 0)).rejects.toThrow(err)
    expect(op).toHaveBeenCalledTimes(1)
  })

  it('throws after max retries exhausted', async () => {
    const busyErr = new DatabaseError('busy', 'BUSY')
    const op = vi.fn().mockRejectedValue(busyErr)
    await expect(withRetry(op, 3, 0)).rejects.toThrow(busyErr)
    expect(op).toHaveBeenCalledTimes(4) // initial + 3 retries
  })
})
