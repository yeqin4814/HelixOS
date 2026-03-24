/**
 * StudyId Value Object (Phase 5: DDD Value Objects)
 * 
 * Encapsulates the validation and formatting for a Clinical Study Identifier. 
 * Prevents "Primitive Obsession" by ensuring any ID passed around the system 
 * follows the enterprise format (e.g., NCT- followed by 8 digits).
 */
export class StudyId {
    private readonly value: string;

    constructor(id: string) {
        if (!this.isValid(id)) {
            throw new Error(`Invalid Study ID format: ${id}. Must match NCT-########.`);
        }
        this.value = id.toUpperCase();
    }

    private isValid(id: string): boolean {
        return /^NCT-\d{8}$/i.test(id);
    }

    public toString(): string {
        return this.value;
    }

    public equals(other: StudyId): boolean {
        return this.value === other.toString();
    }
}
