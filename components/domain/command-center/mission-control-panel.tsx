"use client"

import React, { useState, useEffect } from "react"
import { IntentBar } from "./mission-control/IntentBar"
import { DataTwinMap } from "./mission-control/DataTwinMap"
import { NarrativeFeed } from "./mission-control/NarrativeFeed"
import { DecisionBridge } from "./mission-control/DecisionBridge"
import { FleetOverwatch } from "./mission-control/FleetOverwatch"
import { NeuralLogFeed } from "./mission-control/NeuralLogFeed"

export function MissionControlPanel() {
    const [currentTime, setCurrentTime] = useState("")
    const [isMounted, setIsMounted] = useState(false)
    const [intent, setIntent] = useState("")
    const [isExecuting, setIsExecuting] = useState(false)
    const [activeTab, setActiveTab] = useState<'control' | 'fleet'>('control')
    const [fleet, setFleet] = useState<any[]>([])
    const [executionLog, setExecutionLog] = useState<{ agent: string, action: string, time: string, highlight?: boolean }[]>([
        {
            agent: "System",
            action: "Global Cognitive Substrate initialized. Semantic Agent Framework active. Governance fleet operational.",
            time: "08:00 AM"
        }
    ])

    useEffect(() => {
        setIsMounted(true)
        const fetchFleet = async () => {
            try {
                const res = await fetch('/api/agents')
                const data = await res.json()
                setFleet(data.agents?.map((a: any) => ({
                    ...a,
                    status: Math.random() > 0.1 ? 'active' : 'warning'
                })).sort((a: any, b: any) => a.id === 'semantic-agent' ? -1 : b.id === 'semantic-agent' ? 1 : 0) || [])
            } catch (e) {
                console.error("Failed to fetch fleet:", e)
            }
        }
        fetchFleet()
    }, [])

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date()
            setCurrentTime(now.toLocaleString("en-US", { timeStyle: "medium", dateStyle: "short" }) + " SYS-TIME")
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    const handleExecute = async () => {
        if (!intent.trim() || isExecuting) return;

        setIsExecuting(true);
        try {
            const response = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    agentId: 'quality-agent',
                    message: intent
                })
            });

            const data = await response.json();

            setExecutionLog(prev => [
                {
                    agent: data.agentId ? data.agentId.split('-')[0].toUpperCase() : "AGENT",
                    action: data.response || "Operation completed successfully.",
                    time: "JUST NOW",
                    highlight: true
                },
                ...prev
            ]);
            setIntent("");
        } catch (error) {
            console.error("Execution failed:", error);
        } finally {
            setIsExecuting(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 animate-in fade-in duration-500">
            {/* 1. Intent-Based Interaction (Top Bar) */}
            <IntentBar
                intent={intent}
                setIntent={setIntent}
                isExecuting={isExecuting}
                onExecute={handleExecute}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                currentTime={currentTime}
                isMounted={isMounted}
            />

            {/* Main Content Grid */}
            <div className="flex flex-col xl:flex-row gap-6">
                {activeTab === 'control' ? (
                    <>
                        {/* Left & Center: Digital Twin & Narrative */}
                        <div className="flex-[2] flex flex-col gap-6">
                            <DataTwinMap />
                            <NarrativeFeed executionLog={executionLog} />
                        </div>

                        {/* Right: The Decision Bridge */}
                        <DecisionBridge />
                    </>
                ) : (
                    <div className="flex-1 flex flex-col gap-6 h-full">
                        <FleetOverwatch fleet={fleet} />
                        <NeuralLogFeed />
                    </div>
                )}
            </div>
        </div>
    )
}
