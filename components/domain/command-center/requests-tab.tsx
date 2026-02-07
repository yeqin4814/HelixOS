"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, XCircle } from "lucide-react"

const MOCK_REQUESTS = [
    {
        id: "REQ-2024-089",
        asset: "AHA Annual Survey Database",
        requester: "Marketing Team (Sarah J.)",
        date: "2024-02-05",
        status: "Pending",
        sla: "4h remaining"
    },
    {
        id: "REQ-2024-088",
        asset: "Global Oncology Clinical Trials",
        requester: "R&D Biostats",
        date: "2024-02-04",
        status: "Approved",
        sla: "Met"
    },
    {
        id: "REQ-2024-085",
        asset: "North America Payer Claims",
        requester: "Commercial Analytics",
        date: "2024-02-02",
        status: "Rejected",
        sla: "Met"
    }
]

export function RequestsTab() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Data Access Requests</CardTitle>
                <CardDescription>Manage and approve pending data access requests.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {MOCK_REQUESTS.map((req) => (
                        <div key={req.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-sm">{req.asset}</span>
                                    <Badge variant={req.status === "Pending" ? "secondary" : req.status === "Approved" ? "default" : "destructive"}>
                                        {req.status}
                                    </Badge>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Requested by {req.requester} • {req.date}
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-xs font-medium text-muted-foreground">
                                    SLA: {req.sla}
                                </div>
                                {req.status === "Pending" && (
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive hover:text-destructive/90 hover:bg-destructive/10">
                                            <XCircle className="h-4 w-4" />
                                        </Button>
                                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50">
                                            <CheckCircle2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
