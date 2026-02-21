import { PersonaGuard } from "@/components/shell/persona-guard"

export default function InsightsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="any" blockOperationsLead={true}>
            {children}
        </PersonaGuard>
    )
}
