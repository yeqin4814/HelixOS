import { KPICard } from "@/components/domain/kpi-card"
import { RiskHeatmap } from "@/components/domain/risk-heatmap"
import { AgentControlTab } from "@/components/domain/agent-control/agent-control-tab"
import { RequestsTab } from "@/components/domain/command-center/requests-tab"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Activity, AlertTriangle, CheckCircle2, DollarSign } from "lucide-react"
import { PolicyScoreCard } from "@/components/domain/command-center/policy-score-card"
import { BusinessValueCard } from "@/components/domain/command-center/business-value-card"

export default function CommandCenterPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-heading font-bold text-foreground">Program Health</h1>
                    <p className="text-muted-foreground">Executive overview of data governance, risk, and value.</p>
                </div>
                <div className="flex gap-2">
                    <select className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <option>Last 30 Days</option>
                        <option>Last Quarter</option>
                        <option>Year to Date</option>
                    </select>
                    <button className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">
                        Export Report
                    </button>
                </div>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="requests">Requests</TabsTrigger>
                    <TabsTrigger value="agent-control">Agent Control</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    {/* KPI Row */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both" style={{ animationDelay: "0ms" }}>
                            <KPICard title="Overall Quality Score" value="87%" trend="+2.4%" trendUp={true} icon={Activity} />
                        </div>
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both" style={{ animationDelay: "100ms" }}>
                            <KPICard title="Critical Risk Assets" value="12" trend="-3" trendUp={true} icon={AlertTriangle} />
                        </div>
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both" style={{ animationDelay: "200ms" }}>
                            <KPICard title="Access SLA Compliance" value="99.2%" trend="+0.5%" trendUp={true} icon={CheckCircle2} />
                        </div>
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both" style={{ animationDelay: "300ms" }}>
                            <KPICard title="Est. Value Realized" value="$4.2M" trend="+12%" trendUp={true} icon={DollarSign} />
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                        {/* Risk Heatmap (Left 4 cols) */}
                        <div className="col-span-4 h-[400px] animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both" style={{ animationDelay: "400ms" }}>
                            <RiskHeatmap />
                        </div>

                        {/* Action/Feed (Right 3 cols) */}
                        <div className="col-span-3 h-[400px] rounded-xl border border-border bg-card p-6 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both" style={{ animationDelay: "500ms" }}>
                            <h3 className="font-heading font-semibold text-card-foreground mb-4 flex items-center gap-2">
                                Urgent Actions
                                <span className="flex h-2 w-2 rounded-full bg-destructive animate-pulse" />
                            </h3>
                            <div className="space-y-3">
                                <div className="group flex items-start gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 transition-all hover:shadow-sm hover:translate-x-1 cursor-pointer">
                                    <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 group-hover:scale-110 transition-transform" />
                                    <div>
                                        <h4 className="text-sm font-medium text-destructive group-hover:underline decoration-destructive/30 underline-offset-4">Policy Breach Detected</h4>
                                        <p className="text-xs text-muted-foreground mt-0.5">Europe Commercial dataset contains unmasked PHI.</p>
                                    </div>
                                </div>

                                <div className="group flex items-start gap-3 p-3 rounded-lg bg-background border border-border hover:bg-muted/50 transition-all hover:shadow-sm hover:translate-x-1 cursor-pointer">
                                    <Activity className="h-5 w-5 text-primary mt-0.5 group-hover:scale-110 transition-transform" />
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">Quality Drop: Claims Data</h4>
                                        <p className="text-xs text-muted-foreground mt-0.5">Null values in 'patient_id' exceeded 5% threshold.</p>
                                    </div>
                                </div>

                                <div className="group flex items-start gap-3 p-3 rounded-lg bg-background border border-border hover:bg-muted/50 transition-all hover:shadow-sm hover:translate-x-1 cursor-pointer">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500 mt-0.5 group-hover:scale-110 transition-transform" />
                                    <div>
                                        <h4 className="text-sm font-medium text-foreground">Access Approved: R&D Team</h4>
                                        <p className="text-xs text-muted-foreground mt-0.5">Oncology Trials Data access granted by Data Steward.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Secondary Metrics Grid */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 pb-8">
                        <div className="col-span-3 animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both" style={{ animationDelay: "600ms" }}>
                            <PolicyScoreCard />
                        </div>
                        <div className="col-span-4 animate-in fade-in slide-in-from-bottom-8 duration-700 fill-mode-both" style={{ animationDelay: "700ms" }}>
                            <BusinessValueCard />
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="requests">
                    <RequestsTab />
                </TabsContent>

                <TabsContent value="agent-control">
                    <AgentControlTab />
                </TabsContent>
            </Tabs>
        </div>
    )
}
