import { SafetyDashboard } from "@/components/domain/governance/safety-dashboard"

export default function GovernancePage() {
    return (
        <div className="flex-1 overflow-auto p-8">
            <SafetyDashboard />
        </div>
    )
}
