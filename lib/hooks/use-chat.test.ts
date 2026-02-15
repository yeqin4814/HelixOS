import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useChat, Message } from './use-chat'

describe('useChat Hook', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    const initialMessages: Message[] = [
        { role: 'assistant', content: 'Welcome!' }
    ]

    it('initializes with provided messages', () => {
        const { result } = renderHook(() => useChat(initialMessages))

        expect(result.current.history).toHaveLength(1)
        expect(result.current.history[0].content).toBe('Welcome!')
    })

    it('adds user message when send is called', () => {
        const { result } = renderHook(() => useChat(initialMessages))

        act(() => {
            result.current.send('Hello!')
        })

        expect(result.current.history).toHaveLength(2)
        expect(result.current.history[1]).toEqual({ role: 'user', content: 'Hello!' })
    })

    it('ignores empty messages', () => {
        const { result } = renderHook(() => useChat(initialMessages))

        act(() => {
            result.current.send('')
            result.current.send('   ')
        })

        expect(result.current.history).toHaveLength(1)
    })

    it('simulates AI response after delay', async () => {
        const { result } = renderHook(() => useChat(initialMessages))

        act(() => {
            result.current.send('Test question')
        })

        expect(result.current.history).toHaveLength(2)

        // Fast-forward time to trigger AI response
        act(() => {
            vi.advanceTimersByTime(1500)
        })

        expect(result.current.history).toHaveLength(3)
        expect(result.current.history[2].role).toBe('assistant')
    })

    it('clears input value after sending', () => {
        const { result } = renderHook(() => useChat(initialMessages))

        act(() => {
            result.current.setInput('Hello!')
        })
        expect(result.current.input).toBe('Hello!')

        act(() => {
            result.current.send('Hello!')
        })
        expect(result.current.input).toBe('')
    })
})
