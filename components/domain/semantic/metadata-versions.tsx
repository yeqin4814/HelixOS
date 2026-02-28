"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { History, User, ArrowRight, Plus, PenLine, AlertTriangle, Trash2 } from "lucide-react";

interface MetadataVersion {
    id: string;
    targetId: string;
    targetType: string;
    changeType: string;
    changedBy: string;
    changeSummary: string;
    previousValue?: string;
    newValue?: string;
    timestamp: string;
}

const CHANGE_TYPE_CONFIG: Record<string, { icon: typeof Plus; color: string; bg: string; label: string }> = {
    CREATED: { icon: Plus, color: "text-emerald-500", bg: "bg-emerald-500", label: "Created" },
    UPDATED: { icon: PenLine, color: "text-blue-500", bg: "bg-blue-500", label: "Updated" },
    DEPRECATED: { icon: AlertTriangle, color: "text-amber-500", bg: "bg-amber-500", label: "Deprecated" },
    DELETED: { icon: Trash2, color: "text-red-500", bg: "bg-red-500", label: "Deleted" },
};

interface MetadataVersionsProps {
    targetId: string;
    targetName: string;
    onClose: () => void;
}

export function MetadataVersions({ targetId, targetName, onClose }: MetadataVersionsProps) {
    const [versions, setVersions] = useState<MetadataVersion[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadVersions() {
            try {
                const res = await fetch(`/api/agents/semantic/metadata/versions?targetId=${targetId}`);
                const data = await res.json();
                setVersions(data.versions || []);
            } catch (error) {
                console.error("Failed to load versions:", error);
            } finally {
                setLoading(false);
            }
        }
        loadVersions();
    }, [targetId]);

    return (
        <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 w-[420px] h-full bg-background/95 backdrop-blur-xl border-l border-border/50 shadow-2xl z-50 overflow-hidden"
        >
            {/* Header */}
            <div className="p-6 border-b border-border/50">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <History className="w-5 h-5 text-primary" />
                        <h2 className="text-sm font-bold uppercase tracking-widest">Change History</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                        ×
                    </button>
                </div>
                <p className="text-xs text-muted-foreground">{targetName}</p>
            </div>

            {/* Timeline */}
            <div className="p-6 overflow-y-auto h-[calc(100%-100px)]">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : versions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <History className="w-10 h-10 mb-3 opacity-20" />
                        <p className="text-sm">No change history found.</p>
                    </div>
                ) : (
                    <div className="relative">
                        {/* Timeline Line */}
                        <div className="absolute left-[15px] top-4 bottom-4 w-px bg-border/50"></div>

                        <div className="space-y-6">
                            {versions.map((version, i) => {
                                const config = CHANGE_TYPE_CONFIG[version.changeType] || CHANGE_TYPE_CONFIG.UPDATED;
                                const Icon = config.icon;

                                return (
                                    <motion.div
                                        key={version.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.08 }}
                                        className="flex gap-4 relative"
                                    >
                                        {/* Dot */}
                                        <div className={`w-[31px] h-[31px] rounded-full ${config.bg}/10 border-2 border-background flex items-center justify-center shrink-0 z-10 bg-background`}>
                                            <Icon className={`w-3.5 h-3.5 ${config.color}`} />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 min-w-0 pb-2">
                                            <div className="flex items-center gap-2 mb-1.5">
                                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${config.bg}/10 ${config.color} border ${config.bg}/20`}>
                                                    {config.label}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground">
                                                    {new Date(version.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </span>
                                            </div>

                                            <p className="text-sm text-foreground leading-relaxed mb-2">
                                                {version.changeSummary}
                                            </p>

                                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                <User className="w-3 h-3" />
                                                {version.changedBy}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
