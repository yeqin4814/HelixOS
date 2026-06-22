import {
    detectCodeSetMentions,
    extractCohortCriteria,
    type CohortTask,
    type IntentCriterion,
} from "@/lib/evidence-center/cohort-criteria-extractor";

export type ProtocolUploadArtifact = {
    description?: string;
    full_source_preview?: string;
    raw_preview?: string;
    tasks?: CohortTask[];
    cohort_intent?: {
        payload?: {
            criteria?: IntentCriterion[];
            confidence?: {
                overall?: number;
            };
            provenance?: {
                sourcePreview?: string;
            };
        };
    };
};

export class CohortIntentAdapter {
    constructor(private readonly artifact: ProtocolUploadArtifact) {}

    getCanonicalCriteria() {
        return extractCohortCriteria({
            tasks: this.artifact.tasks,
            fallbackText: this.getSourceText(),
            intentCriteria: this.artifact.cohort_intent?.payload?.criteria,
        });
    }

    getCodeSetMentions() {
        return detectCodeSetMentions(this.getSourceText(), this.artifact.tasks);
    }

    getConfidenceScore() {
        return this.artifact.cohort_intent?.payload?.confidence?.overall ?? 0;
    }

    isReadyForFinalization(hasSupplementalCodeResolution: boolean) {
        return this.getCodeSetMentions().length > 0 || hasSupplementalCodeResolution;
    }

    private getSourceText() {
        return (
            this.artifact.full_source_preview ||
            this.artifact.cohort_intent?.payload?.provenance?.sourcePreview ||
            this.artifact.raw_preview ||
            this.artifact.description ||
            ""
        );
    }
}
