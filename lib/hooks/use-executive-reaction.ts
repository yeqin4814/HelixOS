"use client"

import { useState, useEffect, useRef } from "react"

export type ExecutiveSentiment = "neutral" | "interested" | "stressed" | "agree" | "disagree"

export function useExecutiveReaction(isActive: boolean = false) {
    const [sentiment, setSentiment] = useState<ExecutiveSentiment>("neutral")
    const [confidence, setConfidence] = useState(0)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const streamRef = useRef<MediaStream | null>(null)

    useEffect(() => {
        if (!isActive) return

        async function startSensing() {
            try {
                // In a real environment, we would use a face-api.js or mediapipe model here.
                // For this high-fidelity prototype, we scaffold the MediaStream access
                // and simulate the "Reaction Intelligence" loop.
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { 
                        width: 128, 
                        height: 128,
                        facingMode: "user" 
                    } 
                })
                streamRef.current = stream
                
                // Simulated Intelligence Loop
                const interval = setInterval(() => {
                    const sentiments: ExecutiveSentiment[] = ["neutral", "interested", "agree"]
                    const randomSentiment = sentiments[Math.floor(Math.random() * sentiments.length)]
                    setSentiment(randomSentiment)
                    setConfidence(70 + Math.random() * 25)
                }, 10000) // Update every 10s to simulate focus detection

                return () => {
                    clearInterval(interval)
                    if (streamRef.current) {
                        streamRef.current.getTracks().forEach(track => track.stop())
                    }
                }
            } catch (err) {
                console.warn("[EXECUTIVE_SENSE] Camera access declined or unavailable. Falling back to passive interaction.", err)
            }
        }

        startSensing()
    }, [isActive])

    return {
        sentiment,
        confidence,
        isSensing: !!streamRef.current
    }
}
