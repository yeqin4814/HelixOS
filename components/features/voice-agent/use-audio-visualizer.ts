"use client"

import { useState, useCallback, useRef, useEffect } from "react"

/**
 * Custom hook for capturing microphone audio and providing an AnalyserNode.
 * Used exclusively for rendering waveform visualizations, decoupled from
 * Speech Recognition logic (SRP).
 */
export function useAudioVisualizer() {
    const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const streamRef = useRef<MediaStream | null>(null)

    const startVisualizer = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            streamRef.current = stream

            const audioCtx = new AudioContext()
            audioContextRef.current = audioCtx
            const source = audioCtx.createMediaStreamSource(stream)
            const analyser = audioCtx.createAnalyser()
            analyser.fftSize = 256
            analyser.smoothingTimeConstant = 0.8
            source.connect(analyser)
            setAnalyserNode(analyser)
        } catch (err) {
            console.error("Microphone access denied or unavailable for visualizer:", err)
        }
    }, [])

    const stopVisualizer = useCallback(() => {
        // Stop all tracks in the stream
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(t => t.stop())
            streamRef.current = null
        }

        // Close AudioContext only if it's not already closed
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close().catch(console.error)
            audioContextRef.current = null
        }

        setAnalyserNode(null)
    }, [])

    // Cleanup on unmount
    useEffect(() => {
        return stopVisualizer
    }, [stopVisualizer])

    return {
        analyserNode,
        startVisualizer,
        stopVisualizer
    }
}
