"use client"

import { useState } from "react"
import { MOCK_CODIFIED_RULES, TechnicalRule } from "@/lib/domain/policies/mock-codified"
import { useToast } from "@/components/atomic/toast"

export function useCodifiedPolicy() {
    const { showToast } = useToast()
    const [rules, setRules] = useState<TechnicalRule[]>(MOCK_CODIFIED_RULES)
    const [selectedRuleId, setSelectedRuleId] = useState<string>(MOCK_CODIFIED_RULES[0].id)
    const [searchQuery, setSearchQuery] = useState("")
    const [isValidating, setIsValidating] = useState(false)
    const [isExecutingAll, setIsExecutingAll] = useState(false)

    const selectedRule = rules.find(r => r.id === selectedRuleId) || rules[0]

    const filteredRules = rules.filter(rule =>
        rule.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rule.policyId.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const handleRevalidate = async () => {
        setIsValidating(true)
        showToast({
            title: "Rule Validation Started",
            description: `Connecting to ${selectedRule.platform} to verify enforcement of ${selectedRule.id}...`,
            type: "info"
        })

        // Simulate technical check
        await new Promise(resolve => setTimeout(resolve, 2000))

        const updatedRules = rules.map(r => {
            if (r.id === selectedRule.id) {
                return {
                    ...r,
                    lastRun: new Date().toISOString(),
                    status: "Compliant" as const
                }
            }
            return r
        })

        setRules(updatedRules)
        setIsValidating(false)
        showToast({
            title: "Validation Complete",
            description: `${selectedRule.id} is now fully synchronized with production environment.`,
            type: "success"
        })
    }

    const handleExecuteAll = async () => {
        setIsExecutingAll(true)
        showToast({
            title: "Batch Execution Triggered",
            description: `Initiating technical verification for all ${rules.length} codified rules...`,
            type: "info"
        })

        // Simulate batch execution
        await new Promise(resolve => setTimeout(resolve, 3000))

        const updatedRules = rules.map(r => ({
            ...r,
            lastRun: new Date().toISOString()
        }))

        setRules(updatedRules)
        setIsExecutingAll(false)
        showToast({
            title: "Global Execution Success",
            description: "All enforcement decision relays updated. No critical drift detected.",
            type: "success"
        })
    }

    const showAuditTrail = () => {
        showToast({
            title: "Accessing Audit Vault",
            description: "Fetching immutable change logs for codified policy enforcement...",
            type: "info"
        })
    }

    return {
        rules,
        selectedRule,
        filteredRules,
        setSelectedRuleId,
        searchQuery,
        setSearchQuery,
        isValidating,
        isExecutingAll,
        handleRevalidate,
        handleExecuteAll,
        showAuditTrail
    }
}
