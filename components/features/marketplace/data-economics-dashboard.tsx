"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { Separator } from "@/components/atomic/separator"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { DollarSign, TrendingUp, Activity, DatabaseZap, CheckCircle2 } from "lucide-react"

const monthlyCosts = [
    { month: 'Oct', compute: 1200, license: 5000, queries: 450 },
    { month: 'Nov', compute: 1400, license: 5000, queries: 510 },
    { month: 'Dec', compute: 1600, license: 5000, queries: 620 },
    { month: 'Jan', compute: 1350, license: 5000, queries: 580 },
    { month: 'Feb', compute: 1800, license: 5000, queries: 740 },
    { month: 'Mar', compute: 2100, license: 5000, queries: 890 },
]

export function DataEconomicsDashboard({ datasetId, isApproved }: { datasetId: string, isApproved: boolean }) {
    if (!isApproved) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center border border-border rounded-lg bg-muted/20">
                <DollarSign className="h-10 w-10 text-muted-foreground mb-4 opacity-20" />
                <h3 className="font-semibold text-lg text-foreground mb-2">Economics Analytics Locked</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                    You need active access to view FinOps telemetry and ROI realization for this asset.
                </p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                            Monthly Compute True-Cost
                            <DatabaseZap className="h-4 w-4 text-primary" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-heading">$2,100</div>
                        <p className="text-xs text-red-500 flex items-center mt-1">
                            <TrendingUp className="h-3 w-3 mr-1" /> +16.6% vs last month
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                            Annual License Base
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-heading">$60,000</div>
                        <p className="text-xs text-muted-foreground mt-1">Locked thru Dec 2026</p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                            Total Query Volume
                            <Activity className="h-4 w-4 text-success" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-heading">890</div>
                        <p className="text-xs text-success flex items-center mt-1">
                            <TrendingUp className="h-3 w-3 mr-1" /> +20% active consumers
                        </p>
                    </CardContent>
                </Card>

                <Card className="shadow-sm bg-primary/5 border-primary/20">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-bold text-primary flex items-center justify-between">
                            Asset Value Realization
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold font-heading text-primary">High ROI</div>
                        <p className="text-xs text-muted-foreground mt-1">Usage outpaces total cost</p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-sm">Cost Breakdown (Compute vs License)</CardTitle>
                        <CardDescription>Monthly spend on Snowflake warehousing vs Vendor fees</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyCosts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => "$" + (val / 1000) + "k"} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                                />
                                <Bar dataKey="license" stackId="a" fill="hsl(var(--muted))" radius={[0, 0, 4, 4]} name="License Cost" />
                                <Bar dataKey="compute" stackId="a" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Compute Cost" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-sm">Query Demand Trend</CardTitle>
                        <CardDescription>Number of total executions running against this asset</CardDescription>
                    </CardHeader>
                    <CardContent className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyCosts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                                />
                                <Line type="monotone" dataKey="queries" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: "#10b981" }} name="Query Troughput" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            <div className="bg-muted/30 border border-border p-4 rounded-lg text-sm italic text-muted-foreground flex gap-3">
                <DatabaseZap className="h-5 w-5 text-primary flex-shrink-0" />
                <p>
                    <span className="font-semibold text-foreground">FinOps Agent Insight:</span> The compute costs for this asset spiked in March. This correlates directly to the new Immunology sub-cohort onboarding. The asset license is highly utilized and renewal is strongly recommended.
                </p>
            </div>
        </div>
    )
}
