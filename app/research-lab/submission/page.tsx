"use client"

import { useProgram } from "@/context/program-context"
import { useToast } from "@/components/atomic/toast"
import { NDAAutomator } from "./components/nda-automator"
import { useSubmission } from "./hooks/use-submission"
import { SubmissionHeader } from "./components/submission-header"
import { SubmissionChecklist } from "./components/submission-checklist"
import { RegulatoryFeed } from "./components/regulatory-feed"

export default function SubmissionPage() {
    const { activeProgram } = useProgram()
    const { showToast } = useToast()
    const {
        isRefreshing,
        isAutopilotActive,
        activeAutomator,
        setActiveAutomator,
        handleNewSubmission,
        handleRefreshRuleset,
        runIntegrityScan
    } = useSubmission()

    return (
        <div className="p-8 space-y-12 max-w-7xl mx-auto min-h-screen">
            <SubmissionHeader onNewSubmission={handleNewSubmission} />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
                {/* Module Checklist */}
                <div className="lg:col-span-3 space-y-10">
                    <SubmissionChecklist 
                        onManage={(item) => {
                            if (item.module === "Module 2.5") {
                                setActiveAutomator(item.title)
                            } else {
                                showToast({ 
                                    title: "Module Locked", 
                                    description: "Currently only Module 2.5 is available for agentic drafting.", 
                                    type: "info" 
                                })
                            }
                        }}
                    />
                </div>

                {/* Regulatory Feed */}
                <RegulatoryFeed 
                    activeProgramName={activeProgram?.name}
                    isAutopilotActive={isAutopilotActive}
                    isRefreshing={isRefreshing}
                    onRunScan={runIntegrityScan}
                    onRefreshRules={handleRefreshRuleset}
                />
            </div>

            <NDAAutomator
                isOpen={!!activeAutomator}
                onClose={() => setActiveAutomator(null)}
                moduleTitle={activeAutomator || ""}
            />
        </div>
    )
}
