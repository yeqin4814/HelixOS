"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/atomic/card"
import { Badge } from "@/components/atomic/badge"
import { Button } from "@/components/atomic/button"
import { Input } from "@/components/atomic/input"
import { Separator } from "@/components/atomic/separator"
import { 
    LayoutDashboard, 
    Layers, 
    ShieldCheck, 
    Zap, 
    Search, 
    Plus, 
    ArrowUpRight,
    Activity,
    Database,
    Binary,
    Lock,
    Loader2,
    Calendar
} from "lucide-react"
import { cn } from "@/lib/utils"
import { DataProduct } from "@/lib/types/marketplace"
import { useFeedback } from "@/lib/hooks/use-feedback"
import { InlineStatus } from "@/components/atomic/inline-status"

const stats = [
    { label: "Data Products", value: "12", sub: "+2 this month", icon: Layers, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Certified Assets", value: "48", sub: "92% Compliance", icon: ShieldCheck, color: "text-success", bg: "bg-success/10" },
    { label: "Active Consumers", value: "142", sub: "+12% Growth", icon: Activity, color: "text-warning", bg: "bg-warning/10" },
    { label: "Marketplace Value", value: "$1.2M", sub: "Annual Run-rate", icon: Zap, color: "text-primary", bg: "bg-primary/20" },
]

/**
 * High-fidelity empty state for the management persona.
 * Uses ghost outlines and scanning animations to represent the 'primed' registry.
 */
function ProductSilhouette({ onLaunch }: { onLaunch: () => void }) {
    return (
        <div className="relative w-full p-12 flex flex-col items-center justify-center border-2 border-dashed border-border/40 rounded-[40px] bg-muted/5 min-h-[400px] overflow-hidden group">
            {/* Background Ghosts for Depth */}
            <div className="absolute inset-x-8 top-8 space-y-4 pointer-events-none opacity-[0.03] select-none scale-95 blur-[1px]">
                {[1, 2].map(i => (
                    <div key={i} className="h-20 w-full rounded-[24px] bg-foreground" />
                ))}
            </div>
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-sm">
                <div className="h-24 w-24 rounded-[32px] bg-primary/5 border border-primary/10 flex items-center justify-center text-primary/20 mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-700 shadow-inner">
                    <Database className="h-12 w-12 animate-pulse-subtle" />
                </div>
                <h3 className="text-2xl font-heading font-black text-foreground/40 tracking-tight mb-2 uppercase italic">Registry Prima</h3>
                <p className="text-sm font-medium text-muted-foreground/60 leading-relaxed">
                    The enterprise data product ecosystem is primed. Synthesize your first high-fidelity data asset to begin orchestration.
                </p>
                <div className="mt-10">
                    <Button 
                        variant="outline" 
                        onClick={onLaunch} 
                        className="bg-background border-border/50 text-foreground font-black uppercase text-[10px] tracking-[0.2em] px-8 h-12 rounded-2xl hover:bg-muted transition-all active:scale-95 shadow-sm"
                    >
                        Launch Builder Agent
                    </Button>
                </div>
            </div>

            {/* Aesthetic Scanning Beam */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[40px]">
                <div className="absolute top-0 left-0 w-[400px] h-full bg-gradient-to-r from-transparent via-primary/5 to-transparent -skew-x-[30deg] animate-beam opacity-50" />
            </div>
        </div>
    )
}

export function ManagementDashboard({ onLaunchBuilder }: { onLaunchBuilder: () => void }) {
    const feedback = useFeedback()
    const [searchQuery, setSearchQuery] = useState("")
    const [products, setProducts] = useState<DataProduct[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/marketplace/products')
            const data = await res.json()
            setProducts(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Management error:", error)
            feedback.setError("Failed to connect to the persistent data product registry.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            <InlineStatus feedback={feedback.feedback} />
            {/* Header / Stats Overlay */}
            <div className="flex flex-col xl:flex-row items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-5">
                    <div className="h-14 w-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 border border-primary-foreground/20">
                        <LayoutDashboard className="h-7 w-7" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/10 shadow-sm">Management Persona</span>
                        </div>
                        <h2 className="text-4xl font-heading font-black text-foreground tracking-tighter">Control <span className="text-muted-foreground font-light italic">Center</span></h2>
                        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mt-1">Enterprise Data Governance & Lifecycle Orchestration</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="h-10 px-4 rounded-xl border-border/50 bg-background/50 font-bold text-xs">
                        <Activity className="h-3 w-3 mr-2 text-success animate-pulse" />
                        Live Monitoring Active
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <Card className="border-border/50 bg-background/50 glass shadow-sm overflow-hidden group">
                            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                    {stat.label}
                                </CardTitle>
                                <div className={cn("p-2 rounded-xl transition-transform group-hover:scale-110", stat.bg, stat.color)}>
                                    <stat.icon className="h-4 w-4" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-black font-heading tracking-tight">{stat.value}</div>
                                <p className="text-[10px] text-muted-foreground/70 font-medium mt-1">{stat.sub}</p>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Discovery / Product List */}
                <Card className="lg:col-span-2 border-border/50 bg-background/50 glass shadow-xl overflow-hidden rounded-[32px]">
                    <CardHeader className="p-8 pb-4">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <CardTitle className="text-2xl font-black font-heading text-foreground">Data Product Registry</CardTitle>
                                <CardDescription className="text-sm font-medium mt-1">Manage the lifecycle and governance of your enterprise data products.</CardDescription>
                            </div>
                            <Button 
                                onClick={onLaunchBuilder}
                                className="bg-primary text-white font-bold h-11 px-6 rounded-2xl shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Create Product
                            </Button>
                        </div>
                        
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <Input 
                                placeholder="Search with natural language (e.g. 'Show me clinical products with high quality scores')"
                                className="pl-12 h-14 bg-muted/30 border-border group-focus-within:border-primary/50 rounded-2xl font-medium text-sm transition-all shadow-inner"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </CardHeader>

                    <CardContent className="p-8 pt-4">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center p-24 gap-4 opacity-50">
                                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                                <p className="text-xs font-bold uppercase tracking-widest">Hydrating Management Hub...</p>
                            </div>
                        ) : products.length > 0 ? (
                            <div className="space-y-4">
                                {products.map((product) => (
                                    <div 
                                        key={product.id}
                                        className="group flex flex-col md:flex-row md:items-center justify-between p-5 rounded-[28px] border border-border/40 bg-background/30 hover:bg-muted/40 hover:border-primary/20 transition-all cursor-pointer shadow-sm hover:shadow-premium"
                                    >
                                        <div className="flex items-center gap-5 truncate">
                                            <div className={cn(
                                                "h-16 w-16 rounded-[22px] flex items-center justify-center border transition-all duration-500 group-hover:rotate-3 group-hover:scale-105",
                                                product.tier === 'Platinum' ? "bg-indigo-500/5 border-indigo-500/20 text-indigo-500 shadow-inner" : 
                                                product.tier === 'Gold' ? "bg-warning/5 border-warning/20 text-warning shadow-inner" :
                                                "bg-primary/5 border-primary/10 text-primary shadow-inner"
                                            )}>
                                                <Database className="h-7 w-7" />
                                            </div>
                                            <div className="flex flex-col truncate">
                                                <div className="flex items-center gap-3">
                                                    <h4 className="font-bold text-lg font-heading text-foreground truncate group-hover:text-primary transition-colors">{product.title}</h4>
                                                    <Badge variant="outline" className="bg-muted/50 text-[10px] uppercase font-black tracking-widest px-2 py-0 h-5 border-border shrink-0">
                                                        {product.domain}
                                                    </Badge>
                                                </div>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <span className="text-[11px] font-bold text-muted-foreground/60 flex items-center gap-1 shrink-0 uppercase tracking-wider">
                                                        <Binary className="h-3 w-3" /> {product.id}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-muted-foreground/60 flex items-center gap-1 shrink-0 uppercase tracking-wider">
                                                        <Calendar className="h-3 w-3" /> {product.lastUpdated}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 mt-4 md:mt-0">
                                            <div className="flex flex-col items-end w-28">
                                                <Badge className={cn(
                                                    "font-black text-[10px] uppercase tracking-tighter rounded-lg h-6 px-3 border-hidden",
                                                    product.accessStatus === 'Approved' ? "bg-success/10 text-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.15)]" : 
                                                    product.accessStatus === 'Draft' ? "bg-muted text-muted-foreground/60" :
                                                    "bg-warning/10 text-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.15)]"
                                                )}>
                                                    {product.accessStatus}
                                                </Badge>
                                                <span className="text-[9px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] mt-1.5">
                                                    {product.tier} Tier
                                                </span>
                                            </div>
                                            <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
                                                <ArrowUpRight className="h-5 w-5 opacity-40 group-hover:opacity-100" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <ProductSilhouette onLaunch={onLaunchBuilder} />
                        )}
                    </CardContent>
                </Card>

                {/* Sidebar: Agent Actions / Governance */}
                <div className="space-y-6">
                    <Card className="border-border/50 bg-background/50 glass shadow-sm rounded-[32px] overflow-hidden">
                        <CardHeader className="p-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <CardTitle className="text-xl font-black font-heading">Agentic Governance</CardTitle>
                                    <p className="text-xs font-medium text-muted-foreground">Active monitoring enabled</p>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 pt-0 space-y-4">
                            <div className="p-4 rounded-2xl bg-muted/30 border border-border/40 space-y-3 shadow-inner">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Recent Action</span>
                                    <span className="text-[9px] font-medium text-muted-foreground">Live Tracking</span>
                                </div>
                                <p className="text-xs font-medium text-foreground leading-relaxed">
                                    <span className="font-bold text-primary">Guardian Agent</span> is verifying the HIPAA compliance trail for all clinical domain assets.
                                </p>
                                <Button variant="link" className="p-0 h-4 text-[10px] font-bold uppercase tracking-widest text-primary">View Report</Button>
                            </div>

                            <Separator className="bg-border/40" />

                            <div className="space-y-3">
                                <h5 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Approval Pipeline</h5>
                                {[
                                    { user: "Dr. Aris", product: "Oncology EHR", status: "Pending" },
                                    { user: "Sarah K.", product: "Claims Hub", status: "Escalated" }
                                ].map((req, i) => (
                                    <div key={i} className="flex items-center justify-between text-xs p-2 rounded-xl hover:bg-muted/30 transition-colors cursor-pointer border border-transparent hover:border-border">
                                        <div className="flex items-center gap-2 truncate">
                                            <div className="h-2 w-2 rounded-full bg-warning animate-pulse shrink-0" />
                                            <span className="font-bold truncate">{req.user}</span>
                                        </div>
                                        <span className="text-muted-foreground italic truncate max-w-[80px]">{req.product}</span>
                                        <ArrowUpRight className="h-3 w-3 text-muted-foreground/30" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-primary/5 glass shadow-xl rounded-[32px] overflow-hidden border-primary/20 group/command relative">
                        {/* Subtle scan-line and glow for active agent persona */}
                        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover/command:opacity-100 transition-opacity" />
                        
                        <CardContent className="p-7 flex flex-col gap-5">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-primary/10">
                                    <Zap className="h-4 w-4 text-primary animate-pulse" />
                                </div>
                                <h5 className="font-bold text-primary text-[10px] uppercase tracking-[0.2em] italic">Management Command</h5>
                            </div>
                            <div className="p-4 rounded-2xl bg-background/40 border border-primary/5 shadow-inner backdrop-blur-md">
                                <p className="text-xs font-medium text-foreground/70 italic leading-relaxed">
                                    &quot;Audit all <span className="text-indigo-500 font-black uppercase">Platinum</span> clinical assets for HIPAA certification status.&quot;
                                </p>
                            </div>
                            <Button className="w-full bg-primary text-white font-black h-12 rounded-2xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all border border-white/10 uppercase text-[10px] tracking-widest">
                                Run Agentic Sequence
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
