import { AccessRequestEntity, AccessRequestProps, AccessStatus } from "./entity";
import { OperationalAuditLog } from "../symphony/semantic-types";

/**
 * IAccessRepository
 * 
 * Hexagonal Port: Interface for persistence.
 */
export interface IAccessRepository {
    save(request: AccessRequestEntity): Promise<void>;
    update(request: AccessRequestEntity): Promise<void>;
    findById(id: string): Promise<AccessRequestEntity | null>;
    findAll(): Promise<AccessRequestProps[]>;
}

export interface EvaluationResult {
    status: AccessStatus;
    reasoning: string[];
    riskScore: number;
    approvedDuration?: string;
}

/**
 * IEvaluatorService
 * 
 * Hexagonal Port: Interface for access evaluation logic (AI or Rule-based).
 */
export interface IEvaluatorService {
    evaluate(request: AccessRequestEntity): Promise<EvaluationResult>;
}

/**
 * IAuditRepository
 * 
 * Hexagonal Port: Interface for immutable operational audit logging.
 */
export interface IAuditRepository {
    /**
     * Persists an audit log entry.
     */
    log(entry: OperationalAuditLog): Promise<void>;

    /**
     * Retrieves an audit log by its immutable trail hash/ID.
     */
    findByTrailHash(hash: string): Promise<OperationalAuditLog | null>;
}
