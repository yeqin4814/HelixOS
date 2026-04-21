/** Domain event types for cross-domain communication */

export interface DomainEvent {
    id: string
    domain: string
    type: string
    payload: Record<string, unknown>
    correlationId: string
    createdAt: Date
    metadata?: Record<string, unknown>
}

export interface PublishInput {
    domain: string
    type: string
    payload: Record<string, unknown>
    correlationId?: string
    metadata?: Record<string, unknown>
}

export interface EventQuery {
    domain?: string
    type?: string
    correlationId?: string
    dateRange?: { from?: Date; to?: Date }
    limit?: number
}

export type EventHandler = (event: DomainEvent) => void | Promise<void>

export interface EventSubscription {
    id: string
    domain: string
    type: string
}
