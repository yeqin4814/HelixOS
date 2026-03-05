"use client";

import { useState, useEffect } from "react";
import { Table, Database, Tag, Shield, Info, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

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

    useEffect(() => {
        async function loadEntities() {
            try {
                const res = await fetch('/api/agents/semantic/metadata/entities');
                const data = await res.json();
                setEntities(data.entities || []);
            } catch (error) {
                console.error("Failed to load entities:", error);
            } finally {
                setLoading(false);
            }
        }
        loadEntities();
    }, []);

    useEffect(() => {
        async function loadFields() {
            if (!selectedEntity) return;
            setLoading(true);
            try {
                const res = await fetch(`/api/agents/semantic/metadata/fields?entityId=${selectedEntity.id}`);
                const data = await res.json();
                setFields(data.fields || []);
            } catch (error) {
                console.error("Failed to load fields:", error);
            } finally {
                setLoading(false);
            }
        }
        loadFields();
    }, [selectedEntity]);

    if (loading && entities.length === 0) {
        return <div className="p-8 text-center text-muted-foreground">Loading Metadata Blueprint...</div>;
    }

    return (
        <div className="flex h-full border-t border-border">
            {/* Entity Sidebar */}
            <div className="w-64 border-r border-border bg-card p-4 overflow-y-auto">
                <h3 className="text-xs font-bold text-muted-foreground/60 uppercase tracking-widest mb-4">Semantic Entities</h3>
                <div className="space-y-1">
                    {entities.map(entity => (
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
                                <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-black uppercase tracking-widest">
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
