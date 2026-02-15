"use client"

import { PageHeader } from "@/components/ui/page-header"
import { Activity } from "lucide-react"

export default function TestPage() {
    return (
        <div className="p-8">
            <PageHeader
                title="Isolation Test"
                description="Testing if PageHeader is the reason for failures."
                icon={Activity}
            />
            <div className="mt-8">
                If you see this, PageHeader is working!
            </div>
        </div>
    )
}
