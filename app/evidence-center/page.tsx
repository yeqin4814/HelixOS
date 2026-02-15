"use client"

import {
    Sparkles,
    Users,
    Pill,
    Target,
    Activity,
    Send,
    Plus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useChat } from "@/lib/hooks/use-chat"
import { PicoCard, StudyCard } from "@/components/domain/evidence-center"


export default function EvidenceCenterPage() {
    const { history, input, setInput, send } = useChat([
        {
            role: "assistant",
            content: "Welcome to the Evidence Center! I'm your AI research assistant. Tell me about the study you'd like to design, or choose a template to get started.\n\nFor example: \"Compare Ozempic vs. Wegovy for weight loss in T2D patients\""
        }
    ])

    const handleSend = () => send(input)

    return (
        <div className="flex h-full">
            {/* Main Canvas Area */}
            <div className="flex-1 p-8 overflow-auto">
                <div className="max-w-5xl mx-auto space-y-8">
                    {/* Hero Section */}
                    <div className="text-center space-y-4 mb-12">
                        <h1 className="text-3xl font-bold text-foreground">
                            Design Your Evidence Study
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Use the AI assistant or visual canvas to define your Target Trial Emulation.
                            All protocols are versioned and reproducible.
                        </p>
                    </div>

                    {/* PICO Canvas */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                                Target Trial Emulation Canvas
                            </h2>
                            <Link href="/evidence-center/studies/new">
                                <Button variant="outline" size="sm" className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    New Study
                                </Button>
                            </Link>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <PicoCard
                                icon={Users}
                                title="Population"
                                description="Define patient eligibility criteria and cohort characteristics"
                                color="blue-500"
                            />
                            <PicoCard
                                icon={Pill}
                                title="Intervention"
                                description="Specify treatment, exposure, or intervention of interest"
                                color="emerald-500"
                            />
                            <PicoCard
                                icon={Target}
                                title="Comparator"
                                description="Define control group or alternative treatment arm"
                                color="amber-500"
                            />
                            <PicoCard
                                icon={Activity}
                                title="Outcome"
                                description="Specify primary and secondary endpoints to measure"
                                color="purple-500"
                            />
                        </div>
                    </div>

                    {/* Recent Studies */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                                Recent Studies
                            </h2>
                            <Link href="/evidence-center/studies" className="text-xs text-primary hover:underline">
                                View All →
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <StudyCard
                                title="GLP-1 Comparative Effectiveness in T2D"
                                status="active"
                                phase="Cohort Definition"
                                updated="2 hours ago"
                            />
                            <StudyCard
                                title="SGLT2i Cardiovascular Outcomes"
                                status="review"
                                phase="Pending Approval"
                                updated="1 day ago"
                            />
                            <StudyCard
                                title="Biologic Switch Patterns in RA"
                                status="draft"
                                phase="Protocol Design"
                                updated="3 days ago"
                            />
                            <StudyCard
                                title="Oncology LoT Progression Analysis"
                                status="active"
                                phase="Analysis Running"
                                updated="5 hours ago"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Chat Sidebar */}
            <div className="w-96 border-l border-border bg-muted/30 flex flex-col">
                {/* Chat Header */}
                <div className="p-4 border-b border-border bg-card">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-foreground">Orchestrator Agent</h3>
                            <p className="text-xs text-muted-foreground">Study Design Co-Pilot</p>
                        </div>
                    </div>
                </div>

                {/* Chat Input moved to top */}
                <div className="p-4 border-b border-border bg-card">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            placeholder="Describe your study..."
                            className="flex-1 h-10 px-4 rounded-full border border-input bg-background text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                        <Button
                            size="icon"
                            onClick={handleSend}
                            disabled={!input.trim()}
                            className="rounded-full"
                        >
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center mt-2">
                        Agent-Drafted, Human-Verified
                    </p>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-auto p-4 space-y-4">
                    {history.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${msg.role === "user"
                                ? "bg-primary text-primary-foreground rounded-tr-sm"
                                : "bg-card border border-border rounded-tl-sm"
                                }`}>
                                <p className="whitespace-pre-wrap">{msg.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
