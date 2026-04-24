import { AccessRequestEntity, AccessRequestProps } from "../entities/access-request";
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
//# sourceMappingURL=access-repository.d.ts.map