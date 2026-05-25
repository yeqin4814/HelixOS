"use client"

import React, { useState } from 'react';
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogHeader, 
    DialogTitle 
} from "@/components/atomic/dialog";
import { Button } from "@/components/atomic/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/atomic/popover";
import { useIEPIntegration, IntegratedEvidencePlan } from "@helix/evidence-center";
import { 
    CloudDownload, 
    Loader2, 
    ShieldCheck, 
    ChevronRight,
    Users,
    Stethoscope,
    Scale,
    FileText,
    Check,
    ChevronsUpDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface IEPImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (iep: IntegratedEvidencePlan) => void;
}

export function IEPImportModal({ isOpen, onClose, onImport }: IEPImportModalProps) {
    const { pullIEP, availableTAs, availableProducts } = useIEPIntegration();
    const [selectedTA, setSelectedTA] = useState<string>("");
    const [selectedProduct, setSelectedProduct] = useState<string>("");
    const [isSyncing, setIsSyncing] = useState(false);
    const [previewIEP, setPreviewIEP] = useState<IntegratedEvidencePlan | null>(null);
    
    const [taOpen, setTaOpen] = useState(false);
    const [productOpen, setProductOpen] = useState(false);

    const handleFetchPreview = async () => {
        if (!selectedTA || !selectedProduct) return;
        setIsSyncing(true);
        const iep = await pullIEP(selectedTA, selectedProduct);
        setPreviewIEP(iep);
        setIsSyncing(false);
    };

    const handleImport = () => {
        if (previewIEP) {
            onImport(previewIEP);
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[800px] bg-white dark:bg-[#0A0B10]/95 backdrop-blur-3xl border-border dark:border-primary/20 text-slate-900 dark:text-slate-100 shadow-2xl p-0 overflow-hidden">
                <div className="flex h-[600px]">
                    {/* Left Panel: Configuration */}
                    <div className="w-[300px] border-r border-border dark:border-border/20 bg-slate-50 dark:bg-slate-900/50 p-8 space-y-8">
                        <div className="space-y-2">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20 mb-4">
                                <CloudDownload className="w-5 h-5 text-primary" />
                            </div>
                            <DialogTitle className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white leading-none">
                                Sync IEP
                            </DialogTitle>
                            <DialogDescription className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                                Integrated Evidence Plan
                            </DialogDescription>
                        </div>

                        <div className="space-y-6">
                            {/* Therapeutic Area Selector */}
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 ml-1">Therapeutic Area</label>
                                <Popover open={taOpen} onOpenChange={setTaOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-label="Select therapeutic area"
                                            aria-expanded={taOpen}
                                            className="w-full justify-between bg-white dark:bg-slate-950 border-border dark:border-border/40 text-[11px] font-bold uppercase tracking-wider h-11 rounded-lg shadow-sm px-4"
                                        >
                                            <span className="truncate">
                                                {selectedTA || "SELECT TA"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[260px] p-2 bg-white dark:bg-[#0A0B10] border-border dark:border-primary/20 shadow-2xl rounded-lg z-[10001] pointer-events-auto" align="start">
                                        <div className="space-y-1 max-h-[280px] overflow-y-auto no-scrollbar">
                                            {availableTAs.map((ta) => (
                                                <button
                                                    key={ta}
                                                    onClick={() => {
                                                        setSelectedTA(ta);
                                                        setTaOpen(false);
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-center justify-between p-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all text-left",
                                                        selectedTA === ta 
                                                            ? "bg-primary text-white shadow-lg shadow-primary/20" 
                                                            : "text-slate-600 dark:text-slate-400 hover:bg-primary/10 hover:text-primary"
                                                    )}
                                                >
                                                    {ta}
                                                    {selectedTA === ta && <Check className="h-3.5 w-3.5" />}
                                                </button>
                                            ))}
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            {/* Product Selector */}
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 ml-1">Product Asset</label>
                                <Popover open={productOpen} onOpenChange={setProductOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            aria-label="Select product asset"
                                            aria-expanded={productOpen}
                                            className="w-full justify-between bg-white dark:bg-slate-950 border-border dark:border-border/40 text-[11px] font-bold uppercase tracking-wider h-11 rounded-lg shadow-sm px-4"
                                        >
                                            <span className="truncate">
                                                {selectedProduct || "SELECT PRODUCT"}
                                            </span>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[260px] p-2 bg-white dark:bg-[#0A0B10] border-border dark:border-primary/20 shadow-2xl rounded-lg z-[10001] pointer-events-auto" align="start">
                                        <div className="space-y-1 max-h-[280px] overflow-y-auto no-scrollbar">
                                            {availableProducts.map((p) => (
                                                <button
                                                    key={p}
                                                    onClick={() => {
                                                        setSelectedProduct(p);
                                                        setProductOpen(false);
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-center justify-between p-3 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all text-left",
                                                        selectedProduct === p 
                                                            ? "bg-primary text-white shadow-lg shadow-primary/20" 
                                                            : "text-slate-600 dark:text-slate-400 hover:bg-primary/10 hover:text-primary"
                                                    )}
                                                >
                                                    {p}
                                                    {selectedProduct === p && <Check className="h-3.5 w-3.5" />}
                                                </button>
                                            ))}
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </div>

                            <Button 
                                onClick={handleFetchPreview}
                                disabled={!selectedTA || !selectedProduct || isSyncing}
                                className="w-full h-11 rounded-lg bg-primary text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20"
                            >
                                {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : "Fetch Latest IEP"}
                            </Button>
                        </div>
                    </div>

                    {/* Right Panel: Preview Content */}
                    <div className="flex-1 flex flex-col bg-white dark:bg-slate-950">
                        <div className="flex-1 overflow-y-auto p-8">
                            <AnimatePresence mode="wait">
                                {isSyncing ? (
                                    <motion.div 
                                        key="loading"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="h-full flex flex-col items-center justify-center text-center space-y-4"
                                    >
                                        <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Synchronizing with Evidence Pro...</p>
                                    </motion.div>
                                ) : previewIEP ? (
                                    <motion.div 
                                        key="content"
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-8"
                                    >
                                        <div className="flex items-center justify-between border-b border-border dark:border-white/5 pb-4">
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900 dark:text-white">{previewIEP.product} IEP</h3>
                                                <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{previewIEP.therapeuticArea} Division</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-widest">{previewIEP.version}</p>
                                                <p className="text-[8px] font-bold text-muted-foreground uppercase">Approved {previewIEP.approvedAt}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">IEP Structure Preview</h4>
                                            {previewIEP.pillars.map(pillar => (
                                                <div key={pillar.id} className="space-y-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                        <span className="text-[11px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-200">{pillar.name}</span>
                                                    </div>
                                                    <div className="pl-4 space-y-2 border-l border-border dark:border-white/5">
                                                        {pillar.gaps.map(gap => (
                                                            <div key={gap.id} className="p-3 bg-slate-50 dark:bg-white/5 rounded-lg border border-border dark:border-white/5">
                                                                <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-1">{gap.title}</p>
                                                                <div className="flex gap-2">
                                                                    <span className="text-[8px] font-bold text-muted-foreground/60 uppercase">{gap.questions.length} Questions</span>
                                                                    <div className="flex gap-1">
                                                                        <Users className="w-2.5 h-2.5 text-blue-400" />
                                                                        <Stethoscope className="w-2.5 h-2.5 text-emerald-400" />
                                                                        <Scale className="w-2.5 h-2.5 text-indigo-400" />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                                        <FileText className="w-12 h-12 mb-4" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em]">Select TA and Product to preview strategy</p>
                                    </div>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="p-6 border-t border-border dark:border-white/5 bg-slate-50 dark:bg-slate-900/30 flex justify-end gap-3">
                            <Button variant="ghost" onClick={onClose} className="rounded-lg px-6 h-10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">Cancel</Button>
                            <Button 
                                onClick={handleImport}
                                disabled={!previewIEP}
                                className="rounded-lg px-10 h-10 bg-primary hover:bg-primary/90 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20"
                            >
                                Import Strategy
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
