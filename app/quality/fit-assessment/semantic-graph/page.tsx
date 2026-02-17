"use client";

import { SemanticGraph } from "@/components/domain/agentic-dqm/semantic-graph";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Share2, Filter } from "lucide-react";
import Link from "next/link";

export default function SemanticGraphPage() {
    return (
        <div className="h-full w-full bg-slate-50 dark:bg-slate-950 overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center shadow-sm z-10">
                <div className="flex items-center gap-4">
                    <Link href="/quality/fit-assessment">
                        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-800 dark:hover:text-white">
                            <ChevronLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800 dark:text-white">Semantic Knowledge Graph</h1>
                        <p className="text-sm text-slate-500">Churn Analysis Context</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="hidden md:flex gap-2 text-slate-600">
                        <Filter className="h-4 w-4" />
                        Filter
                    </Button>
                    <Button variant="outline" size="sm" className="hidden md:flex gap-2 text-slate-600">
                        <Share2 className="h-4 w-4" />
                        Export
                    </Button>
                </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 p-6 overflow-hidden relative">
                <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-100/50 via-slate-50 to-slate-50 dark:from-slate-900/50 dark:via-slate-950 dark:to-slate-950"></div>
                <div className="relative h-full border border-slate-200 dark:border-slate-800 rounded-xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm shadow-sm">
                    <SemanticGraph />
                </div>
            </div>
        </div>
    );
}
