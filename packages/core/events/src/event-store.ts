import type { DomainEvent, EventQuery } from './types'

export interface IEventStore {
    save(event: DomainEvent): Promise<void>
    getEvents(query: EventQuery): Promise<DomainEvent[]>
}

export class InMemoryEventStore implements IEventStore {
    private events: DomainEvent[] = []

    async save(event: DomainEvent): Promise<void> {
        this.events.push(event)
    }

    async getEvents(query: EventQuery): Promise<DomainEvent[]> {
        let result = [...this.events]

        if (query.domain) {
            result = result.filter((e) => e.domain === query.domain)
        }
        if (query.type) {
            result = result.filter((e) => e.type === query.type)
        }
        if (query.correlationId) {
            result = result.filter((e) => e.correlationId === query.correlationId)
        }
        if (query.dateRange?.from) {
            result = result.filter((e) => e.createdAt >= query.dateRange!.from!)
        }
        if (query.dateRange?.to) {
            result = result.filter((e) => e.createdAt <= query.dateRange!.to!)
        }
        if (query.limit) {
            result = result.slice(0, query.limit)
        }

        return result
    }
}
