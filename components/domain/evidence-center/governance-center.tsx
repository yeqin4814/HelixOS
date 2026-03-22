"use client"

import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/ui/page-header"
import { FileCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { StakeholderType } from "@/lib/evidence-center/types"

interface GovernanceCenterProps {
  stakeholderMode?: StakeholderType;
  config?: any;
}

export function GovernanceCenter({
  stakeholderMode = 'general',
  config = { objectiveTitle: 'General Research' }
}: GovernanceCenterProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage"
        secondaryTitle="Studies"
        description={stakeholderMode === 'regulator'
          ? "Standardize study lifecycle management, versioning, and regulatory audit-readiness across the evidence generation pipeline."
          : stakeholderMode === 'payer'
            ? "Manage value-based study portfolios and submission timelines with integrated compliance monitoring."
            : "Centralized study administration for multi-center research, policy enforcement, and evidence versioning."
        }
        badge={config.objectiveTitle}
        badgeVariant={stakeholderMode === 'regulator' ? 'indigo' : stakeholderMode === 'payer' ? 'emerald' : stakeholderMode === 'hcp' ? 'violet' : 'default'}
        icon={FileCheck}
        className="pb-0"
        size="compact"
      >
        <Button 
          onClick={() => {/* New study button logic */}}
          className="shrink-0 h-10 px-6 text-[10px] font-black uppercase tracking-widest gap-2"
        >
          <FileCheck className="h-4 w-4" />
          Create Study
        </Button>
      </PageHeader>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Study Portfolio</h3>
        <div className="space-y-3">
          {/* Placeholder study cards */}
          <div className="p-4 rounded-lg border border-border/50 bg-muted/50 hover:bg-muted/100 transition-colors cursor-pointer">
            <div className="flex justify-between items-start mb-2">
              <h4 className="text-base font-medium">Oncology TTE-001</h4>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
                Locked
              </span>
            </div>
            <p className="text-sm">Target Trial Emulation in Metastatic NSCLC</p>
            <div className="mt-2 flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => alert("Loading immutable study ledger and audit trail...")}
              >
                View Details
              </Button>
            </div>
          </div>
          <div className="p-4 rounded-lg border border-border/50 bg-muted/50 hover:bg-muted/100 transition-colors cursor-pointer">
            <div className="flex justify-between items-start mb-2">
              <h4 className="text-base font-medium">Cardiovascular Safety Study</h4>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                Editable
              </span>
            </div>
            <p className="text-sm">Comparative effectiveness of novel anticoagulants</p>
            <div className="mt-2 flex items-center gap-2">
              <Button 
                onClick={() => {/* Lock study logic */}}
                size="sm"
                variant="outline"
              >
                Lock Study
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}