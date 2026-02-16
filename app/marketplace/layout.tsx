
import { MarketplaceNav } from "@/components/domain/marketplace/marketplace-nav"
export default function MarketplaceLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col min-h-full pt-4">
            <MarketplaceNav />
            <div className="flex-1 bg-background">
                {children}
            </div>
        </div>
    )
}

