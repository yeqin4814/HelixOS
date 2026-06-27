"use client"

import Link from "next/link"
import { ShieldCheck, SlidersHorizontal, ClipboardList, ArrowUpRight, ScrollText } from "lucide-react"

import { PageHeader } from "@/components/atomic/page-header"
import { ApprovalPolicyEditor } from "@/components/features/settings/approval-policy-editor"

interface SettingsLink {
  href: string
  title: string
  description: string
  icon: typeof ShieldCheck
}

const SETTINGS_LINKS: SettingsLink[] = [
  {
    href: "/governance",
    title: "Governance Command Center",
    description: "Active governance layer, audit trail, and policy enforcement for semi-autonomous operations.",
    icon: ShieldCheck,
  },
  {
    href: "/data-needs",
    title: "Data Needs",
    description: "Submit and track NeedContracts — testable, policy-checked data requests.",
    icon: ClipboardList,
  },
]

export default function SettingsPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] p-8 gap-6 overflow-y-auto">
      <PageHeader
        title="Settings"
        description="Platform configuration, governance, and approval policy."
        badge="Configuration"
        badgeVariant="indigo"
        icon={SlidersHorizontal}
        size="compact"
      />

      <section className="rounded-xl border border-border/60 bg-card/40 p-6">
        <div className="mb-4 flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Approval Policy
          </h2>
        </div>
        <ApprovalPolicyEditor />
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SETTINGS_LINKS.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-border/60 bg-card/40 p-6 transition-all hover:border-indigo-400/60 hover:bg-card/70"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-lg bg-indigo-500/10 p-2.5 text-indigo-500">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <h2 className="mt-4 text-sm font-bold text-foreground">{item.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
