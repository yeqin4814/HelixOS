"use client"

import { VendorCard } from "@/components/features/marketplace/vendor-card"
import { Input } from "@/components/atomic/input"
import { Search, Filter, Building2 } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"
import { PageHeader } from "@/components/atomic/page-header"
import { motion, AnimatePresence } from "framer-motion"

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
        },
        pharmaScore: 98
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
        },
        pharmaScore: 94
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
        },
        pharmaScore: 91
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
        },
        pharmaScore: 96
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
        },
        pharmaScore: 95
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
        },
        pharmaScore: 82
    }
]

export default function VendorsPage() {
    const feedback = useFeedback()

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    } as const

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 20
            }
        }
    } as const

    return (
        <div className="flex flex-col gap-8 pt-4 w-full">
            {/* Header */}
            <PageHeader
                title="Data Vendors & Sources"
                description="Manage relationships, contracts, and active licenses with data providers."
                icon={Building2}
                className="text-heading-lab"
            >
                <div className="flex items-center gap-4">
                    <div className="relative w-72 group">
                        <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground group-focus-within:text-discovery transition-colors duration-300" />
                        <Input 
                            placeholder="Search vendors…" 
                            className="pl-11 h-10 bg-muted/20 border-border/50 rounded-xl focus:ring-discovery/20 focus:border-discovery transition-all duration-300 glass" 
                        />
                    </div>
                </div>
            </PageHeader>

            {/* Vendor Grid */}
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
                {MOCK_VENDORS.map((vendor) => (
                    <motion.div key={vendor.id} variants={itemVariants}>
                        <VendorCard vendor={vendor} className="h-full border-discovery/5 hover:border-discovery/20 glass-premium transition-all duration-500 hover:glow-discovery" />
                    </motion.div>
                ))}
            </motion.div>

            {/* Empty State / CTA */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="rounded-[2rem] border border-dashed border-border/50 bg-muted/5 p-12 flex flex-col items-center justify-center text-center gap-6 mb-24 glass"
            >
                <div className="h-16 w-16 rounded-2xl bg-muted/50 border border-border/50 flex items-center justify-center text-discovery">
                    <Building2 className="h-8 w-8 opacity-50" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-foreground tracking-tight text-heading-lab">Don&apos;t see a vendor?</h3>
                    <p className="text-sm text-muted-foreground/70 text-balance max-w-md mx-auto leading-relaxed">
                        Request a new vendor onboarding or data source evaluation through the specialized **Data Concierge**.
                    </p>
                </div>
                <Button 
                    variant="secondary" 
                    className="h-11 px-8 rounded-xl font-bold uppercase tracking-[0.15em] text-[10px] text-data hover:bg-discovery hover:text-white transition-all duration-300"
                    onClick={() => feedback.setLoading("Navigating to Legal/Procurement concierge…")}
                >
                    Request New Vendor
                </Button>
                <InlineStatus feedback={feedback.feedback} />
            </motion.div>
        </div>
    )
}

