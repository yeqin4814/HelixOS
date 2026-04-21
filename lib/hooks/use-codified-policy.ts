"use client"

import { useState } from "react"
import { MOCK_CODIFIED_RULES, TechnicalRule } from "@/lib/domain/policies/mock-codified"
import { useFeedback } from "@/lib/hooks/use-feedback"

export function useCodifiedPolicy() {
    const feedback = useFeedback()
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
        feedback.setLoading(`Connecting to ${selectedRule.platform} to verify enforcement of ${selectedRule.id}...`)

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
        feedback.setSuccess(`Validation Complete: ${selectedRule.id} is now fully synchronized with production environment.`)
    }

    const handleExecuteAll = async () => {
        setIsExecutingAll(true)
        feedback.setLoading(`Initiating technical verification for all ${rules.length} codified rules...`)

        // Simulate batch execution
        await new Promise(resolve => setTimeout(resolve, 3000))

        const updatedRules = rules.map(r => ({
            ...r,
            lastRun: new Date().toISOString()
        }))

        setRules(updatedRules)
        setIsExecutingAll(false)
        feedback.setSuccess("Global Execution Success: All enforcement decision relays updated. No critical drift detected.")
    }

    const showAuditTrail = () => {
        feedback.setLoading("Fetching immutable change logs for codified policy enforcement...")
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
