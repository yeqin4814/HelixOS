import { PersonaGuard } from "@/components/layout/persona-guard"

export default function ObservabilityLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Only Operations Lead (and Admins) can access the Observability Hub
    return (
        <PersonaGuard requiredRole="operations_lead">
            {children}
        </PersonaGuard>
    )
}
