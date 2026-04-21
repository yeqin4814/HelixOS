export type DatabaseErrorCode =
  | 'CONNECTION_FAILED'
  | 'QUERY_FAILED'
  | 'CONSTRAINT_VIOLATION'
  | 'TABLE_NOT_FOUND'
  | 'BUSY'
  | 'UNKNOWN'

export class DatabaseError extends Error {
  constructor(
    message: string,
    public readonly code: DatabaseErrorCode,
    public readonly originalError?: Error,
    public readonly query?: string,
  ) {
    super(message)
    this.name = 'DatabaseError'
  }

  get isRetryable(): boolean {
    return this.code === 'BUSY' || this.code === 'CONNECTION_FAILED'
  }
}

export function classifyDatabaseError(error: unknown): DatabaseErrorCode {
  const message =
    error instanceof Error ? error.message : typeof error === 'string' ? error : ''

  if (/SQLITE_BUSY/i.test(message)) return 'BUSY'
  if (/SQLITE_CONSTRAINT|UNIQUE constraint|NOT NULL constraint|FOREIGN KEY constraint/i.test(message))
    return 'CONSTRAINT_VIOLATION'
  if (/no such table/i.test(message)) return 'TABLE_NOT_FOUND'
  if (/SQLITE_CANTOPEN|connection/i.test(message)) return 'CONNECTION_FAILED'

  return 'UNKNOWN'
}
