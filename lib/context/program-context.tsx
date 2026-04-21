"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

export type ProgramStage = "design" | "biomarkers" | "safety" | "strategy" | "evidence" | "ready"

export interface Program {
  id: string
  name: string
  candidateName: string
  smiles: string
  bindingAffinity?: number
  safetyScore?: number
  riskFindings?: string[]
  fragilityIndex?: number
  regulatoryGaps?: string[]
  targetProfile?: {
    symbol: string
    tumorType: string
    mechanism: string
  }
  primaryTarget?: string
  biomarkers?: string[]
  studyRationale?: string
  lastSyncAt?: number
  stage: ProgramStage
  lastModified: string
}

interface ProgramContextType {
  programs: Program[]
  activeProgramId: string | null
  addProgram: (program: Omit<Program, "id" | "lastModified">) => void
  updateProgram: (id: string, updates: Partial<Program>) => void
  deleteProgram: (id: string) => void
  setActiveProgramId: (id: string | null) => void
  activeProgram: Program | null
}

const ProgramContext = createContext<ProgramContextType | undefined>(undefined)

export function ProgramProvider({ children }: { children: React.ReactNode }) {
  const [programs, setPrograms] = useState<Program[]>([])
  const [activeProgramId, setActiveProgramId] = useState<string | null>(null)

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem("helix_programs")
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setPrograms(parsed)
      } catch (e) {
        console.error("Failed to parse programs", e)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("helix_programs", JSON.stringify(programs))
  }, [programs])

  const addProgram = (program: Omit<Program, "id" | "lastModified">) => {
    const newProgram: Program = {
      ...program,
      id: Math.random().toString(36).substring(2, 9),
      lastModified: new Date().toISOString(),
    }
    setPrograms((prev) => [...prev, newProgram])
    setActiveProgramId(newProgram.id)
  }

  const updateProgram = (id: string, updates: Partial<Program>) => {
    setPrograms((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...updates, lastModified: new Date().toISOString() }
          : p
      )
    )
  }

  const deleteProgram = (id: string) => {
    setPrograms((prev) => prev.filter((p) => p.id !== id))
    if (activeProgramId === id) setActiveProgramId(null)
  }

  const activeProgram = programs.find((p) => p.id === activeProgramId) || null

  return (
    <ProgramContext.Provider
      value={{
        programs,
        activeProgramId,
        addProgram,
        updateProgram,
        deleteProgram,
        setActiveProgramId,
        activeProgram,
      }}
    >
      {children}
    </ProgramContext.Provider>
  )
}

export function useProgram() {
  const context = useContext(ProgramContext)
  if (!context) {
    throw new Error("useProgram must be used within a ProgramProvider")
  }
  return context
}
