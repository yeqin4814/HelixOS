const LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'] as const
type Level = (typeof LEVELS)[number]

interface LogMeta {
  correlationId?: string
  route?: string
  extra?: Record<string, unknown>
  [key: string]: unknown
}

function levelIndex(level: string): number {
  return LEVELS.indexOf(level as Level)
}

export class Logger {
  private defaults: Record<string, unknown>
  private minLevel: number

  constructor(defaults: Record<string, unknown> = {}, minLevel?: string) {
    this.defaults = defaults
    const envLevel = minLevel ?? process.env.LOG_LEVEL ?? 'debug'
    this.minLevel = Math.max(0, levelIndex(envLevel))
  }

  private log(level: Level, message: string, meta?: LogMeta) {
    if (levelIndex(level) < this.minLevel) return

    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...this.defaults,
      ...meta,
    }

    const line = JSON.stringify(entry) + '\n'
    const stream = level === 'error' || level === 'fatal' ? process.stderr : process.stdout
    stream.write(line)
  }

  debug(message: string, meta?: LogMeta) { this.log('debug', message, meta) }
  info(message: string, meta?: LogMeta) { this.log('info', message, meta) }
  warn(message: string, meta?: LogMeta) { this.log('warn', message, meta) }
  error(message: string, meta?: LogMeta) { this.log('error', message, meta) }
  fatal(message: string, meta?: LogMeta) { this.log('fatal', message, meta) }

  child(fields: Record<string, unknown>): Logger {
    const child = new Logger({ ...this.defaults, ...fields }, LEVELS[this.minLevel])
    return child
  }
}

export function createLogger(defaults?: Record<string, unknown>): Logger {
  return new Logger(defaults)
}

export const logger = new Logger()
