"use client"

import { motion } from "framer-motion"
import { Users, Workflow, GitMerge, ListTodo, PlayCircle, Loader2, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useCDOTheater } from "../../voice-agent-context"

/**
 * TeamDrill — Visualizes Cross-Agent Delegation & Orchestration
 */
export function TeamDrill({ data }: { data?: any }) {
  const { triggerAgentAction, drillIntoAgent, isDirectiveLoading } = useCDOTheater();
  
  const hasData = data && data.plan;

  const handlePlanNewDirective = async () => {
    const prompt = "Perform a cross-agent audit for Oncology: check quality trends, policy compliance, and access provisioning status.";
    const result = await triggerAgentAction('team-agent', prompt);
    if (result && result.data) {
      drillIntoAgent('team', result.data);
    }
  };

  const executionSteps = hasData ? data.plan : [
    { name: "Oncology EHR Provisioning", agentId: "access", task: "Provision data for oncology", status: "processing", progress: 65, step: "Quality Scan in progress" },
    { name: "PII Masking Audit", agentId: "policy", task: "Audit PII masking rules", status: "completed", progress: 100, step: "Verified by Auditor" },
    { name: "Claims Anomaly Resolution", agentId: "quality", task: "Resolve claims anomalies", status: "blocked", progress: 40, step: "Awaiting Manual Approval" },
  ];

  const metrics = data?.metrics || {
    totalSteps: executionSteps.length,
    timing: 4500,
    details: []
  };

  const isError = data?.error;

  const handleSimulateFailure = async () => {
    const result = await triggerAgentAction('team-agent', "Please simulate failure for testing.");
    if (result && result.data) {
      drillIntoAgent('team', result.data);
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
      {isError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-[11px] font-black uppercase tracking-widest">Orchestration Critical Failure</span>
          </div>
          <p className="text-[12px] text-rose-600/80 font-medium leading-relaxed italic">
            {data.summary || "System encountered an unexpected exception during delegation queueing."}
          </p>
        </div>
      )}

      {/* Orchestration Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600/60">Execution Queue</span>
            <Workflow className="h-3.5 w-3.5 text-indigo-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-indigo-600">{metrics.totalSteps}</span>
            <span className="text-[10px] text-indigo-500/70 font-bold uppercase tracking-tight">Active Delegations</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60">Success Rate</span>
            <GitMerge className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black text-emerald-600">{hasData ? '100%' : '94.2%'}</span>
            <span className="text-[10px] text-emerald-500/70 font-bold uppercase tracking-tight">System Integrity</span>
          </div>
        </div>
      </div>

      {/* Active Workflows */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col shadow-sm">
        <div className="px-5 py-3 bg-muted/30 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Users className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Team Collaboration Feed</span>
            </div>
            <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-widest">{executionSteps.length} Active Pipelines</span>
        </div>
        
        <div className="divide-y divide-border/50">
          {executionSteps.map((item: any, i: number) => {
            const detail = metrics.details?.find((d: any) => d.step === item.name);
            const status = detail?.status || item.status || 'idle';
            const latency = detail?.latency ? `(${detail.latency}ms)` : '';

            return (
              <div key={i} className="px-5 py-4 flex flex-col gap-3 hover:bg-muted/5 transition-colors group">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-foreground">{item.name || item.title}</h5>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-muted-foreground/40 uppercase">{latency}</span>
                    <span className={cn(
                        "px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                        status === 'processing' || status === 'running' || status === 'success' ? "bg-indigo-500/10 text-indigo-600" :
                        status === 'blocked' || status === 'failed' ? "bg-rose-500/10 text-rose-600 animate-pulse" :
                        "bg-emerald-500/10 text-emerald-600 text-transparent" // Emerald for mock finished
                    )}>
                      {status === 'success' ? 'Completed' : status}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full border-2 border-background bg-indigo-500 flex items-center justify-center text-[8px] font-black uppercase text-white shadow-sm">
                      {item.agentId?.[0] || 'A'}
                  </div>
                  <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                      <motion.div 
                          className={cn(
                              "h-full rounded-full",
                              status === 'failed' ? "bg-rose-500" : "bg-indigo-500"
                          )}
                          initial={{ width: 0 }}
                          animate={{ width: hasData ? '100%' : `${item.progress}%` }}
                          transition={{ duration: 1, delay: 0.2 }}
                      />
                  </div>
                  <span className="text-[9px] font-mono text-muted-foreground/40">{hasData ? '100' : item.progress}%</span>
                </div>
                
                <div className="flex items-center gap-1.5 pt-1">
                  <ListTodo className="h-3 w-3 text-muted-foreground/30" />
                  <span className="text-[10px] text-muted-foreground font-medium italic">{item.task || item.step}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button 
          onClick={handlePlanNewDirective}
          disabled={isDirectiveLoading}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/40 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-wait"
        >
          {isDirectiveLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlayCircle className="h-3.5 w-3.5" />}
          Plan New Complex Directive
        </button>

        <button 
          onClick={handleSimulateFailure}
          disabled={isDirectiveLoading}
          className="flex items-center justify-center gap-2 py-3 rounded-xl bg-muted/20 border border-border/50 text-muted-foreground text-[10px] font-black uppercase tracking-widest hover:bg-rose-500/5 hover:text-rose-600 hover:border-rose-500/20 transition-all active:scale-[0.98] disabled:opacity-50"
        >
          Test Stability: Simulate Potential Breakdown
        </button>
      </div>
    </div>
  )
}
