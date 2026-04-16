"use client";

import { useState, useCallback } from "react";
import { FHIRMappingEngine, FHIRMappingSuggestion, IFHIRMappingProvider } from "@/lib/omop/fhir-mapping-engine";

export interface FHIRMappingState {
    suggestions: FHIRMappingSuggestion[];
    isAnalyzing: boolean;
    hasResults: boolean;
    bundle: any | null;
    certificate: any | null;
    sourceType: 'upload' | 'warehouse' | null;
    activeAssetId: string | null;
}

export function useFhirConversion(provider: IFHIRMappingProvider = new FHIRMappingEngine()) {
    const [state, setState] = useState<FHIRMappingState>({
        suggestions: [],
        isAnalyzing: false,
        hasResults: false,
        bundle: null,
        certificate: null,
        sourceType: null,
        activeAssetId: null
    });

    const analyzeSource = useCallback(async (files: FileList | null) => {
        if (!files || files.length === 0) return;

        setState(prev => ({ ...prev, isAnalyzing: true, sourceType: 'upload', activeAssetId: null }));

        // Simulate file parsing and schema detection
        setTimeout(() => {
            const mockTables = ['PERSON', 'OBSERVATION'];
            const mockColumns = {
                'PERSON': ['person_id', 'birth_datetime', 'gender_concept_id', 'race_concept_id'],
                'OBSERVATION': ['observation_id', 'person_id', 'observation_concept_id', 'value_as_number']
            };

            const suggestions = provider.suggestMappings(mockTables, mockColumns);
            const bundle = provider.generateBundleTemplate(suggestions);
            const certificate = provider.generateLineageCertificate(suggestions, "Uploaded OMOP Dataset");

            setState({
                suggestions,
                isAnalyzing: false,
                hasResults: true,
                bundle,
                certificate,
                sourceType: 'upload',
                activeAssetId: null
            });
        }, 1500);
    }, []);

    const analyzeWarehouseAsset = useCallback(async (assetId: string) => {
        setState(prev => ({ ...prev, isAnalyzing: true, sourceType: 'warehouse', activeAssetId: assetId }));

        // Simulate fetching schema and data from Golden Warehouse
        setTimeout(() => {
            const mockTables = ['PERSON', 'OBSERVATION', 'MEASUREMENT'];
            const mockColumns = {
                'PERSON': ['person_id', 'birth_datetime', 'gender_concept_id', 'location_id'],
                'OBSERVATION': ['observation_id', 'person_id', 'observation_concept_id', 'value_as_number'],
                'MEASUREMENT': ['measurement_id', 'person_id', 'measurement_concept_id', 'value_as_number', 'unit_concept_id']
            };

            const suggestions = provider.suggestMappings(mockTables, mockColumns);
            const bundle = provider.generateBundleTemplate(suggestions);
            const certificate = provider.generateLineageCertificate(suggestions, `Golden Warehouse: ${assetId}`);

            setState({
                suggestions,
                isAnalyzing: false,
                hasResults: true,
                bundle,
                certificate,
                sourceType: 'warehouse',
                activeAssetId: assetId
            });
        }, 1200);
    }, [provider]);

    const updateMapping = (index: number, updates: Partial<FHIRMappingSuggestion>) => {
        setState(prev => {
            const newSuggestions = [...prev.suggestions];
            newSuggestions[index] = { ...newSuggestions[index], ...updates };
            const newBundle = provider.generateBundleTemplate(newSuggestions);
            const newCert = provider.generateLineageCertificate(newSuggestions, "Refined Dataset");
            return {
                ...prev,
                suggestions: newSuggestions,
                bundle: newBundle,
                certificate: newCert
            };
        });
    };

    const downloadReport = () => {
        if (!state.certificate) return;
        const blob = new Blob([JSON.stringify(state.certificate, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FHIR_Lineage_Certificate_${state.certificate.certificateId}.json`;
        a.click();
    };

    const clearWorkspace = () => {
        setState({
            suggestions: [],
            isAnalyzing: false,
            hasResults: false,
            bundle: null,
            certificate: null,
            sourceType: null,
            activeAssetId: null
        });
    };

    return {
        ...state,
        analyzeSource,
        analyzeWarehouseAsset,
        updateMapping,
        downloadReport,
        clearWorkspace
    };
}
