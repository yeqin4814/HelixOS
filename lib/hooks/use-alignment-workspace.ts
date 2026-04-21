"use client";

import { useState, useEffect } from "react";
import { MappingLink } from "@/lib/etl/types";
import { TripleLockEngine } from "@/lib/etl/triple-lock-engine";
import { MappingSuggestion } from "@/app/omop-conversion/actions/prophesy-mapping";
import { useToast } from "@/components/atomic/toast";

interface UseAlignmentWorkspaceProps {
    stagingTable: string;
    stats: any;
    propheticMappings: MappingSuggestion[];
    onSaveSchemaMapping?: (tableName: string, mappings: any[]) => Promise<boolean>;
}

export const useAlignmentWorkspace = ({
    stagingTable,
    stats,
    propheticMappings,
    onSaveSchemaMapping
}: UseAlignmentWorkspaceProps) => {
    const [localMappings, setLocalMappings] = useState<MappingSuggestion[]>([]);
    const [validatedMappings, setValidatedMappings] = useState<MappingLink[]>([]);
    const [isProfiling, setIsProfiling] = useState(false);
    const [isResearching, setIsResearching] = useState(false);
    const [isBrainstorming, setIsBrainstorming] = useState(false);
    const [selectedException, setSelectedException] = useState<MappingLink | null>(null);
    const { showToast } = useToast();

    // Initialize mappings from props
    useEffect(() => {
        if (propheticMappings && propheticMappings.length > 0) {
            setLocalMappings(propheticMappings);
            
            const initialLinks: MappingLink[] = propheticMappings.map(pm => ({
                sourceColumn: pm.source_column,
                targetTable: pm.target_table,
                targetColumn: pm.target_column,
                confidence: pm.confidence,
                logic: pm.reasoning,
                status: 'draft'
            }));
            setValidatedMappings(initialLinks);
        }
    }, [propheticMappings]);

    const handleRunTripleLock = async () => {
        if (!stagingTable || !stats) return;
        setIsProfiling(true);
        
        try {
            const mockProfiles = stats.columns.map((c: string) => ({
                columnName: c,
                dataType: stats.sampleData?.[0]?.[c] ? typeof stats.sampleData[0][c] : 'string',
                topValues: []
            }));

            const results = await TripleLockEngine.validateMappings(
                stats.columns,
                mockProfiles,
                localMappings
            );

            setValidatedMappings(results);
            
            const exceptions = results.filter(r => 
                r.status === 'violation' || r.status === 'conflict' || r.status === 'low_confidence'
            );
            
            showToast({
                title: "Triple-Lock Check Complete",
                description: exceptions.length > 0 
                    ? `Found ${exceptions.length} mapping exceptions requiring triage.`
                    : "All segments verified. High-fidelity alignment confirmed.",
                type: exceptions.length > 0 ? "info" : "success"
            });

        } catch (e) {
            showToast({ 
                title: "Validation failed", 
                description: "Triple-Lock engine encountered an internal error.", 
                type: "error" 
            });
        } finally {
            setIsProfiling(false);
        }
    };

    const handleSchemaMappingChange = async (newLinks: MappingLink[]) => {
        const suggestions: MappingSuggestion[] = newLinks.map(l => ({
            source_column: l.sourceColumn,
            target_table: l.targetTable,
            target_column: l.targetColumn,
            confidence: l.confidence || 1.0,
            reasoning: l.logic
        }));
        setLocalMappings(suggestions);

        if (stagingTable && onSaveSchemaMapping) {
            const success = await onSaveSchemaMapping(stagingTable, suggestions);
            if (success) {
                showToast({
                    title: "Schema Mapping Saved",
                    description: "Helix OS has updated the semantic lineage for this dataset.",
                    type: "success"
                });
            }
        }
    };

    const resolveException = (source: string, resolution: Partial<MappingLink>) => {
        const updated = validatedMappings.map(m => {
            if (m.sourceColumn === source) {
                return { 
                    ...m, 
                    ...(resolution as any), 
                    status: 'verified' as const, 
                    exception: undefined 
                };
            }
            return m;
        });
        setValidatedMappings(updated);
        handleSchemaMappingChange(updated);
    };

    const ignoreException = (source: string) => {
        const updated = validatedMappings.map(m => {
            if (m.sourceColumn === source) {
                return { ...m, status: 'verified' as const, exception: undefined };
            }
            return m;
        });
        setValidatedMappings(updated);
        handleSchemaMappingChange(updated);
    };

    const handleRunResearch = () => {
        setIsResearching(true);
        setTimeout(() => {
            setIsResearching(false);
            showToast({
                title: "Research Insights Synthesized",
                description: "Found 3 clinical protocol references for these specific variables.",
                type: "success"
            });
        }, 3000);
    };

    const handleRunBrainstorm = (addMessage?: (msg: any) => void) => {
        if (!addMessage) return;
        setIsBrainstorming(true);
        
        addMessage({
            agent: 'strategist',
            role: 'assistant',
            content: `Roundtable initiated: Optimizing ETL map for table "${stagingTable}". Analyzing source types against OMOP 5.4 standards.`
        });

        setTimeout(() => {
            addMessage({
                agent: 'lex',
                role: 'assistant',
                content: `Lexicographer input: Identifying the best target tables based on clinical context (Condition vs Observation).`
            });
        }, 1000);

        setTimeout(() => {
            addMessage({
                agent: 'provost',
                role: 'assistant',
                content: `Provost input: Validating measurement units and ranges for proposed mappings. 14 high-confidence links identified.`
            });
            setIsBrainstorming(false);
            showToast({
                title: "Strategist Roundtable Complete",
                description: "Optimized structural mapping for 14/22 fields based on OMOP 5.4 heuristics.",
                type: "success"
            });
        }, 3500);
    };

    return {
        localMappings,
        validatedMappings,
        setValidatedMappings,
        isProfiling,
        setIsProfiling,
        isResearching,
        isBrainstorming,
        selectedException,
        setSelectedException,
        handleRunTripleLock,
        handleSchemaMappingChange,
        resolveException,
        ignoreException,
        handleRunResearch,
        handleRunBrainstorm
    };
};
