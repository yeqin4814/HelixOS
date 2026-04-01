/**
 * Pre-flight Schema Validation Utility for OMOP Conversion
 * Validates source column patterns and data types before mapping.
 */

export interface SchemaValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    details: {
        column: string;
        type: string;
        quality: 'High' | 'Medium' | 'Low';
        issue?: string;
    }[];
}

export const validateSourceSchema = (columns: string[], sampleData: any[]): SchemaValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const details: SchemaValidationResult['details'] = [];

    // Required columns for a typical EHR/OMOP source
    const recommendedColumns = [
        'patient_id', 'person_id', 
        'date', 'start_date', 
        'concept_code', 'code',
        'value', 'result'
    ];

    const hasId = columns.some(c => c.toLowerCase().includes('id'));
    const hasDate = columns.some(c => c.toLowerCase().includes('date') || c.toLowerCase().includes('timestamp'));
    const hasCode = columns.some(c => c.toLowerCase().includes('code') || c.toLowerCase().includes('standard'));

    if (!hasId) errors.push("Missing unique identifier cross-link (ID column).");
    if (!hasDate) warnings.push("No temporal sequence detected (Date column missing).");
    if (!hasCode) warnings.push("Semantic coding density is low (No 'code' column detected).");

    columns.forEach(col => {
        const sampleValues = sampleData.map(d => d[col]).filter(v => v !== null && v !== undefined);
        const type = typeof sampleValues[0] || 'unknown';
        const nullRate = 1 - (sampleValues.length / sampleData.length);
        
        let quality: 'High' | 'Medium' | 'Low' = 'High';
        let issue = undefined;

        if (nullRate > 0.5) {
            quality = 'Low';
            issue = `High sparsity detected (${(nullRate * 100).toFixed(0)}% nulls).`;
        } else if (nullRate > 0.2) {
            quality = 'Medium';
            issue = `Moderate sparsity detected.`;
        }

        details.push({
            column: col,
            type: Array.isArray(sampleValues[0]) ? 'array' : type,
            quality,
            issue
        });
    });

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
        details
    };
};
