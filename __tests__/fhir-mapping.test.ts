import { describe, it, expect } from 'vitest';
import { FHIRMappingEngine } from '../lib/omop/fhir-mapping-engine';

describe('FHIRMappingEngine', () => {
    const engine = new FHIRMappingEngine();

    it('should suggest correct mappings for core PERSON columns', () => {
        const tables = ['PERSON'];
        const columns = { 'PERSON': ['person_id', 'birth_datetime', 'gender_concept_id'] };
        
        const suggestions = engine.suggestMappings(tables, columns);
        
        const birthDateMapping = suggestions.find(s => s.column === 'birth_datetime');
        expect(birthDateMapping).toBeDefined();
        expect(birthDateMapping?.targetResource).toBe('Patient');
        expect(birthDateMapping?.targetElement).toBe('birthDate');
    });

    it('should suggest mappings for OBSERVATION columns', () => {
        const tables = ['OBSERVATION'];
        const columns = { 'OBSERVATION': ['observation_id', 'observation_concept_id', 'value_as_number'] };
        
        const suggestions = engine.suggestMappings(tables, columns);
        
        const conceptMapping = suggestions.find(s => s.column === 'observation_concept_id');
        expect(conceptMapping).toBeDefined();
        expect(conceptMapping?.targetResource).toBe('Observation');
        expect(conceptMapping?.targetElement).toBe('code');
    });

    it('should generate a valid Lineage Certificate', () => {
        const suggestions = [
            { table: 'PERSON', column: 'person_id', targetResource: 'Patient', targetElement: 'id', confidence: 1, status: 'approved' as const, rationale: 'Standard' }
        ];
        
        const certificate = engine.generateLineageCertificate(suggestions, "Test Dataset");
        
        expect(certificate.certificateId).toMatch(/^LC-[A-Z0-9]+$/);
        expect(certificate.dataset).toBe("Test Dataset");
        expect(certificate.mappingAudit).toHaveLength(1);
        expect(certificate.compliance.standard).toBe("FHIR R4 / OMOP v5.4");
    });
});
