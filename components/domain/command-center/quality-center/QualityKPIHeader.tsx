"use client"

import React from "react"
import { CheckCircle2, ShieldCheck, Award, Filter } from "lucide-react"
import { KPICard } from "@/components/domain/kpi-card"
import { motion } from "framer-motion"

export function QualityKPIHeader() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 w-full"
        >
            <KPICard
                title="Trust Score Index"
                value="94.2"
                trend="+2.1"
                trendUp={true}
                icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            />
            <KPICard
                title="Certified Assets"
                value="842"
                trend="+12"
                trendUp={true}
                icon={<Award className="h-4 w-4 text-blue-500" />}
            />
            <KPICard
                title="Active Validation"
                value="2.4k"
                icon={<ShieldCheck className="h-4 w-4 text-purple-500" />}
            />
            <KPICard
                title="Auto-Remediated"
                value="128"
                trend="+14"
                trendUp={true}
                icon={<Filter className="h-4 w-4 text-amber-500" />}
            />
        </motion.div>
    )
}
