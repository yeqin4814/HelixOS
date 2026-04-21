"use client"

import FlywheelDashboard from "@/components/features/protocol-engine/flywheel-dashboard"

export default function ProtocolEngineLandingPage() {
    return (
        <div className="min-h-[calc(100vh-10rem)] bg-white dark:bg-slate-950 overflow-auto">
            <FlywheelDashboard />
        </div>
    )
}
