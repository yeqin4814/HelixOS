export type ClientError = {
  message: string;
  stack?: string;
  url: string;
  timestamp: number;
  userAgent: string;
  componentName?: string;
  metadata?: Record<string, unknown>;
};

export interface ClientErrorReporterOptions {
  endpoint?: string;
  batchSize?: number;
  flushIntervalMs?: number;
  maxQueueSize?: number;
}

export class ClientErrorReporter {
  private queue: ClientError[] = [];
  private context: Record<string, unknown> = {};
  private readonly endpoint: string;
  private readonly batchSize: number;
  private readonly maxQueueSize: number;

  constructor(options: ClientErrorReporterOptions = {}) {
    this.endpoint = options.endpoint ?? '/api/errors';
    this.batchSize = options.batchSize ?? 10;
    this.maxQueueSize = options.maxQueueSize ?? 100;
  }

  capture(error: Error, metadata?: Record<string, unknown>): void {
    this.addToQueue({
      message: error.message,
      stack: error.stack,
      url: typeof window !== 'undefined' ? window.location.href : '',
      timestamp: Date.now(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      metadata: { ...this.context, ...metadata },
    });
  }

  captureMessage(message: string, metadata?: Record<string, unknown>): void {
    this.addToQueue({
      message,
      url: typeof window !== 'undefined' ? window.location.href : '',
      timestamp: Date.now(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      metadata: { ...this.context, ...metadata },
    });
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return;
    const errors = [...this.queue];
    this.queue = [];
    try {
      await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ errors }),
      });
    } catch {
      // Silently drop — do not throw
    }
  }

  getQueueSize(): number {
    return this.queue.length;
  }

  setContext(key: string, value: unknown): void {
    this.context[key] = value;
  }

  private addToQueue(error: ClientError): void {
    this.queue.push(error);
    if (this.queue.length > this.maxQueueSize) {
      this.queue = this.queue.slice(this.queue.length - this.maxQueueSize);
    }
    if (this.queue.length >= this.batchSize) {
      this.flush();
    }
  }
}

export const clientErrorReporter = new ClientErrorReporter({ endpoint: '/api/errors' });
