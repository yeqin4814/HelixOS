import { useState, useCallback, useMemo } from "react"
import { useProtocolStore } from "@/lib/stores/protocol-store"
import { EvidenceStudyStage, PICO, PicoElement } from "@/lib/evidence-center/types"
import { StudyCanvasProps } from "../types"

export function useStudyCanvas(props: StudyCanvasProps) {
    const { protocols } = useProtocolStore()
    const { study, pico, setPico, advanceStage, refresh } = props
    
    const [showCertificate, setShowCertificate] = useState(false)
    const [readinessReport, setReadinessReport] = useState<{ 
        isOpen: boolean; 
        missing: string[]; 
        nextStage: string 
    } | null>(null)
    const [sidebarVisible, setSidebarVisible] = useState(true)
    const [isAdvancing, setIsAdvancing] = useState(false)

    const certificateData = useMemo(() => ({
        studyId: study?.id || "RWE-2024-001",
        studyTitle: study?.title || pico?.source || "Daratumumab Comparative Effectiveness",
        datasetName: "TriNetX Enterprise Clinical Data Warehouse",
        generatedAt: new Date().toLocaleDateString() + " 14:02 UTC",
        recommendation: "Go" as const,
        ffpScore: 92,
        ffpBreakdown: {
            clinical: 94,
            regulatory: 88,
            technical: 95
        },
        rationale: "The cohort density exceeds the minimum power requirements (N > 5000) for the specified population. Longitudinality analysis (SPIFD) confirms a median follow-up of 4.2 years post-initial diagnosis, covering primary outcomes.",
        criticalGaps: ["Missing high-resolution ECOG scores for 15% of cohort", "Socio-economic markers sparsely populated"],
        analyticSample: 12450
    }), [study, pico])

    const handleImport = useCallback((protocol: any) => {
        setPico({
            population: protocol.pico.population,
            intervention: protocol.pico.intervention,
            comparator: protocol.pico.comparison,
            outcome: protocol.pico.outcome,
            source: protocol.title
        })
    }, [setPico])

    const handleAdvance = useCallback(async (nextStage: EvidenceStudyStage) => {
        if (!advanceStage) return
        setReadinessReport(null)
        setIsAdvancing(true)
        
        try {
            const result = await advanceStage(nextStage)
            if (!result.success && result.missing) {
                setReadinessReport({
                    isOpen: true,
                    missing: result.missing,
                    nextStage
                })
            } else if (!result.success) {
                console.error("Gate transition failed:", result.error)
                // In production, we'd trigger a toast here
            } else {
                // Success - trigger refresh
                if (refresh) await refresh()
            }
        } catch (error) {
            console.error("Error advancing stage:", error)
        } finally {
            setIsAdvancing(false)
        }
    }, [advanceStage, refresh])

    const handlePushback = useCallback(async () => {
        if (!study?.linkedProtocolId) return
        
        try {
             // In a production app, we'd use a robust API client here
            const res = await fetch('/api/protocols/pushback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    protocolId: study.linkedProtocolId,
                    rationale: "Evidence Center Gap Analysis: Missing artifacts detected for stage transition.",
                    gaps: readinessReport?.missing || []
                })
            })
            if (res.ok) {
                setReadinessReport(null)
                if (refresh) await refresh()
            }
        } catch (error) {
            console.error("Pushback failed:", error)
        }
    }, [study, readinessReport, refresh])

    return {
        protocols,
        showCertificate,
        setShowCertificate,
        readinessReport,
        setReadinessReport,
        sidebarVisible,
        setSidebarVisible,
        isAdvancing,
        certificateData,
        handleImport,
        handleAdvance,
        handlePushback
    }
}
