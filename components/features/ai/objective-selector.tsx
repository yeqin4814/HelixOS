"use client"

import { Target } from 'lucide-react';

interface ObjectiveSelectorProps {
    selectedObjective: string | null;
    onObjectiveChange: (obj: string | null) => void;
}

export function ObjectiveSelector({ selectedObjective, onObjectiveChange }: ObjectiveSelectorProps) {
    const objectives = ['SCIENTIFIC', 'CLINICAL', 'REGULATORY', 'PRIVACY', 'ECONOMY'];

    return (
        <div className="p-6 rounded-[2rem] border border-primary/20 bg-primary/5 shadow-inner mb-8">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    <h3 className="text-[10px] font-bold uppercase tracking-widest text-primary">Agentic Objective Selector</h3>
                </div>
                <span className="text-[10px] text-primary/60 font-medium italic">Prioritize models based on strategic RWD intent</span>
            </div>
            <div className="flex flex-wrap gap-2">
                {objectives.map((obj) => (
                    <button
                        key={obj}
                        onClick={() => onObjectiveChange(selectedObjective === obj ? null : obj)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-bold tracking-widest transition-all border ${selectedObjective === obj
                            ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                            : 'bg-background border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
                            }`}
                    >
                        {obj}
                    </button>
                ))}
            </div>
        </div>
    );
}
