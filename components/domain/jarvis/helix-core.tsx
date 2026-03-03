"use client"

import React, { useRef, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, PerspectiveCamera, Points, PointMaterial } from "@react-three/drei"
import * as THREE from "three"
import { motion } from "framer-motion"

function DNAHelix({ isProcessing }: { isProcessing: boolean }) {
    const pointsRef = useRef<THREE.Points>(null)

    // Generate DNA curve points
    const { positions, colors } = useMemo(() => {
        const count = 1000
        const positions = new Float32Array(count * 3)
        const colors = new Float32Array(count * 3)
        const teal = new THREE.Color("#2dd4bf")
        const deepBlue = new THREE.Color("#0ea5e9")

        for (let i = 0; i < count; i++) {
            const t = i / count
            const angle = t * Math.PI * 10
            const radius = 2

            // Double helix structure
            const strand = i % 2 === 0 ? 1 : -1
            const x = Math.cos(angle) * radius * strand
            const y = (t - 0.5) * 15
            const z = Math.sin(angle) * radius * strand

            positions[i * 3] = x
            positions[i * 3 + 1] = y
            positions[i * 3 + 2] = z

            const color = strand === 1 ? teal : deepBlue
            colors[i * 3] = color.r
            colors[i * 3 + 1] = color.g
            colors[i * 3 + 2] = color.b
        }
        return { positions, colors }
    }, [])

    useFrame((state) => {
        const time = state.clock.getElapsedTime()
        if (pointsRef.current) {
            pointsRef.current.rotation.y = time * (isProcessing ? 0.8 : 0.2)
            pointsRef.current.position.y = Math.sin(time * 0.5) * 0.2
        }
    })

    return (
        <Points ref={pointsRef} positions={positions} colors={colors}>
            <PointMaterial
                transparent
                vertexColors
                size={0.12}
                sizeAttenuation={true}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </Points>
    )
}

export function HelixCore({ isProcessing = false }: { isProcessing?: boolean }) {
    return (
        <div className="relative h-[500px] w-[500px] flex items-center justify-center">
            {/* Atmosphere/Glow Layer */}
            <div className="absolute inset-0 bg-teal-500/5 rounded-full blur-[100px] animate-pulse" />

            <Canvas>
                <PerspectiveCamera makeDefault position={[0, 0, 15]} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} color="#2dd4bf" />
                <DNAHelix isProcessing={isProcessing} />
            </Canvas>

            {/* Central HUD Ticker */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center gap-4 mt-80"
                >
                    <div className="flex items-center gap-2 bg-slate-950/40 backdrop-blur-md px-6 py-2 rounded-full border border-teal-500/20 shadow-[0_0_20px_rgba(45,212,191,0.1)]">
                        <div className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-400">
                            Awaiting Directive
                        </span>
                    </div>
                    <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest bg-slate-950/20 px-4 py-1 rounded-md border border-slate-800">
                        3 Critical Insights Ready
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
