"use client"

import { VendorCard } from "@/components/domain/marketplace/vendor-card"
import { Input } from "@/components/ui/input"
import { Search, Filter, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"

const MOCK_VENDORS = [
    {
        id: "v1",
        name: "IQVIA",
        logo: "IQ",
        description: "Global provider of advanced analytics, technology solutions, and clinical research services to the life sciences industry.",
        activeLicenses: 12,
        reviewScore: 4.8,
        status: "Active" as const,
        contractId: "CTR-2024-IQV",
        sla: {
            uptime: "Daily Updates",
            delivery: "Snowflake Share",
            support: "SFTP / S3"
        }
    },
    {
        id: "v2",
        name: "Symphony Health",
        logo: "SH",
        description: "High-value data, analytics, and technology solutions for biopharmaceutical manufacturers, payers, and providers (ICON).",
        activeLicenses: 8,
        reviewScore: 4.5,
        status: "Active" as const,
        contractId: "CTR-2023-SYM",
        sla: {
            uptime: "Weekly Updates",
            delivery: "AWS Data Exchange",
            support: "API / Batch"
        }
    },
    {
        id: "v3",
        name: "Optum",
        logo: "OP",
        description: "Health services and innovation company. Provides EHR, claims, and socio-economic data for real-world evidence.",
        activeLicenses: 5,
        reviewScore: 4.2,
        status: "Negotiating" as const,
        contractId: "CTR-PENDING",
        sla: {
            uptime: "Monthly Updates",
            delivery: "Direct Feed",
            support: "Secure Portal"
        }
    },
    {
        id: "v4",
        name: "TriNetX",
        logo: "TN",
        description: "Global health research network that connects the world of drug discovery and development from pharmaceutical companies to care centers.",
        activeLicenses: 3,
        reviewScore: 4.7,
        status: "Active" as const,
        contractId: "CTR-2024-TNX",
        sla: {
            uptime: "Real-time",
            delivery: "Platform Access",
            support: "Query Builder"
        }
    },
    {
        id: "v5",
        name: "Komodo Health",
        logo: "KH",
        description: "Healthcare Map™ tracking individual patient journeys to capture the most complete view of patient health.",
        activeLicenses: 4,
        reviewScore: 4.6,
        status: "Active" as const,
        contractId: "CTR-2024-KMD",
        sla: {
            uptime: "Daily Updates",
            delivery: "Sentinel App",
            support: "Snowflake"
        }
    },
    {
        id: "v6",
        name: "Decision Resources Group",
        logo: "DG",
        description: "High-value data, analytics, and insights products and services to the healthcare industry (Part of Clarivate).",
        activeLicenses: 1,
        reviewScore: 3.9,
        status: "Under Review" as const,
        contractId: "CTR-REV-DRG",
        sla: {
            uptime: "Quarterly",
            delivery: "PDF / Excel",
            support: "Email"
        }
    }
]

export default function VendorsPage() {
    return (
        <div className="flex flex-col gap-8 p-8 max-w-7xl mx-auto w-full">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-heading font-bold text-foreground">Data Vendors & Sources</h1>
                    <p className="text-muted-foreground">Manage relationships, contracts, and active licenses with data providers.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search vendors..." className="pl-9 h-10 bg-card" />
                    </div>
                    <Button variant="outline" className="gap-2 h-10">
                        <Filter className="h-4 w-4" />
                        Filters
                    </Button>
                </div>
            </div>

            {/* Vendor Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MOCK_VENDORS.map((vendor) => (
                    <VendorCard key={vendor.id} vendor={vendor} />
                ))}
            </div>

            {/* Empty State / CTA */}
            <div className="rounded-xl border border-dashed border-border bg-muted/30 p-8 flex flex-col items-center justify-center text-center gap-4">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Building2 className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                    <h3 className="font-semibold text-foreground">Don&apos;t see a vendor?</h3>
                    <p className="text-sm text-muted-foreground mt-1 text-balance max-w-md mx-auto">
                        Request a new vendor onboarding or data source evaluation through the Data Concierge.
                    </p>
                </div>
                <Button variant="secondary">Request New Vendor</Button>
            </div>
        </div>
    )
}
