"use client";

import { useState, useEffect } from "react";
import { Table, Database, Tag, Shield, Info, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/atomic/button";

interface Entity {
    id: string;
    name: string;
    apiName: string;
    description: string;
    sourceTable: string;
    status: string;
}

interface Field {
    id: string;
    name: string;
    apiName: string;
    dataType: string;
    isPii: boolean;
    description: string;
    semanticTag?: string;
}

export function MetadataCatalog() {
    const [entities, setEntities] = useState<Entity[]>([]);
    const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
    const [fields, setFields] = useState<Field[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [lastSync, setLastSync] = useState<string | null>(null);

    const filteredEntities = entities.filter(e => 
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        e.apiName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        async function loadEntities() {
            setLoading(true);
            setError(null);
            try {
                // Fetch latest version info
                fetch('/api/agents/semantic/metadata/versions?latest=true')
                    .then(res => res.json())
                    .then(data => {
                        if (data.version && data.version.timestamp) {
                            setLastSync(new Date(data.version.timestamp).toLocaleString());
                        }
                    })
                    .catch(e => console.warn("Failed to fetch sync status", e));

                const res = await fetch('/api/agents/semantic/metadata/entities');
                console.log("[MetadataCatalog] Response status:", res.status);
                if (!res.ok) throw new Error("Failed to fetch entities");
                const data = await res.json();
                console.log("[MetadataCatalog] Received data:", data);
                const fetchedEntities = data.entities || [];
                setEntities(fetchedEntities);
                
                // Automatically select first entity if none selected
                if (fetchedEntities.length > 0 && !selectedEntity) {
                    setSelectedEntity(fetchedEntities[0]);
                }
            } catch (error) {
                console.error("[MetadataCatalog] Failed to load entities:", error);
                setError("Unable to connect to the EASL Metadata layer. Please verify Turso connectivity.");
            } finally {
                setLoading(false);
            }
        }
        loadEntities();
    }, []);

    useEffect(() => {
        let isMounted = true;
        
        async function loadFields() {
            if (!selectedEntity) return;
            
            // Clear fields immediately to avoid showing stale data from previous entity
            setFields([]);
            setLoading(true);
            
            try {
                const res = await fetch(`/api/agents/semantic/metadata/fields?entityId=${selectedEntity.id}`);
                if (!res.ok) throw new Error("Failed to fetch fields");
                const data = await res.json();
                
                if (isMounted) {
                    setFields(data.fields || []);
                }
            } catch (error) {
                console.error("Failed to load fields:", error);
                if (isMounted) {
                    setFields([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }
        
        loadFields();
        
        return () => {
            isMounted = false;
        };
    }, [selectedEntity]);

    if (loading && entities.length === 0) {
        return (
            <div className="flex-1 h-full flex flex-col items-center justify-center space-y-4">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div className="text-muted-foreground animate-pulse font-medium">Synchronizing EASL Metadata Layer...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-1 h-full flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center text-red-600">
                    <Info className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Infrastructure Connectivity Error</h3>
                <p className="text-muted-foreground text-sm max-w-sm">{error}</p>
                <Button onClick={() => window.location.reload()} variant="outline">Retry Connection</Button>
            </div>
        );
    }

    return (
        <div className="flex h-full border-t border-border">
            {/* Entity Sidebar */}
            <div className="w-72 border-r border-border bg-card p-4 flex flex-col overflow-hidden">
                <h3 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest mb-4 px-1">Semantic Entities</h3>
                
                <div className="mb-4">
                    <input 
                        type="text" 
                        placeholder="Filter entities..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-muted/30 border border-border rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary/30"
                    />
                </div>

                <div className="flex-1 space-y-1 overflow-y-auto pr-1 scrollbar-thin">
                    {filteredEntities.map(entity => (
                        <button
                            key={entity.id}
                            onClick={() => setSelectedEntity(entity)}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center gap-3 ${selectedEntity?.id === entity.id
                                ? "bg-primary/10 text-primary border border-primary/20"
                                : "text-muted-foreground hover:bg-muted/50"
                                }`}
                        >
                            <Database className="w-4 h-4" />
                            <span className="truncate">{entity.name}</span>
                        </button>
                    ))}
                </div>

                {lastSync && (
                    <div className="mt-4 pt-4 border-t border-border/50">
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                            <ShieldCheck className="w-3 h-3 text-emerald-500" /> Data Freshness
                        </div>
                        <div className="text-[10px] text-muted-foreground/60 mt-1 pl-5">
                            Last Seeded: {lastSync}
                        </div>
                    </div>
                )}
            </div>

            {/* Field Details */}
            <div className="flex-1 bg-muted/20 p-6 overflow-y-auto">
                {selectedEntity ? (
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-8">
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-2xl font-bold text-foreground">{selectedEntity.name}</h2>
                                <span className="text-xs bg-muted px-2 py-0.5 rounded font-mono text-muted-foreground">
                                    {selectedEntity.apiName}
                                </span>
                                <span className="text-[10px] bg-success/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded border border-success/20 font-black uppercase tracking-widest">
                                    {selectedEntity.status}
                                </span>
                                <div className="flex items-center gap-1 bg-blue-600 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest shadow-sm">
                                    <Sparkles className="w-2 h-2" /> CDISC Standardized
                                </div>
                            </div>
                            <p className="text-muted-foreground text-sm mb-4">{selectedEntity.description}</p>
                            <div className="flex items-center gap-6 py-3 border-y border-border">
                                <div className="text-xs text-muted-foreground">
                                    Source Table: <span className="font-mono text-foreground bg-muted px-1 rounded">{selectedEntity.sourceTable}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50 border-b border-border">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold text-foreground">Field Label</th>
                                        <th className="px-4 py-3 font-semibold text-foreground">API Name</th>
                                        <th className="px-4 py-3 font-semibold text-foreground">Data Type</th>
                                        <th className="px-4 py-3 font-semibold text-foreground">Governance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {fields.map(field => (
                                        <tr key={field.id} className="hover:bg-muted/30 transition-colors group">
                                            <td className="px-4 py-4">
                                                <div className="font-medium text-foreground">{field.name}</div>
                                                <div className="text-[11px] text-muted-foreground/70 group-hover:text-muted-foreground transition-colors">{field.description}</div>
                                            </td>
                                            <td className="px-4 py-4 font-mono text-[12px] text-muted-foreground/80">{field.apiName}</td>
                                            <td className="px-4 py-4">
                                                <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{field.dataType}</span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    {field.isPii && (
                                                        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                                                            <Shield className="w-2 h-2" /> PII
                                                        </div>
                                                    )}
                                                    {field.semanticTag && (
                                                        <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 shadow-sm">
                                                            <Tag className="w-2 h-2" /> {field.semanticTag}
                                                        </div>
                                                    )}
                                                    {field.semanticTag?.includes('CDISC') && (
                                                        <div className="bg-slate-900 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter shadow-sm flex items-center gap-1">
                                                            <ShieldCheck className="w-2 h-2 text-blue-400" /> Standardized
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground/40 p-8 text-center">
                        <Database className="w-12 h-12 mb-4 opacity-20" />
                        <h3 className="font-medium mb-1">No Entity Selected</h3>
                        <p className="text-sm max-w-xs">Select a semantic entity from the sidebar to view its field-level metadata and governance rules.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
