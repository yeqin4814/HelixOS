import { PartnershipHub } from "@/components/domain/management/partnership-hub"

export default function PartnershipPage() {
    return (
        <div className="flex-1 overflow-auto p-8">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-heading font-bold tracking-tight">Data Partnership Hub</h1>
                    <p className="text-muted-foreground text-sm font-mono uppercase tracking-widest text-[10px]">Strategic Vendor &amp; Partnership Management</p>
                </div>
            </div>

            <PartnershipHub />
        </div>
    )
}
