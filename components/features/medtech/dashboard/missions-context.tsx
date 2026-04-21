"use client"

import React, { createContext, useContext, useState, useCallback } from 'react'

export interface Mission {
    id: string
    label: string
    status: 'completed' | 'in_progress' | 'failed'
    type: string
    timestamp: Date
}

const INITIAL_MISSIONS: Mission[] = [
    { id: '1', label: "Lead Failure Correlation", status: "completed", type: "Signal Lab", timestamp: new Date() },
    { id: '2', label: "IVDR Class III Recertify", status: "in_progress", type: "PMCF", timestamp: new Date() },
    { id: '3', label: "Valve Beta Cohort Twin", status: "completed", type: "Digital Twin", timestamp: new Date() }
]

interface MissionsContextType {
    missions: Mission[]
    addMission: (mission: Omit<Mission, 'id' | 'timestamp'>) => string
    updateMissionStatus: (id: string, status: Mission['status']) => void
    isGenerating: boolean
    setGenerating: (val: boolean) => void
    activeDeviceId: string | null
    setActiveDeviceId: (id: string | null) => void
    activeCohortId: string | null
    setActiveCohortId: (id: string | null) => void
    isSimulating: boolean
    setIsSimulating: (val: boolean) => void
}

const MissionsContext = createContext<MissionsContextType | undefined>(undefined)

export function MissionsProvider({ children }: { children: React.ReactNode }) {
    const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS)
    const [isGenerating, setGenerating] = useState(false)
    const [activeDeviceId, setActiveDeviceId] = useState<string | null>("DVC-8491")
    const [activeCohortId, setActiveCohortId] = useState<string | null>("HF-CLASS-III")
    const [isSimulating, setIsSimulating] = useState(false)

    const addMission = useCallback((newMission: Omit<Mission, 'id' | 'timestamp'>) => {
        const id = Math.random().toString(36).substr(2, 9)
        const mission: Mission = {
            ...newMission,
            id,
            timestamp: new Date()
        }
        setMissions(prev => [mission, ...prev])
        return id
    }, [])

    const updateMissionStatus = useCallback((id: string, status: Mission['status']) => {
        setMissions(prev => prev.map(m => m.id === id ? { ...m, status } : m))
    }, [])

    return (
        <MissionsContext.Provider value={{ 
            missions, 
            addMission, 
            updateMissionStatus,
            isGenerating,
            setGenerating,
            activeDeviceId,
            setActiveDeviceId,
            activeCohortId,
            setActiveCohortId,
            isSimulating,
            setIsSimulating
        }}>
            {children}
        </MissionsContext.Provider>
    )
}

export function useMissions() {
    const context = useContext(MissionsContext)
    if (context === undefined) {
        throw new Error("useMissions must be used within a MissionsProvider")
    }
    return context
}
