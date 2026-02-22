
import { PersonaGuard } from "@/components/shell/persona-guard"

export default function AIObservatoryLayout({ children }: { children: React.ReactNode }) {
    return (
        <PersonaGuard requiredRole="any">
            {children}
        </PersonaGuard>
    )
}
