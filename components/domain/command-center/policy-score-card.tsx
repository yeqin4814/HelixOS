"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ShieldCheck } from "lucide-react"

export function PolicyScoreCard() {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">Policy Adherence</CardTitle>
                    <CardDescription>Compliance & Enforcement Metrics</CardDescription>
                </div>
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Datasets Compliant</span>
                        <span className="font-medium">84%</span>
                    </div>
                    <Progress value={84} className="h-2" />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Controlled Access Coverage</span>
                        <span className="font-medium">92%</span>
                    </div>
                    <Progress value={92} className="h-2" />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Codified Pipeline Policies</span>
                        <span className="font-medium">67%</span>
                    </div>
                    <Progress value={67} className="h-2" />
                </div>
            </CardContent>
        </Card>
    )
}
