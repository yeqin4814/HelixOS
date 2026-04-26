"use client";

import { Edit3, ShieldAlert } from "lucide-react";
import { Button } from "@/components/atomic/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/atomic/card";

interface MediatorInterventionModalProps {
    isOpen: boolean;
    onClose: () => void;
    conflictData: any;
}

export function MediatorInterventionModal({
    isOpen,
    onClose,
    conflictData
}: MediatorInterventionModalProps) {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-slate-900/40 backdrop-blur-sm">
            <Card className="max-w-md w-full shadow-2xl border-amber-200 dark:border-amber-900/50 animate-in fade-in zoom-in duration-300">
                <CardHeader className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800/30">
                    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
                        <div className="bg-amber-100 p-1.5 rounded-lg">
                            <Edit3 className="h-4 w-4" />
                        </div>
                        <CardTitle className="text-sm font-bold uppercase tracking-wider">
                            Mediator Priority Intervention
                        </CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-6 text-left">
                    <div className="space-y-4">
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-xl">
                            <div className="flex items-start gap-2">
                                <ShieldAlert className="h-4 w-4 text-red-600 mt-0.5" />
                                <div>
                                    <div className="text-[10px] font-mono font-bold text-red-700 uppercase tracking-widest leading-none">
                                        Ambiguity Cluster Detected
                                    </div>
                                    <p className="text-xs text-red-800 mt-1.5 italic font-medium leading-relaxed">
                                        "Source value '{conflictData?.DIAGNOSIS_DESCRIPTION || conflictData?.diagnosis}' matches two highly valid SNOMED concepts (Active vs History)."
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider px-1">
                                Select Clinical Context:
                            </div>
                            <Button
                                variant="outline"
                                className="justify-start text-xs h-auto py-3 text-left border-indigo-100 hover:bg-slate-50 hover:border-indigo-300 transition-all rounded-xl"
                                onClick={onClose}
                            >
                                <div>
                                    <div className="font-bold flex items-center gap-2 text-indigo-900">
                                        <div className="h-2 w-2 rounded-full bg-indigo-500" />
                                        Active Condition (Standard)
                                    </div>
                                    <div className="text-xs text-slate-500 ml-4 font-mono font-bold mt-0.5">
                                        Concept ID: 44054003
                                    </div>
                                </div>
                            </Button>
                            <Button
                                variant="outline"
                                className="justify-start text-xs h-auto py-3 text-left border-slate-200 hover:bg-slate-50 hover:border-slate-400 transition-all rounded-xl"
                                onClick={onClose}
                            >
                                <div>
                                    <div className="font-bold flex items-center gap-2 text-slate-700">
                                        <div className="h-2 w-2 rounded-full bg-slate-300" />
                                        Personal History (Reported)
                                    </div>
                                    <div className="text-xs text-slate-500 ml-4 font-mono font-bold mt-0.5">
                                        Concept ID: 199042004
                                    </div>
                                </div>
                            </Button>
                        </div>

                        <div className="pt-2">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="w-full text-xs font-bold uppercase text-slate-400 tracking-wider hover:text-indigo-600"
                                onClick={onClose}
                            >
                                Defer to Manual Curation
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
