import { IAccessRepository } from "../domain/ports/access-repository";
import { IEvaluatorService } from "../domain/ports/evaluator-service";
/**
 * ProcessAccessRequestUseCase
 *
 * Orchestrates the creation and evaluation of an access request.
 * Follows the Hexagonal Architecture pattern by using Ports.
 */
export declare class ProcessAccessRequestUseCase {
    private repository;
    private evaluator;
    constructor(repository: IAccessRepository, evaluator: IEvaluatorService);
    execute(params: {
        assetId: string;
        assetName: string;
        requesterName: string;
        planOfUse: string;
        userRole: string;
    }): Promise<any>;
}
//# sourceMappingURL=process-access-request.d.ts.map