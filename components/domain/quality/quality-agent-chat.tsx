"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Bot, User, Sparkles, Activity, AlertTriangle, CheckCircle2, X } from "lucide-react"
import { chatWithQualityAgent } from "@/lib/actions/quality-actions"
import { ModelMessage as CoreMessage } from "ai"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ReasoningTrace } from "../semantic/ReasoningTrace"
import type { QualityKPIs, ProcessGap } from "@/lib/agents/quality-agent"
import { cn } from "@/lib/utils"

// --- Typed chat message (eliminates `as any` casts) ---

interface CriticalIssue {
    id: string
    description: string
    criticality: string
    addressedBy: string
    owner: string
    impact: string
}

interface ToolCall {
    toolName: string
    args: any
}

interface ChatMessage {
    role: "user" | "assistant"
    content: string
    data?: QualityKPIs | CriticalIssue[] | ProcessGap[]
    state?: { toolCalls?: any[] }
}

// --- Helper Components for Tool Outputs ---

function KPIView({ data }: { data: QualityKPIs | undefined }) {
    if (!data) return null
    return (
        <div className="grid grid-cols-2 gap-2 mt-2">
            <div className="bg-card p-2 rounded border text-center">
                <div className="text-xs text-muted-foreground">Avg Score</div>
                <div className="font-bold text-lg text-emerald-600">{data.avgScore}%</div>
            </div>
            <div className="bg-card p-2 rounded border text-center">
                <div className="text-xs text-muted-foreground">Critical Issues</div>
                <div className="font-bold text-lg text-destructive">{data.criticalIssuesCount}</div>
            </div>
        </div>
    )
}

function IssuesList({ data }: { data: CriticalIssue[] | undefined }) {
    if (!data || data.length === 0) return <div className="text-sm text-muted-foreground">No issues found.</div>
    return (
        <div className="space-y-2 mt-2">
            {data.map((issue, i) => (
                <div key={i} className="bg-card p-2 rounded border text-xs flex flex-col gap-1">
                    <div className="flex justify-between font-semibold">
                        <span>{issue.id}</span>
                        <Badge variant={issue.criticality === 'Critical' ? 'destructive' : 'outline'} className="text-[10px] h-4">
                            {issue.criticality}
                        </Badge>
                    </div>
                    <div>{issue.description}</div>
                </div>
            ))}
        </div>
    )
}

function ProcessGapsList({ data }: { data: ProcessGap[] | undefined }) {
    if (!data || data.length === 0) return <div className="text-sm text-muted-foreground">No gaps identified.</div>
    return (
        <div className="space-y-2 mt-2">
            {data.map((gap, i) => (
                <div key={i} className="bg-card p-2 rounded border text-xs flex flex-col gap-1">
                    <div className="font-semibold text-amber-600 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> {gap.name}
                    </div>
                    <div>{gap.description}</div>
                    <div className="flex gap-2 text-[10px] text-muted-foreground mt-1">
                        <span>Severity: {gap.severity}</span>
                    </div>
                </div>
            ))}
        </div>
    )
}

// --- Main Chat Component ---

