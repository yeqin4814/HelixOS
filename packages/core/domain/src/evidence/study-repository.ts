import { EvidenceStudy, StudyStatus } from "./entities";

/**
 * Study Repository Port
 * 
 * Defines the persistence contract for Evidence Studies.
 */
export interface IStudyRepository {
    /**
     * Retrieves all studies matching optional filters.
     */
    listStudies(): Promise<EvidenceStudy[]>;

    /**
     * Retrieves a specific study by ID.
     */
    getStudyById(id: string): Promise<EvidenceStudy | null>;

    /**
     * Persists or updates a study.
     */
    saveStudy(study: EvidenceStudy): Promise<EvidenceStudy>;

    /**
     * Deletes a study (permanent).
     */
    deleteStudy(id: string): Promise<boolean>;
}
