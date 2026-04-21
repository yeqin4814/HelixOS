"use client"

import { PartnershipHub } from "@/components/features/management/partnership-hub"
import { PageHeader } from "@/components/atomic/page-header"
import { Handshake } from "lucide-react"

export default function PartnershipPage() {
    return (
        <div className="flex-1 overflow-auto p-8">
            <PageHeader
                title="Partnership"
                secondaryTitle="Hub"
                description="Strategic Data Vendor & Institutional Partnership Management / Alliance performance and data-sharing orchestration."
                badge="Strategic Alliances"
                badgeVariant="amber"
                icon={Handshake}
            />

            <PartnershipHub />
        </div>
    )
}
