import { EvidenceStudy, EvidenceStudyArtifact, EvidenceStudyStage, EvidenceStudyStageStatus } from "../entities";
import { IStudyRepository } from "../study-repository";

export interface WorkflowSyncInput {
    id: string;
    title: string;
    studyObjective: string;
    researchQuestion: string;
    hypothesis: string;
    detailA: string;
    detailB: string;
    element: string;
    templateName: string;
    owner: string;
}

/**
 * SyncWorkflowWithEvidenceUseCase
 * 
 * Orchestrates the synchronization between a Protocol Workflow draft
 * and its corresponding formal Evidence Study asset.
 */
export class SyncWorkflowWithEvidenceUseCase {
    constructor(private repository: IStudyRepository) {}

    async execute(input: WorkflowSyncInput): Promise<EvidenceStudy> {
        console.log(`[USE CASE] Syncing Workflow ${input.id} with Evidence Study...`);

        // 1. Fetch existing study or create default
        let study = await this.repository.getStudyById(input.id);
        
        if (study) {
            study.title = input.title;
        } else {
            study = this.createDefaultStudy(input);
        }

        // 2. Update PICO Artifact
        this.updatePicoArtifact(study, input);

        // 3. Process Gate Checks & Stage Progression
        this.processGateProgression(study, input);

        // 4. Persist Changes
        const saved = await this.repository.saveStudy(study);
        
        console.log(`[USE CASE] Sync completed for ${input.id}. Current Stage: ${saved.stage}`);
        return saved;
    }

    private createDefaultStudy(input: WorkflowSyncInput): EvidenceStudy {
        const now = new Date().toISOString();
        return {
            id: input.id,
            title: input.title,
            description: "",
            origin: "wizard",
            status: "active",
            stage: "intake",
            stageStatus: "in_progress",
            owner: input.owner,
            updatedAt: now,
            createdAt: now,
            artifacts: [],
            gateChecks: {
                intake: { requiredArtifacts: ["pico"], completedChecks: [], lockedReason: null },
                feasibility: { requiredArtifacts: ["feasibility_certificate"], completedChecks: [], lockedReason: "Intake gate not cleared" },
                analytic_design: { requiredArtifacts: ["analytic_model"], completedChecks: [], lockedReason: "Feasibility gate not cleared" },
                execution_review: { requiredArtifacts: ["execution_plan"], completedChecks: [], lockedReason: "Analytic design gate not cleared" },
                governance: { requiredArtifacts: [], completedChecks: [], lockedReason: "Execution review gate not cleared" },
                reporting: { requiredArtifacts: ["final_report"], completedChecks: [], lockedReason: "Governance gate not cleared" },
            },
            provenance: {},
            pushback: {
                eligible: true,
                lastPushedAt: null
            }
        };
    }

    private updatePicoArtifact(study: EvidenceStudy, input: WorkflowSyncInput) {
        const picoArtifactId = `pico-${input.id}`;
        const picoArtifact: EvidenceStudyArtifact = {
            id: picoArtifactId,
            type: "pico",
            title: `PICO Spec: ${input.element.charAt(0).toUpperCase() + input.element.slice(1)}`,
            uri: `internal://evidence/pico/${input.id}`,
            source: "manual",
            metadata: {
                element: input.element,
                objective: input.studyObjective,
                question: input.researchQuestion,
                hypothesis: input.hypothesis,
                design: { a: input.detailA, b: input.detailB },
                template: input.templateName
            }
        };

        const existingPicoIdx = study.artifacts.findIndex(a => a.id === picoArtifactId || a.type === "pico");
        if (existingPicoIdx >= 0) {
            study.artifacts[existingPicoIdx] = picoArtifact;
        } else {
            study.artifacts.push(picoArtifact);
        }
    }

    private processGateProgression(study: EvidenceStudy, input: WorkflowSyncInput) {
        if (study.gateChecks.intake) {
            const hasObjective = input.studyObjective.length > 20;
            const hasCriteria = input.detailA.length > 10;
            
            if (hasObjective && hasCriteria) {
                if (!study.gateChecks.intake.completedChecks.includes("pico")) {
                    study.gateChecks.intake.completedChecks.push("pico");
                }
                
                // Auto-advance stage if Intake is fully cleared
                const missing = study.gateChecks.intake.requiredArtifacts.filter(art => 
                    !study.gateChecks.intake!.completedChecks.includes(art)
                );
                
                if (missing.length === 0 && study.stage === "intake") {
                    study.stage = "feasibility";
                    study.stageStatus = "in_progress";
                }
            }
        }
    }
}
