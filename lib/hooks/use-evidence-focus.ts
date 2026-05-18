"use client"

import { useState } from "react"
import { StakeholderType, STAKEHOLDER_CONFIGS } from "@helix/evidence-center";

export function useEvidenceFocus() {
    const [isFocusModalOpen, setIsFocusModalOpen] = useState(false)
    const [stakeholderMode, setStakeholderMode] = useState<StakeholderType>(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('helix_evidence_mode') as StakeholderType | null;
            if (stored && Object.prototype.hasOwnProperty.call(STAKEHOLDER_CONFIGS, stored)) {
                return stored
            }
        }
        return 'general'
    })

    const config = STAKEHOLDER_CONFIGS[stakeholderMode]

    const handleStakeholderSelect = (type: StakeholderType) => {
        setStakeholderMode(type)
        localStorage.setItem('helix_evidence_mode', type)
        setIsFocusModalOpen(false)
    }

    return {
        stakeholderMode,
        config,
        isFocusModalOpen,
        setIsFocusModalOpen,
        handleStakeholderSelect
    }
}
