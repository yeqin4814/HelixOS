/**
 * AIModelEntity — Rich Domain Entity
 *
 * Encapsulates AI model properties and business rules.
 * Previously defined as an anemic interface in components/domain/model-card.tsx.
 * Now follows the same hexagonal pattern as AccessRequestEntity.
 */

// ─── Value Types ───────────────────────────────────────────────────────────────

export type RiskLevel = "High" | "Medium" | "Low";
export type ModelStatus = "Production" | "Staging" | "Development" | "Retiring";
export type ComplianceStatus = "Compliant" | "Review Needed" | "Non-Compliant";

export interface AssetUsage {
    id: string;
    name: string;
    type: "Source" | "Feature" | "Output";
    status: "Active" | "Idle" | "Stale";
    lastAccessed: string;
}

// ─── AIModel Props (Data Transfer Shape) ───────────────────────────────────────

export interface AIModelProps {
    id: string;
    name: string;
    version: string;
    purpose: string;
    riskLevel: RiskLevel;
    status: ModelStatus;
    driftScore: number;
    complianceStatus: ComplianceStatus;
    trainingData: string;
    liveAssets?: AssetUsage[];
    standards?: string[];
    // FAIR Metadata
    methodology?: string;
    team?: {
        internal: string[];
        external?: string[];
    };
    objective?: string;
    applications?: string[];
    datasets?: string[];
    trustScore?: number;
    trustStatement?: string;
    scores?: {
        reasoning: number;
        extraction: number;
        speed: number;
    };
}

// ─── Backward-Compatible Type Alias ────────────────────────────────────────────

/**
 * @deprecated Use AIModelProps directly. This alias exists for backward
 * compatibility with existing imports of `AIModel` across the codebase.
 */
export type AIModel = AIModelProps;

// ─── Constants ─────────────────────────────────────────────────────────────────

const DRIFT_THRESHOLD_CRITICAL = 10;
const DRIFT_THRESHOLD_WARNING = 3;
const CLINICAL_STANDARDS = ["CDISC", "SDTM", "ADaM", "FHIR", "OMOP"];

// ─── Domain Entity ─────────────────────────────────────────────────────────────

export class AIModelEntity {
    private props: AIModelProps;

    constructor(props: AIModelProps) {
        this.props = { ...props };
    }

    // ── Factory ──────────────────────────────────────────────────────────────

    static fromProps(props: AIModelProps): AIModelEntity {
        return new AIModelEntity(props);
    }

    // ── Business Rules ───────────────────────────────────────────────────────

    /**
     * A model is compliant if its complianceStatus is "Compliant"
     * AND drift is below the critical threshold.
     */
    isCompliant(): boolean {
        return (
            this.props.complianceStatus === "Compliant" &&
            this.props.driftScore < DRIFT_THRESHOLD_CRITICAL
        );
    }

    /**
     * Determines whether drift has exceeded the warning threshold
     * and the model requires immediate attention.
     */
    isDrifting(): boolean {
        return this.props.driftScore > DRIFT_THRESHOLD_WARNING;
    }

    /**
     * Returns a computed risk category factoring in both the
     * declared risk level and observed drift.
     */
    computedRiskCategory(): RiskLevel {
        if (this.props.riskLevel === "High" || this.props.driftScore >= DRIFT_THRESHOLD_CRITICAL) {
            return "High";
        }
        if (this.props.riskLevel === "Medium" || this.props.driftScore >= DRIFT_THRESHOLD_WARNING) {
            return "Medium";
        }
        return "Low";
    }

    /**
     * Checks whether this model's objectives match a given target.
     */
    matchesObjective(objective: string): boolean {
        if (!this.props.objective) return false;
        return this.props.objective.toLowerCase().includes(objective.toLowerCase());
    }

    /**
     * Returns true if the model is registered against any clinical standard.
     */
    hasClinicalStandards(): boolean {
        if (!this.props.standards || this.props.standards.length === 0) return false;
        return this.props.standards.some((s) => CLINICAL_STANDARDS.includes(s));
    }

    /**
     * Returns true if the model is production-ready:
     * status is Production, compliant, and not critically drifting.
     */
    isProductionReady(): boolean {
        return (
            this.props.status === "Production" &&
            this.isCompliant() &&
            !this.isDrifting()
        );
    }

    /**
     * Returns a count of active live assets connected to this model.
     */
    activeAssetCount(): number {
        if (!this.props.liveAssets) return 0;
        return this.props.liveAssets.filter((a) => a.status === "Active").length;
    }

    // ── Mutations ────────────────────────────────────────────────────────────

    updateComplianceStatus(status: ComplianceStatus): void {
        this.props.complianceStatus = status;
    }

    updateDriftScore(score: number): void {
        this.props.driftScore = score;
    }

    retire(): void {
        this.props.status = "Retiring";
    }

    // ── Serialization ────────────────────────────────────────────────────────

    toJSON(): AIModelProps {
        return { ...this.props };
    }

    // ── Accessors ────────────────────────────────────────────────────────────

    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get version() { return this.props.version; }
    get purpose() { return this.props.purpose; }
    get riskLevel() { return this.props.riskLevel; }
    get status() { return this.props.status; }
    get driftScore() { return this.props.driftScore; }
    get complianceStatus() { return this.props.complianceStatus; }
    get trainingData() { return this.props.trainingData; }
    get standards() { return this.props.standards; }
    get methodology() { return this.props.methodology; }
    get team() { return this.props.team; }
    get objective() { return this.props.objective; }
    get applications() { return this.props.applications; }
    get datasets() { return this.props.datasets; }
    get liveAssets() { return this.props.liveAssets; }
    get trustScore() { return this.props.trustScore; }
    get trustStatement() { return this.props.trustStatement; }
    get scores() { return this.props.scores; }
}
