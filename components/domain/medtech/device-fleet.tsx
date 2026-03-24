"use client"

import React, { useState } from 'react'
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, Signal, Battery, Activity, Info, ExternalLink, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

import { useMissions } from "./dashboard/missions-context"

interface Device {
    id: string
    name: string
    type: "Lead" | "Pulse Gen" | "Biosensor" | "Smart Patch"
    patientToken: string
    status: "online" | "warning" | "error"
    battery: number
    transmission: "real-time" | "periodic"
    lastSignal: string
}

const mockDevices: Device[] = [
    { id: "DVC-8491", name: "Endo-Lead CL3", type: "Lead", patientToken: "PT-941", status: "online", battery: 94, transmission: "real-time", lastSignal: "2s ago" },
    { id: "DVC-3021", name: "Pulse-S Pro Max", type: "Pulse Gen", patientToken: "PT-201", status: "warning", battery: 12, transmission: "periodic", lastSignal: "18m ago" },
    { id: "DVC-9002", name: "Bio-Skin Patch 2", type: "Smart Patch", patientToken: "PT-115", status: "online", battery: 85, transmission: "real-time", lastSignal: "5s ago" },
    { id: "DVC-1277", name: "Smart-Valve Mono", type: "Biosensor", patientToken: "PT-883", status: "error", battery: 0, transmission: "periodic", lastSignal: "4h ago" },
]

export function DeviceFleet() {
    const { activeDeviceId, setActiveDeviceId } = useMissions()
    const [search, setSearch] = useState("")

    const filtered = mockDevices.filter(d => 
        d.id.toLowerCase().includes(search.toLowerCase()) || 
        d.name.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <Card className="h-full bg-slate-900/60 border-border/40 backdrop-blur-xl flex flex-col overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div>
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Device Fleet Registry</h3>
                    <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-1">
                        Active Monitoring & Asset Tracking
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                        <input 
                            placeholder="Find asset..."
                            className="h-8 w-40 bg-white/5 border border-border/20 rounded-lg pl-9 pr-4 text-[10px] text-white focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all font-black"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                <div className="grid grid-cols-1 gap-3">
                    {filtered.map((device) => (
                        <div 
                            key={device.id} 
                            onClick={() => setActiveDeviceId(device.id)}
                            className={cn(
                                "bg-white/5 border rounded-xl p-4 hover:bg-white/10 transition-all group cursor-pointer relative",
                                activeDeviceId === device.id ? "border-primary/60 ring-1 ring-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.1)]" : "border-border/20"
                            )}
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "h-8 w-8 rounded-lg flex items-center justify-center border",
                                        device.status === 'online' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" :
                                        device.status === 'warning' ? "bg-amber-500/10 border-amber-500/20 text-amber-500" :
                                        "bg-rose-500/10 border-rose-500/20 text-rose-500"
                                    )}>
                                        {device.type === 'Lead' ? <Activity className="h-4 w-4" /> : 
                                         device.type === 'Pulse Gen' ? <Zap className="h-4 w-4" /> :
                                         <Signal className="h-4 w-4" />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-[10px] font-black text-white uppercase tracking-wider">{device.name}</p>
                                            <p className="text-[8px] font-black text-muted-foreground">{device.id}</p>
                                        </div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/60 mt-0.5">
                                            Linked to: {device.patientToken}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-1.5">
                                    <div className="flex items-center gap-1.5">
                                        <Battery className={cn("h-3 w-3", device.battery < 20 ? "text-rose-500 animate-pulse" : "text-muted-foreground")} />
                                        <span className={cn("text-[9px] font-black", device.battery < 20 ? "text-rose-500" : "text-white")}>{device.battery}%</span>
                                    </div>
                                    <Badge variant="outline" className="h-4 rounded-md border-border/20 text-[7px] font-black uppercase tracking-tighter bg-white/5">
                                        {device.transmission}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-white/5 opacity-60 group-hover:opacity-100 transition-opacity">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1">
                                        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.5)]" />
                                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Pulse Recv</span>
                                    </div>
                                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">T-Sync: {device.lastSignal}</span>
                                </div>
                                <ExternalLink className="h-3 w-3 text-muted-foreground/40 group-hover:text-primary transition-all" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="p-4 bg-white/5 border-t border-white/5">
                <div className="flex items-center justify-between text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                    <span>Active Telemetry Streams</span>
                    <span className="text-emerald-500">84 Active / 2 Degraded</span>
                </div>
            </div>
        </Card>
    )
}
