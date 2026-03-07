"use client"

import { useState, useEffect } from "react"
import { StakeholderType } from "@/lib/evidence-center/types"
import { STAKEHOLDER_CONFIGS } from "@/lib/evidence-center/stakeholder-configs"
import { useChat } from "@/lib/hooks/use-chat"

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

    const { history, setHistory, input, setInput, send } = useChat([
        { role: "assistant", content: getInitialGreeting(stakeholderMode) }
    ]);

    useEffect(() => {
        setHistory([{ role: "assistant", content: getInitialGreeting(stakeholderMode) }]);
    }, [stakeholderMode, setHistory]);

    return {
        stakeholderMode,
        config,
        isFocusModalOpen,
        setIsFocusModalOpen,
        handleStakeholderSelect,
        chat: { history, setHistory, input, setInput, send }
    }
}

function getInitialGreeting(mode: StakeholderType): string {
    switch (mode) {
        case 'regulator':
            return "Calibrated for Regulatory Evidence Mode. How can I help with your study today?"
        case 'payer':
            return "Calibrated for Payer Evidence Mode. How can I help with your study today?"
        case 'hcp':
            return "Calibrated for Medical Evidence Mode. How can I help with your study today?"
        default:
            return "General focus is active. I can help you frame study options across regulatory, payer, and HCP perspectives. Where do you want to start?"
    }
}
