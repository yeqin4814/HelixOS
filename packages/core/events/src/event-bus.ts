import { randomUUID } from 'crypto'
import type { DomainEvent, PublishInput, EventQuery, EventHandler, EventSubscription } from './types'
import type { IEventStore } from './event-store'
import { EventValidationError } from './errors'

interface InternalSubscription {
    id: string
    domain: string
    type: string
    handler: EventHandler
}

export class DomainEventBus {
    private subscriptions: InternalSubscription[] = []

    constructor(private store: IEventStore) {}

    async publish(input: PublishInput): Promise<DomainEvent> {
        if (!input.domain) throw new EventValidationError('domain is required')
        if (!input.type) throw new EventValidationError('type is required')

        const event: DomainEvent = {
            id: randomUUID(),
            domain: input.domain,
            type: input.type,
            payload: input.payload,
            correlationId: input.correlationId ?? randomUUID(),
            createdAt: new Date(),
            metadata: input.metadata,
        }

        await this.store.save(event)

        // Notify matching subscribers
        for (const sub of this.subscriptions) {
            if (sub.domain === event.domain && (sub.type === '*' || sub.type === event.type)) {
                await sub.handler(event)
            }
        }

        return event
    }

    subscribe(domain: string, type: string, handler: EventHandler): EventSubscription {
        const id = randomUUID()
        this.subscriptions.push({ id, domain, type, handler })
        return { id, domain, type }
    }

    unsubscribe(subscription: EventSubscription): void {
        this.subscriptions = this.subscriptions.filter((s) => s.id !== subscription.id)
    }

    async getEvents(query: EventQuery): Promise<DomainEvent[]> {
        return this.store.getEvents(query)
    }

    async replay(query: EventQuery, handler: EventHandler): Promise<void> {
        const events = await this.store.getEvents(query)
        for (const event of events) {
            await handler(event)
        }
    }
}
