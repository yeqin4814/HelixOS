import { PersonaGuard } from "@/components/shell/persona-guard"

export default function TriageHubLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Only Operations Lead (and Admins) can access the Triage Hub
    return (
        <PersonaGuard requiredRole="operations_lead">
            {children}
        </PersonaGuard>
    )
}
