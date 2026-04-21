"use client"

import React from 'react'
import { Card } from "@/components/atomic/card"
import { Button } from "@/components/atomic/button"
import { SignalFluxDisplay } from "@/components/features/medtech/signal-flux-display"
import { DigitalTwinSimulator } from "@/components/features/medtech/digital-twin-simulator"
import { DeviceFleet } from "@/components/features/medtech/device-fleet"
import { PMCFStencil } from "@/components/features/medtech/dashboard/pmcf-stencil"
import { ComplianceMonitor } from "@/components/features/medtech/dashboard/compliance-monitor"
import { MissionStream } from "@/components/features/medtech/dashboard/mission-stream"
import { Microscope, Zap, Plus, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

import { PageHeader } from "@/components/atomic/page-header"

export default function MedTechEvidencePage() {
    return (
        <div className="flex flex-col h-full bg-slate-950/20">
            <div className="px-8 pt-8">
                <PageHeader 
                    title="Real World Data Lab"
                    description="Advanced Medical Device Analytics & Bio-Signal Signal Processing"
                    icon={Microscope}
                    size="compact"
                >
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 mr-4">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[9px] font-black uppercase tracking-[0.15em] border border-indigo-500/20">
                                <Zap className="h-3 w-3" />
                                MedTech Persona Active
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase tracking-[0.15em] border border-emerald-500/20">
                                <ShieldCheck className="h-3 w-3" />
                                Secure Enclave
                            </span>
                        </div>

                        <Link href="/evidence-center/studies/new">
                            <Button className="h-10 rounded-xl bg-primary text-white hover:bg-primary/90 gap-2 border-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.3)]">
                                <Plus className="h-4 w-4" />
                                <span className="text-[10px] font-black uppercase tracking-widest">New RWD Study</span>
                            </Button>
                        </Link>
                    </div>
                </PageHeader>
            </div>

            {/* Core Action Grid */}
            <div className="p-8 pt-4 pb-4">
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 min-h-[600px] h-fit">
                    <div className="xl:col-span-2 flex flex-col gap-8">
                        <SignalFluxDisplay />
                        <DigitalTwinSimulator />
                    </div>
                    <div className="xl:col-span-1">
                        <DeviceFleet />
                    </div>
                </div>
            </div>

            {/* PMCF & Regulatory Section */}
            <div className="px-8 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <PMCFStencil />
                    <ComplianceMonitor />
                    <MissionStream />
                </div>
            </div>

            {/* Background Polish */}
            <div className="fixed inset-0 pointer-events-none opacity-20 -z-10">
                <div className="absolute top-1/4 -left-1/4 w-[800px] h-[800px] bg-indigo-500/10 blur-[150px] rounded-full" />
                <div className="absolute bottom-1/4 -right-1/4 w-[800px] h-[800px] bg-emerald-500/5 blur-[150px] rounded-full" />
            </div>
        </div>
    )
}
