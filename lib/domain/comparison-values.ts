/**
 * Value Objects for Marketplace Comparison Domain
 * Following DDD and SOLID principles (Primitive Obsession)
 */

export class SourceId {
    constructor(private readonly value: string) {
        if (!value) throw new Error("SourceId cannot be empty");
    }
    getValue(): string { return this.value; }
    equals(other: SourceId): boolean { return this.value === other.getValue(); }
}

export class ScoreValue {
    constructor(private readonly value: number) {
        if (value < 0 || value > 100) throw new Error("Score must be between 0 and 100");
    }
    getValue(): number { return this.value; }
    getFormatted(): string { return `${this.value}%`; }
    getRating(): "High" | "Medium" | "Low" {
        if (this.value >= 90) return "High";
        if (this.value >= 70) return "Medium";
        return "Low";
    }
}

export class PatientCount {
    constructor(private readonly value: string) { }
    getValue(): string { return this.value; }
    // Add parsing logic if needed for comparison (e.g., 120M -> 120000000)
}

export class VendorName {
    constructor(private readonly value: string) {
        if (!value) throw new Error("Vendor name cannot be empty");
    }
    getValue(): string { return this.value; }
}
