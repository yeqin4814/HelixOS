import { StakeholderType, PICO, EvidenceStudy, EvidenceStudyStage, PicoElement } from "@/lib/evidence-center/types"

export interface StudyCanvasProps {
    stakeholderMode: StakeholderType
    config: any
    activeWorkflowElement: PicoElement | null
    setActiveWorkflowElement: (element: PicoElement | null) => void
    setActiveTab?: (tab: string) => void
    pico: PICO
    setPico: (pico: PICO) => void
    onTranslate: () => void
    isLogicTerminalOpen?: boolean
    onCloseLogicTerminal?: () => void
    logicBundle?: any
    onLogicTerminalOpen?: (element: PicoElement) => void
    
    // Lifecycle additions
    study?: EvidenceStudy | null
    advanceStage?: (nextStage: EvidenceStudyStage) => Promise<{ success: boolean; error?: string; missing?: string[] }>
    refresh?: () => Promise<void> | null | void
    isLoading?: boolean
    className?: string

    // Governance
    studyGrade?: 'exploratory' | 'regulatory' | null
    feasibilityStatus?: 'pending' | 'passed' | 'failed'
    onRunFeasibility?: () => void
    missionContext?: {
        objective: string;
        gap: string;
        hypothesis: string;
    } | null;
}

export type StudyStageInfo = {
    id: EvidenceStudyStage
    title: string
    description: string
    color: string
}

export const STUDY_STAGES: StudyStageInfo[] = [
    { id: 'intake', title: 'Protocol Design', description: 'Parameter specification and PICO definition', color: 'indigo-500' },
    { id: 'feasibility', title: 'Data Feasibility', description: 'Cohort density and SPIFD evaluation', color: 'blue-500' },
    { id: 'analytic_design', title: 'Analytic Model', description: 'Covariate balancing and model selection', color: 'emerald-500' },
    { id: 'execution_review', title: 'Execution Review', description: 'Internal validation and review cycle', color: 'amber-500' },
    { id: 'governance', title: 'Governance', description: 'IRB/Ethics and data access audit', color: 'rose-500' },
    { id: 'reporting', title: 'Evidence Output', description: 'Synthesis and final report generation', color: 'violet-500' },
    { id: 'completed', title: 'Study Closed', description: 'Artifacts archived and study finalized', color: 'gray-500' }
]
