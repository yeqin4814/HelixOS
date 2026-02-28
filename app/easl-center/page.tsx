"use client";

import { useState } from "react";
import { SemanticGraph } from "@/components/domain/agentic-dqm/semantic-graph";
import { MetadataCatalog } from "@/components/domain/agentic-dqm/metadata-catalog";
import { Button } from "@/components/ui/button";
import { Share2, Layers, Database } from "lucide-react";
import { AnimatedSection } from "@/components/ui/animated-section";

export default function EASLCenterPage() {
    const [view, setView] = useState<'GRAPH' | 'METADATA'>('GRAPH');

    return (
        <div className="flex flex-col h-[calc(100vh-180px)] w-full">
            {/* Control Bar */}
            <div className="flex justify-between items-center mb-6">
                <div className="flex bg-muted/50 p-1 rounded-xl border border-border/50 shadow-sm backdrop-blur-md">
                    <button
                        onClick={() => setView('GRAPH')}
                        className={`flex items-center gap-2 px-6 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all ${view === 'GRAPH'
                            ? "bg-background text-primary shadow-md scale-105 border border-border"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        <Layers className="h-4 w-4" />
                        Knowledge Graph
                    </button>
                    <button
                        onClick={() => setView('METADATA')}
                        className={`flex items-center gap-2 px-6 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all ${view === 'METADATA'
                            ? "bg-background text-primary shadow-md scale-105 border border-border"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        <Database className="h-4 w-4" />
                        Metadata Blueprint
                    </button>
                </div>

                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="hidden md:flex gap-2 text-[10px] font-bold uppercase tracking-widest h-9 px-4 rounded-xl border-border/50 glass hover:bg-muted/30">
                        <Share2 className="h-3.5 w-3.5" />
                        Export Blueprint
                    </Button>
                </div>
            </div>

            {/* Main Content Area */}
            <AnimatedSection
                delay={0.2}
                animation="fade-up"
                className="flex-1 min-h-0 bg-background/50 backdrop-blur-md rounded-2xl border border-border/50 shadow-xl overflow-hidden relative"
            >
                {view === 'GRAPH' ? (
                    <div className="h-full relative">
                        {/* High-end background depth */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(var(--primary-rgb),0.03),transparent)] pointer-events-none"></div>
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

                        <SemanticGraph />
                    </div>
                ) : (
                    <MetadataCatalog />
                )}
            </AnimatedSection>
        </div>
    );
}
