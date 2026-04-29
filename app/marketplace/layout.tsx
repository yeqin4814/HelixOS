
import { MarketplaceNav } from "@/components/features/marketplace/marketplace-nav"
import { PersonaGuard } from "@/components/layout/persona-guard"

export default function MarketplaceLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PersonaGuard requiredRole="any">
            <div className="flex flex-col min-h-full pt-4 px-4">
                <MarketplaceNav />
                <div className="flex-1">
                    {children}
                </div>
            </div>
        </PersonaGuard>
    )
}

