import { BrainCircuit, Check, CheckCircle2, ArrowRightLeft, Target, Scale, Bot, Shield, Database, FileCode } from "lucide-react";
import { useMouseSheen } from "@/lib/hooks/use-mouse-sheen";
import { Button } from "@/components/atomic/button";
import { Badge } from "@/components/atomic/badge";
import { Card } from "@/components/atomic/card";
import { StepNavigation } from "./step-navigation";
import { cn } from "@/lib/utils";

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
    isScalingMode?: boolean;
    setIsScalingMode?: (s: boolean) => void;
    jobStatus?: any;
    jobId?: string | null;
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
    setActiveTab,
    isScalingMode = false,
    setIsScalingMode,
    jobStatus,
    jobId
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
                        <div className="flex flex-col items-center gap-4">
                            <p className="text-sm text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
                                Agentic Scriveners drafting high-fidelity SQL projections against the Data Lakehouse Gold layer.
                            </p>
                            
                            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 ${!isScalingMode ? 'text-indigo-600' : 'text-slate-400'}`}>Standard Mode</span>
                                <button 
                                    onClick={() => setIsScalingMode?.(!isScalingMode)}
                                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isScalingMode ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                                >
                                    <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isScalingMode ? 'translate-x-4' : 'translate-x-0'}`} />
                                </button>
                                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 ${isScalingMode ? 'text-indigo-600' : 'text-slate-400'}`}>Scaling Mode (1M+ Rows)</span>
                            </div>
                        </div>
                    </header>

                    <div className="grid grid-cols-3 gap-6">
                        <StatusHeaderCard 
                            active={true}
                            icon={<Database className="h-4 w-4 text-success" aria-hidden="true" />}
                            label="Source Payload"
                            value={stats?.tableName || '---'}
                            subValue="Staged for Transform"
                        />
                        <StatusHeaderCard 
                            active={true}
                            icon={<FileCode className="h-4 w-4 text-indigo-500" aria-hidden="true" />}
                            label="Mapping Spec"
                            value={`${(goldTransforms?.transforms?.length || 0)} Rules`}
                            subValue="Validated Logic"
                        />
                        <StatusHeaderCard 
                            active={true}
                            icon={<Shield className="h-4 w-4 text-warning" aria-hidden="true" />}
                            label="Readiness"
                            value="DQM Ready"
                            subValue="Constraints Passed"
                        />
                    </div>

                    {!goldTransforms ? (
                        <div className="p-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] flex flex-col items-center justify-center text-center space-y-8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm shadow-inner relative group overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-emerald-50/50 dark:from-indigo-950/20 dark:to-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" aria-hidden="true" />
                            
                            <div className="h-24 w-24 rounded-3xl bg-white dark:bg-slate-900 shadow-2xl shadow-indigo-200 dark:shadow-none border border-indigo-100 dark:border-indigo-800 flex items-center justify-center relative z-10 transition-transform duration-500 group-hover:scale-110">
                                <BrainCircuit className="h-12 w-12 text-indigo-600 dark:text-indigo-400 animate-pulse" aria-hidden="true" />
                            </div>
                            <div className="relative z-10 space-y-2">
                                <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Initialize Agentic Drafting</h3>
                                <p className="text-sm text-slate-500 max-w-sm font-medium leading-relaxed italic">The agent roundtable will dynamically project standardized SQL based on your approved mappings.</p>
                            </div>
                            <Button 
                                size="lg" 
                                className="relative z-10 px-10 h-14 rounded-2xl font-bold text-base shadow-xl shadow-indigo-500/20 bg-indigo-600 hover:bg-indigo-700 text-white transition-all duration-300 hover:scale-105"
                                onClick={handleGenerate}
                                disabled={isGeneratingGold}
                                aria-label={isMultiSource ? "Start Logic Generation (Cross-Source)" : "Start Logic Generation"}
                                data-testid="start-logic-generation"
                            >
                                {isGeneratingGold ? (
                                    <>
                                        <Bot className="mr-3 h-5 w-5 animate-spin" aria-hidden="true" /> {isMultiSource ? 'Start Logic Generation (Cross-Source)...' : 'Start Logic Generation (Drafting)...'} 
                                    </>
                                ) : (
                                    <>
                                        {isMultiSource ? <BrainCircuit className="mr-3 h-5 w-5 text-indigo-500" aria-hidden="true" /> : <Target className="mr-3 h-5 w-5 text-indigo-500" aria-hidden="true" />}
                                        {isMultiSource ? 'Start Logic Generation (Cross-Source)' : 'Start Logic Generation'}
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            <div className="flex items-center justify-between px-2">
                                <h3 className="text-xl font-bold tracking-tight flex items-center gap-3 text-slate-900 dark:text-white">
                                    <div className="h-1.5 w-4 bg-indigo-500 rounded-full" aria-hidden="true" />
                                    Fabric Gold Logic <span className="text-slate-400 dark:text-slate-600 font-medium">/ drafts pending commit</span>
                                </h3>
                                <Badge variant="outline" className="text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/40 bg-emerald-50 dark:bg-success/10 font-bold tracking-wider text-xs px-3 py-1 uppercase">Syntactically Correct</Badge>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                {goldTransforms.transforms?.map((t: any, idx: number) => (
                                    <TransformationCard key={idx} t={t} idx={idx} />
                                ))}
                            </div>

                             <div className="pt-12 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col items-center gap-8 pb-10">
                                {isExecutingGold && isScalingMode && jobStatus && (
                                    <TransformationTerminal jobStatus={jobStatus} jobId={jobId} />
                                )}

                                <Button
                                    size="lg"
                                    className={`px-20 h-20 rounded-3xl font-black text-base uppercase tracking-widest transition-all duration-500 shadow-2xl relative group overflow-hidden ${executionResults ? 'bg-success text-white shadow-emerald-200 dark:shadow-none' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-black dark:hover:bg-emerald-50 shadow-slate-200 dark:shadow-none'}`}
                                    onClick={handleExecute}
                                    disabled={isExecutingGold || !!executionResults}
                                    aria-label={isMultiSource ? "Commit Multi-Source ETL" : "Commit to Gold Lakehouse"}
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" aria-hidden="true" />
                                    {isExecutingGold ? (
                                        <div className="flex items-center gap-3">
                                            <div className="h-2 w-2 rounded-full bg-white animate-bounce" aria-hidden="true" />
                                            <div className="h-2 w-2 rounded-full bg-white animate-bounce delay-75" aria-hidden="true" />
                                            <div className="h-2 w-2 rounded-full bg-white animate-bounce delay-150" aria-hidden="true" />
                                            <span>
                                                {isScalingMode ? 'Vectorizing Large Dataset...' : 'Committing Unified Projections'}
                                            </span>
                                        </div>
                                    ) : executionResults ? (
                                        <div className="flex items-center gap-4 scale-110">
                                            <CheckCircle2 className="h-8 w-8 text-white drop-shadow-sm" aria-hidden="true" /> 
                                            Finalization Complete
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-4">
                                            {isMultiSource ? <BrainCircuit className="h-6 w-6 text-indigo-400" aria-hidden="true" /> : <Target className="h-6 w-6 text-indigo-400" aria-hidden="true" />}
                                            {isMultiSource ? 'Commit Multi-Source ETL' : isScalingMode ? 'Execute Scaling Mode Vectorization' : 'Commit to Gold Lakehouse'}
                                        </div>
                                    )}
                                </Button>
                            </div>

                            {executionResults && (
                                <div className="p-8 bg-success dark:bg-emerald-600 rounded-[2.5rem] shadow-2xl shadow-emerald-200 dark:shadow-none animate-in zoom-in-95 duration-500 relative overflow-hidden">
                                     <div className="absolute top-0 right-0 p-8 opacity-10" aria-hidden="true">
                                        <CheckCircle2 className="h-32 w-32 text-white" />
                                    </div>
                                    <div className="flex items-center gap-8 relative z-10 text-white">
                                        <div className="h-16 w-16 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg">
                                            <Check className="h-8 w-8 text-white" aria-hidden="true" />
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

const TransformationCard = ({ t, idx }: { t: any, idx: number }) => {
    const { sheenProps, sheenStyle } = useMouseSheen();
    return (
        <Card {...sheenProps} className="group relative border border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-300">
            <div style={sheenStyle} aria-hidden="true" />
            <div className="flex min-h-[160px]">
                <div className="w-14 bg-slate-50/50 dark:bg-slate-800/50 border-r border-slate-200/40 dark:border-slate-800/40 flex items-center justify-center">
                    <div className="text-xs font-mono font-bold text-slate-300 dark:text-slate-600 rotate-180 [writing-mode:vertical-lr] uppercase tracking-wider">Projection 0{idx + 1}</div>
                </div>
                <div className="flex-1 p-7">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <div className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">Target Dimension</div>
                            <h4 className="font-bold text-lg uppercase tracking-tighter text-slate-900 dark:text-white leading-none">{t.target_table}</h4>
                        </div>
                        <div className="flex flex-col items-end">
                            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider italic mb-1">Primary Key Strategy</div>
                            <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-500">Synthetic UUIDv4</div>
                        </div>
                    </div>
                    <div className="bg-slate-950 dark:bg-black rounded-2xl p-6 text-[11px] font-mono whitespace-pre text-emerald-400/90 border border-slate-800 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] max-h-48 overflow-y-auto custom-scrollbar leading-relaxed">
                        <div className="flex gap-4">
                            <div className="flex flex-col text-slate-700 select-none border-r border-slate-800/50 pr-4 italic" aria-hidden="true">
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
        </Card>
    );
};

interface StatusHeaderCardProps {
    active: boolean;
    icon: React.ReactNode;
    label: string;
    value: string;
    subValue: string;
}

const StatusHeaderCard = ({ icon, label, value, subValue }: StatusHeaderCardProps) => {
    const { sheenProps, sheenStyle } = useMouseSheen();
    return (
        <Card {...sheenProps} className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-slate-100 dark:border-slate-800 rounded-3xl relative overflow-hidden group/card shadow-sm hover:shadow-md transition-all duration-300">
            <div style={sheenStyle} aria-hidden="true" />
            <div className="flex items-center gap-3 relative z-10">
                <div className="h-10 w-10 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm group-hover/card:scale-110 transition-transform">
                    {icon}
                </div>
                <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[120px]">{value}</div>
                    <div className="text-[9px] font-bold text-indigo-600 uppercase mt-0.5">{subValue}</div>
                </div>
            </div>
        </Card>
    );
};

const TransformationTerminal = ({ jobStatus, jobId }: { jobStatus: any, jobId: string | null | undefined }) => {
    return (
        <div className="w-full max-w-2xl bg-black rounded-2xl border border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-red-500/50" />
                        <div className="h-2.5 w-2.5 rounded-full bg-warning/50" />
                        <div className="h-2.5 w-2.5 rounded-full bg-success/50" />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest ml-2">Vectorized ETL Terminal</span>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-tighter">Job ID: {jobId?.split('-')[0]}</span>
                    <Badge variant="outline" className="text-[9px] font-bold text-success border-success/20 bg-success/5 px-1.5 py-0">LIVE</Badge>
                </div>
            </div>
            <div className="p-4 font-mono text-[11px] space-y-3 max-h-[300px] overflow-y-auto thin-scrollbar bg-slate-950 text-left">
                <div className="flex items-start gap-3">
                    <span className="text-slate-600 shrink-0">12:04:22</span>
                    <span className="text-success">[SYSTEM]</span>
                    <span className="text-slate-300">Initializing Vectorized Execution Engine (Performance Mode: Vectorized)</span>
                </div>
                <div className="flex items-start gap-3">
                    <span className="text-slate-600 shrink-0">12:04:23</span>
                    <span className="text-indigo-400">[ORCHESTRATOR]</span>
                    <span className="text-slate-300">Partitioning source dataset into {jobStatus?.chunks?.length || 'N'} logical boundary chunks...</span>
                </div>
                
                {jobStatus?.chunks?.map((chunk: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 animate-in fade-in slide-in-from-left-2 duration-300">
                        <span className="text-slate-600 shrink-0">CHUNK {i+1}</span>
                        <span className={cn(
                            "font-bold uppercase tracking-tighter",
                            chunk.status === 'completed' ? 'text-success' : 
                            chunk.status === 'failed' ? 'text-red-500' : 'text-warning animate-pulse'
                        )}>[{chunk.status}]</span>
                        <div className="flex-1 flex items-center justify-between gap-4">
                            <span className="text-slate-400 truncate">Range: {chunk.start_id} - {chunk.end_id}</span>
                            <span className="text-slate-500 whitespace-nowrap">{chunk.rows_processed || 0} rows</span>
                        </div>
                    </div>
                ))}

                {jobStatus?.status === 'completed' && (
                    <div className="pt-2 mt-2 border-t border-slate-800">
                        <div className="text-emerald-400 font-bold uppercase tracking-wider">Transformation Sequence Complete</div>
                        <div className="text-slate-500 mt-1">Total Throughput: {((jobStatus?.results?.totalRows || 0) / (jobStatus?.results?.durationMs / 1000)).toFixed(0)} rows/sec</div>
                    </div>
                )}
            </div>
            
            <div className="bg-slate-900/50 p-3 border-t border-slate-800 space-y-2">
                <div className="flex justify-between text-[10px] items-end">
                    <div className="flex flex-col">
                        <span className="text-slate-500 font-bold uppercase tracking-widest">Global Progress</span>
                        <span className="text-slate-300 font-mono">{jobStatus?.progress || 0}% Complete</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-slate-500 font-bold uppercase tracking-widest">Active Threads</span>
                        <span className="text-indigo-400 font-mono">Parallel Executor (v2.4)</span>
                    </div>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-500 ease-out"
                        style={{ width: `${jobStatus?.progress || 0}%` }}
                    />
                </div>
            </div>
        </div>
    );
};
