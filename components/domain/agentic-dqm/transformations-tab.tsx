import { BrainCircuit, Check, CheckCircle2, ArrowRightLeft, Target, Scale, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StepNavigation } from "./step-navigation";

interface TransformationsTabProps {
    stats: any;
    isGeneratingGold: boolean;
    generateGoldModels: () => void;
    goldTransforms: any;
    isExecutingGold: boolean;
    executeGoldModels: () => void;
    executionResults: any;
    setActiveTab: (t: any) => void;
}

export const TransformationsTab = ({
    stats,
    isGeneratingGold,
    generateGoldModels,
    goldTransforms,
    isExecutingGold,
    executeGoldModels,
    executionResults,
    setActiveTab
}: TransformationsTabProps) => {
    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 p-12 overflow-y-auto no-scrollbar">
                <div className="max-w-4xl mx-auto space-y-12">
                    <header className="space-y-4 text-center">
                        <Badge variant="outline" className="px-3 py-1 bg-indigo-50 border-indigo-200 text-indigo-700 font-bold uppercase tracking-tighter">Phase 2: Distribution</Badge>
                        <h2 className="text-4xl font-extrabold font-heading text-slate-900 dark:text-white">Fabric Gold Generation</h2>
                        <p className="text-slate-500 max-w-xl mx-auto">Automate the projection of aligned staging data into standardized OMOP Fabric Gold tables (Condition, Measurement, Drug Exposure).</p>
                    </header>

                    <div className="grid grid-cols-3 gap-6">
                        <Card className="border shadow-sm bg-slate-50/50">
                            <CardContent className="p-6 text-center">
                                <div className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Source Table</div>
                                <div className="font-bold font-mono text-sm mb-4 truncate">{stats?.tableName || '---'}</div>
                                <Button variant="outline" size="sm" className="w-full text-xs">View Lineage</Button>
                            </CardContent>
                        </Card>
                        <Card className="border shadow-sm border-indigo-100 bg-indigo-50/30">
                            <CardContent className="p-6 text-center flex flex-col items-center justify-center">
                                <ArrowRightLeft className="h-5 w-5 text-indigo-500 mb-2" />
                                <div className="text-[10px] uppercase font-black text-indigo-600 tracking-widest">Target Logic</div>
                                <div className="font-bold text-sm">CDM V5.4.1</div>
                            </CardContent>
                        </Card>
                        <Card className="border shadow-sm bg-slate-50/50">
                            <CardContent className="p-6 text-center">
                                <div className="text-[10px] uppercase font-black text-slate-400 tracking-widest mb-1">Aligned Mappings</div>
                                <div className="font-bold text-xl">100%</div>
                                <Progress value={100} className="h-1 mt-3" />
                            </CardContent>
                        </Card>
                    </div>

                    {!goldTransforms ? (
                        <div className="p-12 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center text-center space-y-6 bg-white dark:bg-slate-900 shadow-sm">
                            <div className="h-20 w-20 rounded-full bg-indigo-50 flex items-center justify-center">
                                <BrainCircuit className="h-10 w-10 text-indigo-500 animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-1">Generate Logical Projections</h3>
                                <p className="text-sm text-slate-500 max-w-sm">The agent team will now draft the SQL transformation logic for the Gold layer based on your approved alignments.</p>
                            </div>
                            <Button
                                size="lg"
                                className="bg-indigo-600 hover:bg-indigo-700 px-12 h-14 rounded-2xl font-bold shadow-xl shadow-indigo-200 dark:shadow-none"
                                onClick={generateGoldModels}
                                disabled={isGeneratingGold}
                            >
                                {isGeneratingGold ? (
                                    <>
                                        <Bot className="mr-2 h-5 w-5 animate-spin" /> Drafting Gold Logic...
                                    </>
                                ) : (
                                    <>
                                        <Target className="mr-2 h-5 w-5" /> Initialize Gold Projection
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <Scale className="h-5 w-5 text-slate-400" />
                                    Drafted Fabric Gold Tables
                                </h3>
                                <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">Verified Logic</Badge>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {goldTransforms.transforms.map((t: any, idx: number) => (
                                    <Card key={idx} className="border shadow-none overflow-hidden group">
                                        <div className="flex">
                                            <div className="w-12 bg-slate-50 dark:bg-slate-800 border-r flex items-center justify-center">
                                                <div className="text-xs font-mono font-black text-slate-300">0{idx + 1}</div>
                                            </div>
                                            <div className="flex-1 p-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <div className="font-bold text-sm uppercase tracking-tight">{t.target_table}</div>
                                                    <div className="text-[10px] text-slate-400 font-mono italic">Primary Key Policy: Synthetic Guid</div>
                                                </div>
                                                <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-3 text-[10px] font-mono whitespace-pre text-slate-600 dark:text-slate-400 border max-h-32 overflow-y-auto">
                                                    {t.sql_logic}
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            <div className="pt-8 border-t flex justify-center">
                                <Button
                                    size="lg"
                                    className={`px-16 h-16 rounded-2xl font-black text-lg transition-all ${executionResults ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-900 hover:bg-black shadow-2xl'}`}
                                    onClick={executeGoldModels}
                                    disabled={isExecutingGold || !!executionResults}
                                >
                                    {isExecutingGold ? (
                                        <>Executing Write-A-Head Logs...</>
                                    ) : executionResults ? (
                                        <><CheckCircle2 className="mr-3 h-6 w-6" /> Transformation Finalized</>
                                    ) : (
                                        <>Finalize & Commit to Gold Layer</>
                                    )}
                                </Button>
                            </div>

                            {executionResults && (
                                <div className="mt-8 p-6 bg-emerald-50 border border-emerald-100 rounded-3xl animate-in zoom-in-95 duration-300">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-200">
                                            <Check className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-emerald-900 italic">"Gold Records successfully persisted to Data Lakehouse."</div>
                                            <div className="text-xs text-emerald-700 font-mono mt-1">
                                                Transaction hash: {executionResults.tx_id} | Latency: 420ms | Agents synchronized.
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
