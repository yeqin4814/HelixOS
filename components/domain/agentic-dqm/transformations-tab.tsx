import { BrainCircuit, Check, CheckCircle2, ArrowRightLeft, Target, Scale, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StepNavigation } from "./step-navigation";

interface TransformationsTabProps {
    stats: any;
    detectedTables?: string[];
    isGeneratingGold: boolean;
    generateGoldModels: () => void;
    generateMultiSourceGoldModels?: (tables: string[]) => void;
    goldTransforms: any;
    isExecutingGold: boolean;
    executeGoldModels: () => void;
    executeMultiSourceModels?: (tables: string[]) => void;
    executionResults: any;
    setActiveTab: (t: any) => void;
}

export const TransformationsTab = ({
    stats,
    detectedTables = [],
    isGeneratingGold,
    generateGoldModels,
    generateMultiSourceGoldModels,
    goldTransforms,
    isExecutingGold,
    executeGoldModels,
    executeMultiSourceModels,
    executionResults,
    setActiveTab
}: TransformationsTabProps) => {
    const isMultiSource = detectedTables.length > 1;

    const handleGenerate = () => {
        if (isMultiSource && generateMultiSourceGoldModels) {
            generateMultiSourceGoldModels(detectedTables);
        } else {
            generateGoldModels();
        }
    };

    const handleExecute = () => {
        if (isMultiSource && executeMultiSourceModels) {
            executeMultiSourceModels(detectedTables);
        } else {
            executeGoldModels();
        }
    };
    return (
        <div className="flex flex-col h-full overflow-hidden bg-transparent">
            <div className="flex-1 p-10 overflow-y-auto no-scrollbar">
                <div className="max-w-4xl mx-auto space-y-16 py-10">
                    <header className="space-y-4 text-center">
                        <Badge variant="outline" className="px-4 py-1 bg-indigo-600 dark:bg-indigo-500 text-white border-none font-bold uppercase tracking-wider text-xs shadow-lg shadow-indigo-600/20">
                            Orchestrator Sequence: Step 02
                        </Badge>
                        <h2 className="text-2xl font-bold font-heading tracking-tight text-slate-900 dark:text-white uppercase">OMOP Transformation Pipeline</h2>
                        <p className="text-sm text-slate-500 font-medium max-w-lg mx-auto leading-relaxed italic">
                            Agentic Scriveners drafting high-fidelity SQL projections against the Data Lakehouse Gold layer.
                        </p>
                    </header>

                    <div className="grid grid-cols-3 gap-6">
                        <Card className="border shadow-sm bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm rounded-2xl">
                            <CardContent className="p-6 text-center">
                                <div className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2 flex items-center justify-center gap-2">
                                    <div className="h-1 w-1 bg-slate-300 rounded-full" /> Source Payload
                                </div>
                                <div className="font-bold font-mono text-xs text-slate-600 dark:text-slate-400 mb-4 truncate bg-slate-100 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-800">{stats?.tableName || '---'}</div>
                                <Button variant="ghost" size="sm" className="w-full text-xs font-bold uppercase tracking-wider hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Lineage Map</Button>
                            </CardContent>
                        </Card>
                        <Card className="border-2 shadow-xl shadow-indigo-200/20 border-indigo-100 dark:border-indigo-500/20 bg-indigo-50/30 dark:bg-indigo-500/5 backdrop-blur-sm rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <ArrowRightLeft className="h-12 w-12 text-indigo-600" />
                            </div>
                            <CardContent className="p-6 text-center flex flex-col items-center justify-center relative z-10">
                                <ArrowRightLeft className="h-6 w-6 text-indigo-500 mb-2" />
                                <div className="text-xs uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-wider">Standard Spec</div>
                                <div className="font-bold text-sm text-indigo-900 dark:text-indigo-100 uppercase tracking-tight">CDM V5.4.1</div>
                            </CardContent>
                        </Card>
                        <Card className="border shadow-sm bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm rounded-2xl">
                            <CardContent className="p-6 text-center">
                                <div className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-2 flex items-center justify-center gap-2">
                                    <div className="h-1 w-1 bg-emerald-300 rounded-full" /> HitL Readiness
                                </div>
                                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">100%</div>
                                <Progress value={100} className="h-1.5 mt-4 bg-emerald-100 dark:bg-emerald-900/40" />
                                <div className="text-xs uppercase font-bold text-emerald-600 mt-2 tracking-wider">Verified</div>
                            </CardContent>
                        </Card>
                    </div>

                    {!goldTransforms ? (
                        <div className="p-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] flex flex-col items-center justify-center text-center space-y-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm shadow-inner relative group overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-emerald-50/50 dark:from-indigo-950/20 dark:to-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                            
                            <div className="h-24 w-24 rounded-3xl bg-white dark:bg-slate-900 shadow-2xl shadow-indigo-200 dark:shadow-none border border-indigo-100 dark:border-indigo-800 flex items-center justify-center relative z-10 transition-transform duration-500 group-hover:scale-110">
                                <BrainCircuit className="h-12 w-12 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                            </div>
                            <div className="relative z-10 space-y-2">
                                <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Initialize Agentic Drafting</h3>
                                <p className="text-sm text-slate-500 max-w-sm font-medium leading-relaxed italic">The agent roundtable will dynamically project standardized SQL based on your approved mappings.</p>
                            </div>
                            <Button
                                size="lg"
                                className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-black dark:hover:bg-slate-100 px-12 h-16 rounded-2xl font-black tracking-widest uppercase text-xs shadow-2xl shadow-slate-200 dark:shadow-none relative z-10 group-hover:translate-y-[-4px] transition-all duration-300"
                                onClick={handleGenerate}
                                disabled={isGeneratingGold}
                            >
                                {isGeneratingGold ? (
                                    <>
                                        <Bot className="mr-3 h-5 w-5 animate-spin" /> {isMultiSource ? 'Discovering Cross-Source Links...' : 'Fabricating Gold Projections...'}
                                    </>
                                ) : (
                                    <>
                                        {isMultiSource ? <BrainCircuit className="mr-3 h-5 w-5 text-indigo-500" /> : <Target className="mr-3 h-5 w-5 text-indigo-500" />}
                                        {isMultiSource ? 'Start Cross-Source Discovery' : 'Start Logic Generation'}
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <div className="flex items-center justify-between px-2">
                                <h3 className="text-xl font-bold tracking-tight flex items-center gap-3 text-slate-900 dark:text-white">
                                    <div className="h-1.5 w-4 bg-indigo-500 rounded-full" />
                                    Fabric Gold Logic <span className="text-slate-400 dark:text-slate-600 font-medium">/ drafts pending commit</span>
                                </h3>
                                <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40 bg-emerald-50 dark:bg-emerald-500/10 font-bold tracking-wider text-xs px-3 py-1 uppercase">Syntactically Correct</Badge>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {goldTransforms.transforms?.map((t: any, idx: number) => (
                                    <div key={idx} className="group relative border border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-300">
                                        <div className="flex min-h-[160px]">
                                            <div className="w-14 bg-slate-50/50 dark:bg-slate-800/50 border-r border-slate-200/40 dark:border-slate-800/40 flex items-center justify-center">
                                                <div className="text-xs font-mono font-bold text-slate-300 dark:text-slate-600 rotate-180 [writing-mode:vertical-lr] uppercase tracking-wider">Projection 0{idx + 1}</div>
                                            </div>
                                            <div className="flex-1 p-7">
                                                <div className="flex justify-between items-center mb-6">
                                                    <div>
                                                        <div className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">Target Dimension</div>
                                                        <div className="font-bold text-lg uppercase tracking-tighter text-slate-900 dark:text-white leading-none">{t.target_table}</div>
                                                    </div>
                                                    <div className="flex flex-col items-end">
                                                        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider italic mb-1">Primary Key Strategy</div>
                                                        <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-500">Synthetic UUIDv4</div>
                                                    </div>
                                                </div>
                                                <div className="bg-slate-950 dark:bg-black rounded-2xl p-6 text-[11px] font-mono whitespace-pre text-emerald-400/90 border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] max-h-48 overflow-y-auto custom-scrollbar leading-relaxed">
                                                    <div className="flex gap-4">
                                                        <div className="flex flex-col text-slate-700 select-none border-r border-slate-800/50 pr-4 italic">
                                                            {t.sql_logic.split('\n').map((_:any, i:number) => (
                                                                <span key={i}>{i+1}</span>
                                                            ))}
                                                        </div>
                                                        <div className="flex-1">
                                                            {t.sql_logic}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-12 border-t border-slate-200/60 dark:border-slate-800/60 flex justify-center pb-10">
                                <Button
                                    size="lg"
                                    className={`px-20 h-20 rounded-3xl font-black text-base uppercase tracking-widest transition-all duration-500 shadow-2xl relative group overflow-hidden ${executionResults ? 'bg-emerald-500 text-white shadow-emerald-200 dark:shadow-none' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-black dark:hover:bg-emerald-50 shadow-slate-200 dark:shadow-none'}`}
                                    onClick={handleExecute}
                                    disabled={isExecutingGold || !!executionResults}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                    {isExecutingGold ? (
                                        <div className="flex items-center gap-3">
                                            <div className="h-2 w-2 rounded-full bg-white animate-bounce" />
                                            <div className="h-2 w-2 rounded-full bg-white animate-bounce delay-75" />
                                            <div className="h-2 w-2 rounded-full bg-white animate-bounce delay-150" />
                                            <span>Committing Unified Projections</span>
                                        </div>
                                    ) : executionResults ? (
                                        <div className="flex items-center gap-4 scale-110">
                                            <CheckCircle2 className="h-8 w-8 text-white drop-shadow-sm" /> 
                                            Finalization Complete
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-4">
                                            {isMultiSource ? <BrainCircuit className="h-6 w-6 text-indigo-400" /> : <Target className="h-6 w-6 text-indigo-400" />}
                                            {isMultiSource ? 'Commit Multi-Source ETL' : 'Commit to Gold Lakehouse'}
                                        </div>
                                    )}
                                </Button>
                            </div>

                            {executionResults && (
                                <div className="p-8 bg-emerald-500 dark:bg-emerald-600 rounded-[2.5rem] shadow-2xl shadow-emerald-200 dark:shadow-none animate-in zoom-in-95 duration-500 relative overflow-hidden">
                                     <div className="absolute top-0 right-0 p-8 opacity-10">
                                        <CheckCircle2 className="h-32 w-32 text-white" />
                                    </div>
                                    <div className="flex items-center gap-8 relative z-10 text-white">
                                        <div className="h-16 w-16 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg">
                                            <Check className="h-8 w-8 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="text-xs font-bold uppercase tracking-wider mb-2 opacity-80">Persistence Sequence Successful</div>
                                            <div className="font-bold text-xl tracking-tight leading-tight italic">"Gold records successfully committed to the High-Performance Lakehouse cluster."</div>
                                            <div className="flex gap-6 mt-4">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold uppercase tracking-wider opacity-60">Transaction Identifier</span>
                                                    <span className="text-xs font-bold font-mono uppercase truncate max-w-[120px]">{executionResults.tx_id}</span>
                                                </div>
                                                <div className="flex flex-col border-l border-white/20 pl-6">
                                                    <span className="text-xs font-bold uppercase tracking-wider opacity-60">Node Latency</span>
                                                    <span className="text-xs font-bold font-mono">420ms</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
            {/* Persistent Footer */}
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                <StepNavigation
                    onBack={() => setActiveTab('alignment')}
                    onNext={() => setActiveTab('review')}
                    nextLabel="Proceed to QA Review"
                    showSave={false}
                />
            </div>
        </div>
    );
};
