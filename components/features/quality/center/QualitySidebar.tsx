"use client"

import React from "react"
import { QualityAgentChat } from "@/components/features/quality/quality-agent-chat"
import { motion } from "framer-motion"

export function QualitySidebar() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full xl:w-96 flex flex-col gap-6"
        >
            <QualityAgentChat />
        </motion.div>
    )
}
