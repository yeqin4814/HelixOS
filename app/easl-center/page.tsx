"use client";

import { useState } from "react";
import { useFeedback } from "@/lib/hooks/use-feedback";
import { InlineStatus } from "@/components/atomic/inline-status";
import { SemanticGraph } from "@/components/features/agentic-dqm/semantic-graph";
import { MetadataCatalog } from "@/components/features/agentic-dqm/metadata-catalog";
import { BusinessGlossary } from "@/components/features/semantic/business-glossary";
import { DataQualityDashboard } from "@/components/features/semantic/data-quality-dashboard";
import { DiscoveryGapList } from "@/components/features/semantic/discovery-gap-list";
import { StandardsHealthSidebar } from "@/components/features/semantic/standards-health-sidebar";
import { Button } from "@/components/atomic/button";
import { Share2, Layers, Database, BookOpen, ShieldCheck, Search } from "lucide-react";
import { AnimatedSection } from "@/components/atomic/animated-section";

type ViewMode = 'GRAPH' | 'METADATA' | 'GLOSSARY' | 'QUALITY' | 'DISCOVERY';

const TABS: { id: ViewMode; label: string; icon: any }[] = [
    { id: 'GRAPH', label: 'Knowledge Graph', icon: Layers },
    { id: 'METADATA', label: 'Metadata Blueprint', icon: Database },
    { id: 'GLOSSARY', label: 'Business Glossary', icon: BookOpen },
    { id: 'QUALITY', label: 'Data Quality', icon: ShieldCheck },
    { id: 'DISCOVERY', label: 'Discovery Gap', icon: Search },
];

export default function EASLCenterPage() {
    const [view, setView] = useState<ViewMode>('GRAPH');
    const feedback = useFeedback();

    return (
        <div className="flex gap-8 h-[calc(100vh-180px)] w-full overflow-hidden">
            {/* Main Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Control Bar */}
                <div className="flex flex-wrap gap-4 justify-between items-center mb-6 px-1">
                    <div className="flex bg-muted/50 p-1 rounded-xl border border-border/50 shadow-sm backdrop-blur-md overflow-x-auto no-scrollbar max-w-full">
                        {TABS.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setView(tab.id)}
                                    className={`flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-tight rounded-lg transition-all flex-shrink-0 ${view === tab.id
                                        ? "bg-background text-primary shadow-md scale-105 border border-border"
                                        : "text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex gap-2 ml-4">
                        <Button variant="outline" size="sm" className="hidden md:flex gap-2 text-[10px] font-bold uppercase tracking-widest h-9 px-4 rounded-xl border-border/50 glass hover:bg-muted/30" onClick={() => feedback.setSuccess("Blueprint Exported: Downloading standard CDISC transformation map…")}>
                            <Share2 className="h-3.5 w-3.5" />
                            Export Blueprint
                        </Button>
                        <InlineStatus feedback={feedback.feedback} />
                    </div>
                </div>

                {/* Content Container */}
                <AnimatedSection
                    delay={0.2}
                    animation="fade-up"
                    className="flex-1 min-h-0 bg-background/50 backdrop-blur-md rounded-2xl border border-border/50 shadow-xl overflow-hidden relative"
                >
                    {view === 'GRAPH' && (
                        <div className="h-full relative">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(var(--primary-rgb),0.03),transparent)] pointer-events-none"></div>
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>
                            <SemanticGraph />
                        </div>
                    )}
                    {view === 'METADATA' && <MetadataCatalog />}
                    {view === 'GLOSSARY' && <BusinessGlossary />}
                    {view === 'QUALITY' && <DataQualityDashboard />}
                    {view === 'DISCOVERY' && <DiscoveryGapList />}
                </AnimatedSection>
            </div>

            {/* Standards Side Panel */}
            <StandardsHealthSidebar />
        </div>
    );
}