export function QualityAgentChat() {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: "assistant", content: "Hello, I'm the Quality Agent. I can help monitoring KPIs, identifying process gaps, or triggering quality checks." }
    ])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)
    const isFirstRender = useRef(true)

    useEffect(() => {
        // Skip scrolling on initial load (when only the greeting is present)
        // or during the very first render cycle.
        if (isFirstRender.current || messages.length <= 1) {
            isFirstRender.current = false
            return
        }
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" })
        }
    }, [messages])

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault()
        if (!input.trim() || isLoading) return

        const userMsg: ChatMessage = { role: "user", content: input }
        setMessages(prev => [...prev, userMsg])
        setInput("")
        setIsLoading(true)

        try {
            const response = await chatWithQualityAgent([...messages, userMsg as CoreMessage]);

            // Handle Tool Calls visualization (simplified)
            // In a streaming setup, we'd render partials. Here we just show the final result.
            // But we can manually inject "tool result" messages for UI if we want rich cards.

            const newMessages = [...messages, userMsg]

            if (response.toolResults && response.toolResults.length > 0) {
                response.toolResults?.forEach((toolResult) => {
                    // We construct a 'fake' assistant message to hold the UI component for the tool result
                    // or we allow the final text response to summarize it. 
                    // Ideally, we'd have a message type that supports 'component' rendering.
                    // For now, we will rely on the `text` response.
                    // BUT, to show "Cards", let's append a special UI-only message or handle it in rendering.
                })
                // Actually, let's just push the assistant text response, 
                // and if we want to show cards, we can modify the message structure to support attachments.
                // For MVP: simple text response + standard text formatting from the agent is easiest.
                // HOWEVER, user asked for "show top Quality issues...". Agent should output text.
            }

            setMessages(prev => [...prev, {
                role: "assistant",
                content: response.text ?? "",
                state: { toolCalls: response.toolCalls }
            }])

            // If tools returned data, we could append a separate "data" message for rendering cards.
            // Let's hack it for MVP: check tool calls and append a "data visualization" message.
            if (response.toolResults && response.toolResults.length > 0) {
                for (const tr of response.toolResults) {
                    const toolResult = tr as any;
                    if (toolResult.toolName === 'getQualityKPIs') {
                        setMessages(prev => [...prev, { role: "assistant", content: "DATA_VIS:KPI", data: toolResult.result as QualityKPIs }])
                    } else if (toolResult.toolName === 'getTopIssues') {
                        setMessages(prev => [...prev, { role: "assistant", content: "DATA_VIS:ISSUES", data: toolResult.result as CriticalIssue[] }])
                    } else if (toolResult.toolName === 'getProcessGaps') {
                        setMessages(prev => [...prev, { role: "assistant", content: "DATA_VIS:GAPS", data: toolResult.result as ProcessGap[] }])
                    }
                }
            }

        } catch (error) {
            console.error(error)
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I had trouble connecting to the quality engine." }])
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card className="flex flex-col h-[600px] w-full border-border bg-card shadow-sm">
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm">Quality Agent</h3>
                        <p className="text-[10px] text-muted-foreground">Active Monitoring</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-foreground"
                        onClick={() => setMessages([{ role: "assistant", content: "Hello, I'm the Quality Agent. I can help monitoring KPIs, identifying process gaps, or triggering quality checks." }])}
                        title="Clear Chat"
                    >
                        <X className="h-3 w-3" />
                    </Button>
                    <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-200">
                        Online
                    </Badge>
                </div>
            </div>

            <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                    {messages.map((m, i) => (
                        <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {m.role === 'assistant' && (
                                <Avatar className="h-8 w-8 mt-1 border border-border">
                                    <AvatarImage src="/bot-avatar.png" />
                                    <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                                </Avatar>
                            )}

                            <div
                                className={cn(
                                    "max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm",
                                    m.role === "user"
                                        ? "bg-primary text-primary-foreground ml-auto rounded-tr-none"
                                        : "bg-muted border border-border mr-auto rounded-tl-none text-foreground"
                                )}
                            >
                                {/* Handle Text Content */}
                                {m.content.toString().startsWith("DATA_VIS:")
                                    ? null // Don't show text for data vis messages
                                    : <div className="whitespace-pre-wrap">{m.content as string}</div>
                                }

                                {/* Reasoning Trace */}
                                {m.role === 'assistant' && m.state?.toolCalls && (
                                    <ReasoningTrace toolCalls={m.state.toolCalls} />
                                )}

                                {/* Handle Data Visualizations */}
                                {m.content === "DATA_VIS:KPI" && <KPIView data={m.data as QualityKPIs} />}
                                {m.content === "DATA_VIS:ISSUES" && <IssuesList data={m.data as CriticalIssue[]} />}
                                {m.content === "DATA_VIS:GAPS" && <ProcessGapsList data={m.data as ProcessGap[]} />}
                            </div>

                            {m.role === 'user' && (
                                <Avatar className="h-8 w-8 mt-1">
                                    <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex gap-3">
                            <Avatar className="h-8 w-8 mt-1 border border-border">
                                <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                            </Avatar>
                            <div className="bg-muted/50 border border-border rounded-lg p-3 text-sm flex items-center gap-2">
                                <span className="animate-pulse">Thinking…</span>
                            </div>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            <div className="p-4 border-t border-border bg-card">
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleSubmit(e)
                    }}
                    className="relative flex items-center gap-2"
                >
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about data quality issues…"
                        className="pr-12 py-6 rounded-2xl bg-muted/10 border-border focus-visible:ring-primary h-12"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-1.5 h-9 w-9 rounded-xl bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-md group"
                    >
                        <Send className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Button>
                </form>
            </div>
        </Card>
    )
}
