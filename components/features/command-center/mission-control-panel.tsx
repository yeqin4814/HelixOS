"use client"

import React, { useState, useEffect } from "react"
import { useMissionControl } from "@/hooks/domain/use-mission-control"
import { IntentBar } from "./mission-control/IntentBar"
import { DataTwinMap } from "./mission-control/DataTwinMap"
import { NarrativeFeed } from "./mission-control/NarrativeFeed"
import { DecisionBridge } from "./mission-control/DecisionBridge"
import { FleetOverwatch } from "./mission-control/FleetOverwatch"
import { NeuralLogFeed } from "./mission-control/NeuralLogFeed"

export function MissionControlPanel() {
    const [isMounted, setIsMounted] = useState(false)
    const [intent, setIntent] = useState("")
    const [activeTab, setActiveTab] = useState<'control' | 'fleet'>('control')
    
    // Phase 5: Consolidated Mission Observation Hook (F12)
    const { 
        currentTime, 
        fleet, 
        fleetStatus,
        fleetError,
        isExecuting, 
        executionLog, 
        executeIntent,
        refreshFleet
    } = useMissionControl();

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const handleExecute = async () => {
        const success = await executeIntent(intent);
        if (success) setIntent("");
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
                        <FleetOverwatch fleet={fleet} fleetStatus={fleetStatus} fleetError={fleetError} onRetry={refreshFleet} />
                        <NeuralLogFeed />
                    </div>
                )}
            </div>
        </div>
    )
}
