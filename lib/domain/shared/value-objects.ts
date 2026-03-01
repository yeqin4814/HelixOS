/**
 * Domain Value Objects
 * 
 * Following SOLID and DDD patterns: wrap primitives in domain-specific types.
 */

export class AssetId {
    constructor(public readonly value: string) {
        if (!value) throw new Error("AssetId cannot be empty");
    }

    equals(other: AssetId): boolean {
        return this.value === other.value;
    }

    toString(): string {
        return this.value;
    }
}

export class QualityScoreValue {
    constructor(public readonly value: number) {
        if (value < 0 || value > 100) {
            throw new Error("Quality score must be between 0 and 100");
        }
    }

    static from(value: number): QualityScoreValue {
        return new QualityScoreValue(value);
    }

    isCritical(threshold: number = 70): boolean {
        return this.value < threshold;
    }

    valueOf(): number {
        return this.value;
    }

    toString(): string {
        return `${this.value}%`;
    }
}
