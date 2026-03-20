"use client"

import { useState } from "react"

export function useCompetitiveHub() {
    const [activeTab, setActiveTab] = useState("landscape")

    // Additional logic for adding competitors, exporting reports etc. can go here.

    return {
        activeTab,
        setActiveTab
    }
}
