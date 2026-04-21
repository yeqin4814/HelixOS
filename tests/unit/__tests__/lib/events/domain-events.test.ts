import { describe, it, expect, vi, beforeEach } from 'vitest'
import { DomainEventBus } from '../../../lib/events/event-bus'
import { InMemoryEventStore } from '../../../lib/events/event-store'
import { EventValidationError } from '../../../lib/events/errors'
import type { DomainEvent, EventHandler } from '../../../lib/events/types'

describe('DomainEventBus', () => {
    let store: InMemoryEventStore
    let bus: DomainEventBus

    beforeEach(() => {
        store = new InMemoryEventStore()
        bus = new DomainEventBus(store)
    })

    // --- Publish ---
    describe('publish', () => {
        it('publishes an event with domain, type, and payload', async () => {
            const event = await bus.publish({
                domain: 'research',
                type: 'notebook.created',
                payload: { notebookId: '123' },
            })

            expect(event.id).toBeDefined()
            expect(event.domain).toBe('research')
            expect(event.type).toBe('notebook.created')
            expect(event.payload).toEqual({ notebookId: '123' })
            expect(event.createdAt).toBeInstanceOf(Date)
        })

        it('persists the event to the store', async () => {
            await bus.publish({
                domain: 'etl',
                type: 'pipeline.started',
                payload: { pipelineId: 'p1' },
            })

            const events = await store.getEvents({})
            expect(events).toHaveLength(1)
            expect(events[0].domain).toBe('etl')
        })

        it('assigns a correlationId when provided', async () => {
            const event = await bus.publish({
                domain: 'research',
                type: 'search.executed',
                payload: {},
                correlationId: 'corr-abc',
            })
            expect(event.correlationId).toBe('corr-abc')
        })

        it('auto-generates a correlationId when not provided', async () => {
            const event = await bus.publish({
                domain: 'research',
                type: 'search.executed',
                payload: {},
            })
            expect(event.correlationId).toBeDefined()
            expect(typeof event.correlationId).toBe('string')
        })

        it('accepts optional metadata', async () => {
            const event = await bus.publish({
                domain: 'etl',
                type: 'pipeline.completed',
                payload: {},
                metadata: { userId: 'u1', source: 'api' },
            })
            expect(event.metadata).toEqual({ userId: 'u1', source: 'api' })
        })
    })

    // --- Validation ---
    describe('validation', () => {
        it('rejects events with missing domain', async () => {
            await expect(
                bus.publish({ domain: '', type: 'foo', payload: {} })
            ).rejects.toThrow(EventValidationError)
        })

        it('rejects events with missing type', async () => {
            await expect(
                bus.publish({ domain: 'research', type: '', payload: {} })
            ).rejects.toThrow(EventValidationError)
        })
    })

    // --- Subscribe ---
    describe('subscribe', () => {
        it('receives matching events', async () => {
            const handler = vi.fn()
            bus.subscribe('research', 'notebook.created', handler)

            await bus.publish({
                domain: 'research',
                type: 'notebook.created',
                payload: { id: '1' },
            })

            expect(handler).toHaveBeenCalledTimes(1)
            expect(handler.mock.calls[0][0].payload).toEqual({ id: '1' })
        })

        it('does not receive events from other domains', async () => {
            const handler = vi.fn()
            bus.subscribe('etl', 'notebook.created', handler)

            await bus.publish({
                domain: 'research',
                type: 'notebook.created',
                payload: {},
            })

            expect(handler).not.toHaveBeenCalled()
        })

        it('does not receive events of other types', async () => {
            const handler = vi.fn()
            bus.subscribe('research', 'notebook.deleted', handler)

            await bus.publish({
                domain: 'research',
                type: 'notebook.created',
                payload: {},
            })

            expect(handler).not.toHaveBeenCalled()
        })
    })

    // --- Wildcard ---
    describe('wildcard subscription', () => {
        it("'*' type receives all events from a domain", async () => {
            const handler = vi.fn()
            bus.subscribe('research', '*', handler)

            await bus.publish({ domain: 'research', type: 'a', payload: {} })
            await bus.publish({ domain: 'research', type: 'b', payload: {} })
            await bus.publish({ domain: 'etl', type: 'c', payload: {} })

            expect(handler).toHaveBeenCalledTimes(2)
        })
    })

    // --- Unsubscribe ---
    describe('unsubscribe', () => {
        it('stops receiving events after unsubscribe', async () => {
            const handler = vi.fn()
            const sub = bus.subscribe('research', 'x', handler)

            await bus.publish({ domain: 'research', type: 'x', payload: {} })
            expect(handler).toHaveBeenCalledTimes(1)

            bus.unsubscribe(sub)

            await bus.publish({ domain: 'research', type: 'x', payload: {} })
            expect(handler).toHaveBeenCalledTimes(1) // still 1
        })
    })

    // --- getEvents (query) ---
    describe('getEvents', () => {
        beforeEach(async () => {
            await bus.publish({ domain: 'research', type: 'a', payload: { n: 1 } })
            await bus.publish({ domain: 'research', type: 'b', payload: { n: 2 } })
            await bus.publish({ domain: 'etl', type: 'a', payload: { n: 3 } })
        })

        it('filters by domain', async () => {
            const events = await bus.getEvents({ domain: 'research' })
            expect(events).toHaveLength(2)
            expect(events.every((e) => e.domain === 'research')).toBe(true)
        })

        it('filters by type', async () => {
            const events = await bus.getEvents({ type: 'a' })
            expect(events).toHaveLength(2)
        })

        it('filters by domain AND type', async () => {
            const events = await bus.getEvents({ domain: 'research', type: 'a' })
            expect(events).toHaveLength(1)
        })

        it('supports limit', async () => {
            const events = await bus.getEvents({ limit: 2 })
            expect(events).toHaveLength(2)
        })

        it('supports dateRange filtering', async () => {
            const before = new Date(Date.now() - 1000)
            const after = new Date(Date.now() + 1000)

            const events = await bus.getEvents({
                dateRange: { from: before, to: after },
            })
            expect(events).toHaveLength(3)

            const noEvents = await bus.getEvents({
                dateRange: { from: after, to: new Date(Date.now() + 2000) },
            })
            expect(noEvents).toHaveLength(0)
        })
    })

    // --- Replay ---
    describe('replay', () => {
        it('replays events from a given timestamp to a handler', async () => {
            const t0 = new Date()
            await bus.publish({ domain: 'research', type: 'x', payload: { n: 1 } })
            await bus.publish({ domain: 'research', type: 'x', payload: { n: 2 } })

            const replayed: DomainEvent[] = []
            await bus.replay({ domain: 'research', dateRange: { from: t0 } }, (e) => {
                replayed.push(e)
            })

            expect(replayed).toHaveLength(2)
            expect(replayed[0].payload).toEqual({ n: 1 })
        })
    })
})
