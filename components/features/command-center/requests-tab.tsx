"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { CheckCircle2, Clock, XCircle, AlertTriangle } from "lucide-react"



import { useAccessRequests } from "@/components/features/marketplace/marketplace-context"

export function RequestsTab() {
    const { requests, approveRequest, rejectRequest, escalateRequest } = useAccessRequests()

    return (
        <Card>
            <CardHeader>
                <CardTitle>Data Access Requests</CardTitle>
                <CardDescription>Manage and approve pending data access requests.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {requests.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            No active requests found.
                        </div>
                    )}
                    {requests.map((req) => (
                        <div key={req.id} data-testid={`request-item-${req.id}`} className="flex items-center justify-between p-4 border rounded-lg animate-in slide-in-from-left-2 duration-300">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-sm">{req.assetName}</span>
                                    <Badge variant={req.status === "PENDING" ? "secondary" : req.status === "APPROVED" ? "default" : req.status === "ESCALATED" ? "secondary" : "destructive"} className={req.status === "ESCALATED" ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : ""}>
                                        {req.status}
                                    </Badge>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Requested by {req.requester} • {new Date(req.timestamp).toLocaleDateString()}
                                </div>
                                {req.reasoning && (
                                    <div className="text-xs text-muted-foreground mt-1 line-clamp-1 italic">
                                        &quot;{req.reasoning[0]}&quot;
                                    </div>
                                )}
                                {req.status === "ESCALATED" && req.issueId && (
                                    <div className="mt-1">
                                        <Badge variant="outline" className="text-[10px] h-5 border-amber-200 text-amber-700 bg-amber-50">
                                            Ticket #{req.issueId}
                                        </Badge>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-xs font-medium text-muted-foreground">
                                    {req.sla || "SLA: 4h"}
                                </div>
                                {(req.status === "PENDING" || req.status === "ESCALATED") && (
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-8 w-8 p-0 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                                            onClick={() => rejectRequest(req.id)}
                                            aria-label="Reject Request"
                                            title="Reject Request"
                                        >
                                            <XCircle className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-8 w-8 p-0 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                                            onClick={() => escalateRequest(req.id, "Escalated by management")}
                                            aria-label="Escalate to Incident"
                                            title="Escalate to Incident"
                                        >
                                            <AlertTriangle className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                            onClick={() => approveRequest(req.id)}
                                            aria-label="Approve Request"
                                            title="Approve Request"
                                        >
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
