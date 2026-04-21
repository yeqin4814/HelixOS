import { logger } from '@/lib/logger'

export interface ErrorReport {
  error: Error
  context?: Record<string, unknown>
  level?: 'warning' | 'error' | 'fatal'
  tags?: Record<string, string>
}

export interface IErrorReporter {
  captureError(report: ErrorReport): void
  captureMessage(message: string, level?: 'info' | 'warning'): void
  setUser(user: { id: string; email?: string }): void
}

export class LogErrorReporter implements IErrorReporter {
  private user: { id: string; email?: string } | null = null

  captureError(report: ErrorReport): void {
    const { error, context, level = 'error', tags } = report
    const extra: Record<string, unknown> = {}
    if (context) extra.context = context
    if (tags) extra.tags = tags
    if (this.user) extra.user = this.user

    const logLevel = level === 'warning' ? 'warn' : level
    logger[logLevel](error.message, { extra })
  }

  captureMessage(message: string, level?: 'info' | 'warning'): void {
    const logLevel = level === 'warning' ? 'warn' : 'info'
    const extra: Record<string, unknown> = {}
    if (this.user) extra.user = this.user
    logger[logLevel](message, { extra })
  }

  setUser(user: { id: string; email?: string }): void {
    this.user = user
  }
}

export const errorReporter: IErrorReporter = new LogErrorReporter()
