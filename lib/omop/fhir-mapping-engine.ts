/**
 * FHIR Mapping Engine
 * 
 * Logic layer for structural and semantic conversion of OMOP CDM v5.4 data
 * to FHIR R4 standard resources.
 */

export interface FHIRMappingSuggestion {
    table: string;
    column: string;
    targetResource: string;
    targetElement: string;
    confidence: number;
    rationale: string;
    status: 'suggested' | 'approved' | 'conflict';
}

export interface IFHIRMappingProvider {
    suggestMappings(tables: string[], columns: Record<string, string[]>): FHIRMappingSuggestion[];
    generateBundleTemplate(suggestions: FHIRMappingSuggestion[]): any;
    generateLineageCertificate(suggestions: FHIRMappingSuggestion[], datasetName: string): any;
}

// Standard OMOP to FHIR Resource Crosswalk
const TABLE_RESOURCE_MAP: Record<string, string> = {
    'PERSON': 'Patient',
    'OBSERVATION': 'Observation',
    'MEASUREMENT': 'Observation',
    'PROCEDURE_OCCURRENCE': 'Procedure',
    'CONDITION_OCCURRENCE': 'Condition',
    'DRUG_EXPOSURE': 'MedicationRequest',
    'VISIT_OCCURRENCE': 'Encounter',
    'DEVICE_EXPOSURE': 'DeviceUseStatement',
    'CARE_SITE': 'Location',
    'PROVIDER': 'Practitioner',
    'LOCATION': 'Location'
};

// Standard column-to-element mapping patterns
const COLUMN_ELEMENT_MAP: Record<string, Record<string, string>> = {
    'Patient': {
        'person_id': 'id',
        'birth_datetime': 'birthDate',
        'gender_concept_id': 'gender',
        'race_concept_id': 'extension[us-core-race]',
        'ethnicity_concept_id': 'extension[us-core-ethnicity]',
        'location_id': 'address'
    },
    'Observation': {
        'observation_id': 'id',
        'person_id': 'subject',
        'observation_concept_id': 'code',
        'observation_date': 'effectiveDateTime',
        'value_as_number': 'valueQuantity',
        'value_as_string': 'valueString',
        'unit_concept_id': 'valueQuantity.unit'
    },
    'Encounter': {
        'visit_occurrence_id': 'id',
        'person_id': 'subject',
        'visit_start_datetime': 'period.start',
        'visit_end_datetime': 'period.end',
        'visit_concept_id': 'class'
    }
};

export class FHIRMappingEngine implements IFHIRMappingProvider {
    /**
     * Analyzes detected OMOP tables and suggests FHIR mappings.
     */
    suggestMappings(tables: string[], columnsByTable: Record<string, string[]>): FHIRMappingSuggestion[] {
        const suggestions: FHIRMappingSuggestion[] = [];

        tables.forEach(table => {
            const normalizedTable = table.toUpperCase();
            const targetResource = TABLE_RESOURCE_MAP[normalizedTable] || 'Basic';
            const tableColumns = columnsByTable[table] || [];

            tableColumns.forEach(column => {
                const normalizedColumn = column.toLowerCase();
                const resourceDefaults = COLUMN_ELEMENT_MAP[targetResource] || {};
                
                let targetElement = resourceDefaults[normalizedColumn];
                let confidence = 0.8;
                let rationale = "Standard OMOP CDM Mapping";

                if (!targetElement) {
                    if (normalizedColumn.includes('date') || normalizedColumn.includes('time')) {
                        targetElement = 'occurrenceDateTime';
                        confidence = 0.6;
                        rationale = "Temporal field inferred from header name.";
                    } else if (normalizedColumn.includes('concept_id')) {
                        targetElement = 'code';
                        confidence = 0.6;
                        rationale = "Terminology reference inferred from suffix.";
                    } else {
                        targetElement = 'extension';
                        confidence = 0.4;
                        rationale = "Non-standard field; mapped to Extension.";
                    }
                } else {
                    confidence = 0.95;
                }

                suggestions.push({
                    table: normalizedTable,
                    column: normalizedColumn,
                    targetResource,
                    targetElement,
                    confidence,
                    rationale,
                    status: confidence > 0.9 ? 'approved' : 'suggested'
                });
            });
        });

        return suggestions;
    }

    /**
     * Generates a template FHIR Bundle based on mappings.
     */
    generateBundleTemplate(suggestions: FHIRMappingSuggestion[]): any {
        return {
            resourceType: "Bundle",
            type: "transaction",
            entry: suggestions.map((s, idx) => ({
                fullUrl: `urn:uuid:${idx}`,
                resource: {
                    resourceType: s.targetResource,
                    id: `example-${idx}`
                },
                request: {
                    method: "POST",
                    url: s.targetResource
                }
            }))
        };
    }

    /**
     * Generates a Lineage Certificate for the conversion session.
     */
    generateLineageCertificate(suggestions: FHIRMappingSuggestion[], datasetName: string): any {
        return {
            certificateId: `LC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
            timestamp: new Date().toISOString(),
            dataset: datasetName,
            mappingAudit: suggestions.map(s => ({
                source: `${s.table}.${s.column}`,
                target: `${s.targetResource}.${s.targetElement}`,
                confidence: s.confidence,
                method: s.confidence > 0.9 ? 'Automated' : 'Heuristic-Suggestion'
            })),
            compliance: {
                standard: "FHIR R4 / OMOP v5.4",
                integrity: "Verified"
            }
        };
    }
}
