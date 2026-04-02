import { useState, useCallback, useEffect } from "react";
import Papa from "papaparse";
import JSZip from "jszip";
import { IngestionClient } from "@/lib/etl/ingestion-client";
import { generatePropheticMapping, MappingSuggestion } from "../actions/prophesy-mapping";

export interface OmopStats {
    rowCount: number;
    columns: string[];
    sampleData: any[];
    tableName: string;
    profiles?: any[]; // WhiteRabbit profiles
}

export const useOmopIngestion = () => {
    const [stagingTable, setStagingTable] = useState('upld_sample_clinical_data');
    const [stats, setStats] = useState<OmopStats | null>(null);
    const [detectedTables, setDetectedTables] = useState<string[]>([]);
    const [isLoadingStats, setIsLoadingStats] = useState(false);
    const [uploadProgress, setUploadProgress] = useState<{ [fileName: string]: number }>({});
    const [isUploading, setIsUploading] = useState(false);
    const [propheticMappings, setPropheticMappings] = useState<MappingSuggestion[]>([]);
    const [isProphesying, setIsProphesying] = useState(false);

    // --- RECOVERY LOGIC: Fetch existing tables on mount ---
    useEffect(() => {
        const discoverTables = async () => {
            try {
                const res = await fetch("/api/omop?action=list");
                if (res.ok) {
                    const tables = await res.json();
                    setDetectedTables(prev => [...new Set([...prev, ...tables])]);
                    
                    // If we have a default/current table but no stats yet, fetch them
                    if (stagingTable && !stats) {
                        fetchStagingForTable(stagingTable);
                    }
                }
            } catch (err) {
                console.error("Discovery failed", err);
            }
        };
        discoverTables();
    }, []);

    const processCsvString = async (csvText: string, fileName: string): Promise<string> => {
        const cleanTableName = IngestionClient.sanitizeTableName(fileName);
        setIsUploading(true);

        try {
            await IngestionClient.processAndUploadCsv(csvText, fileName, {
                tableName: cleanTableName,
                onProgress: (progress: number) => {
                    setUploadProgress(prev => ({ ...prev, [fileName]: Math.min(100, progress) }));
                }
            });

            // Brief stabilization delay for UX, checking if all files in current batch are done
            setTimeout(() => {
                setUploadProgress(prev => {
                    const values = Object.values(prev);
                    if (values.every(v => v >= 100)) setIsUploading(false);
                    return prev;
                });
            }, 1000);

            return cleanTableName;
        } catch (err: any) {
            console.error("Ingestion failed:", err);
            throw err;
        }
    };

    const handleFileUpload = async (files: FileList | null): Promise<string | undefined> => {
        if (!files || files.length === 0) return;

        setUploadProgress({});
        setIsLoadingStats(true);
        const collectedTables: string[] = [];
        let firstTableName = '';

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.name.toLowerCase().endsWith('.zip')) {
                    const zip = new JSZip();
                    await zip.loadAsync(file);
                    for (const [relativePath, zipEntry] of Object.entries(zip.files)) {
                        if (!zipEntry.dir && relativePath.toLowerCase().endsWith('.csv')) {
                            const csvString = await zipEntry.async("string");
                            const tName = await processCsvString(csvString, relativePath.split('/').pop() || "zip_extract");
                            collectedTables.push(tName);
                            if (!firstTableName) firstTableName = tName;
                        }
                    }
                } else if (file.name.toLowerCase().endsWith('.csv')) {
                    const csvString = await file.text();
                    const tName = await processCsvString(csvString, file.name);
                    collectedTables.push(tName);
                    if (!firstTableName) firstTableName = tName;
                }
            }

            setDetectedTables(prev => [...new Set([...prev, ...collectedTables])]);
            if (firstTableName) {
                await fetchStagingForTable(firstTableName);
            }
            return firstTableName;
        } catch (err: any) {
            console.error(err);
        } finally {
            setIsLoadingStats(false);
        }
    };

    const fetchStagingForTable = async (tName: string) => {
        setIsLoadingStats(true);
        setStagingTable(tName);
        try {
            // Fetch basic stats
            const resStats = await fetch(`/api/omop?action=stats&table=${tName}`);
            if (resStats.ok) {
                const statsData = await resStats.json();
                
                // Fetch deep profiles (WhiteRabbit style)
                const resProfile = await fetch(`/api/omop?action=profile&table=${tName}`);
                if (resProfile.ok) {
                    const profileData = await resProfile.json();
                    statsData.profiles = profileData.profiles;
                }

                setStats(statsData);
                // Also ensure it's in detected tables if manually typed
                setDetectedTables(prev => prev.includes(tName) ? prev : [...prev, tName]);
                
                // AUTO-TRIGGER: Prophesy semantic mapping as soon as data is ready
                if (statsData.columns && statsData.columns.length > 0) {
                    handleProphesy(statsData.columns, statsData.sampleData?.[0]);
                }
            }
        } catch (err) {
            console.error("Failed to fetch mock staging", err);
        } finally {
            setIsLoadingStats(false);
        }
    };

    /**
     * Run the OMOP Oracle to prophesy semantic mappings
     */
    const handleProphesy = useCallback(async (columns: string[], sampleData?: any) => {
        setIsProphesying(true);
        try {
            const suggestions = await generatePropheticMapping(columns, JSON.stringify(sampleData));
            setPropheticMappings(suggestions);
        } catch (err) {
            console.error("Oracle Prophesy failed", err);
        } finally {
            setIsProphesying(false);
        }
    }, []);

    return {
        stagingTable,
        setStagingTable,
        detectedTables,
        stats,
        setStats,
        isLoadingStats,
        handleFileUpload,
        fetchStagingForTable,
        uploadProgress,
        isUploading,
        propheticMappings,
        isProphesying,
        handleProphesy
    };
};
