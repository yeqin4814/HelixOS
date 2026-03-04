"use client"

import { useEffect, useRef, memo } from "react"

/**
 * WaveformVisualizer — real-time audio waveform rendered via Canvas.
 *
 * Accepts an AnalyserNode from the Web Audio API and draws animated
 * frequency bars with a gradient that matches the agent's color.
 */

interface WaveformVisualizerProps {
    analyserNode: AnalyserNode | null
    isActive: boolean
    /** Tailwind color name for the gradient (e.g. "blue", "purple") */
    color?: string
    width?: number
    height?: number
}

const COLOR_MAP: Record<string, [string, string]> = {
    blue: ["#3B82F6", "#60A5FA"],
    purple: ["#8B5CF6", "#A78BFA"],
    amber: ["#F59E0B", "#FBBF24"],
    emerald: ["#10B981", "#34D399"],
    teal: ["#14B8A6", "#2DD4BF"],
    indigo: ["#6366F1", "#818CF8"],
    cyan: ["#06B6D4", "#22D3EE"],
    orange: ["#F97316", "#FB923C"],
}

function WaveformVisualizerInner({ analyserNode, isActive, color = "blue", width = 200, height = 60 }: WaveformVisualizerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const animationRef = useRef<number>(0)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        const ctx = canvas.getContext("2d")
        if (!ctx) return

        // High-DPI support
        const dpr = window.devicePixelRatio || 1
        canvas.width = width * dpr
        canvas.height = height * dpr
        ctx.scale(dpr, dpr)

        const [colorStart, colorEnd] = COLOR_MAP[color] || COLOR_MAP.blue

        const draw = () => {
            ctx.clearRect(0, 0, width, height)

            if (analyserNode && isActive) {
                const bufferLength = analyserNode.frequencyBinCount
                const dataArray = new Uint8Array(bufferLength)
                analyserNode.getByteFrequencyData(dataArray)

                const barCount = 32
                const barWidth = (width / barCount) * 0.6
                const gap = (width / barCount) * 0.4

                for (let i = 0; i < barCount; i++) {
                    // Sample from different parts of the frequency spectrum
                    const dataIndex = Math.floor((i / barCount) * bufferLength * 0.75)
                    const value = dataArray[dataIndex] / 255
                    const barHeight = Math.max(2, value * height * 0.85)

                    const x = i * (barWidth + gap) + gap / 2
                    const y = (height - barHeight) / 2

                    // Gradient per bar
                    const gradient = ctx.createLinearGradient(x, y + barHeight, x, y)
                    gradient.addColorStop(0, colorStart + "80")
                    gradient.addColorStop(1, colorEnd)

                    ctx.fillStyle = gradient
                    ctx.beginPath()
                    ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2)
                    ctx.fill()
                }
            } else {
                // Idle state — subtle idle bars
                const barCount = 32
                const barWidth = (width / barCount) * 0.6
                const gap = (width / barCount) * 0.4

                for (let i = 0; i < barCount; i++) {
                    const pulse = Math.sin(Date.now() / 600 + i * 0.3) * 0.3 + 0.5
                    const barHeight = 2 + pulse * 4
                    const x = i * (barWidth + gap) + gap / 2
                    const y = (height - barHeight) / 2

                    ctx.fillStyle = colorStart + "30"
                    ctx.beginPath()
                    ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2)
                    ctx.fill()
                }
            }

            animationRef.current = requestAnimationFrame(draw)
        }

        draw()

        return () => {
            cancelAnimationFrame(animationRef.current)
        }
    }, [analyserNode, isActive, color, width, height])

    return (
        <canvas
            ref={canvasRef}
            style={{ width, height }}
            className="rounded-lg"
            aria-hidden="true"
        />
    )
}

export const WaveformVisualizer = memo(WaveformVisualizerInner)
