import { PersonaGuard } from "@/components/layout/persona-guard"

export default function ContractsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Only Operations Lead (and Admins) can access the Contracts Board
    return (
        <PersonaGuard requiredRole="operations_lead">
            {children}
        </PersonaGuard>
    )
}
