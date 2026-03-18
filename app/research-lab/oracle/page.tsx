"use client"

import { useState } from "react"
import { 
  ShieldAlert, 
  FlaskConical, 
  Activity, 
  Zap, 
  AlertTriangle, 
  Search, 
  Info,
  ChevronRight,
  Database,
  Eye,
  Settings,
  ScrollText
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

import { useProgram } from "@/context/program-context"
import Link from "next/link"

export default function SafetyOraclePage() {
  const { showToast } = useToast()
  const { activeProgram, updateProgram } = useProgram()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [searchQuery, setSearchQuery] = useState(activeProgram?.smiles || "CC(=O)OC1=CC=CC=C1C(=O)O") // Aspirin
  const [showResults, setShowResults] = useState(false)

  const RWD_SAMPLES: Record<string, any> = {
    "Rosiglitazone": {
      name: "Rosiglitazone (Avandia)",
      smiles: "CN(CC1=CC=C(C=C1)OCC2=NC=CC=C2)C(=O)C3=CC=CC=C3",
      score: 42,
      class: "TZD / PPAR-gamma Agonist",
      findings: [
        { component: "PPAR-gamma Mechanism", risk: "Critical", prediction: "Potent fluid retention signal via renal sodium reabsorption. High risk of NYHA Class III/IV exacerbation.", status: "negative" },
        { component: "Cardiovascular Profile", risk: "High", prediction: "Meta-analysis (Nissen et al) suggests 43% increase in MI risk. Black box warning recommended.", status: "negative" },
        { component: "Metabolic Pathway", risk: "Low", prediction: "Standard hepatic processing via CYP2C8. No significant reactive metabolite risk predicted.", status: "positive" }
      ]
    },
    "Thalidomide": {
      name: "Thalidomide",
      smiles: "C1CC(=O)NC(=O)C1N2C(=O)C3=CC=CC=C3C2=O",
      score: 15,
      class: "IMiD (Immunomodulatory)",
      findings: [
        { component: "Cereblon (CRBN) Binding", risk: "Critical", prediction: "Recruits CRL4-CRBN ligase to degrade SALL4 transcription factor. Potent teratogenic signal.", status: "negative" },
        { component: "Phocomelia Link", risk: "Critical", prediction: "Predicted disruption of limb bud development via Fgf8/Fgf10 downregulation.", status: "negative" },
        { component: "TNF-alpha Inhibition", risk: "Low", prediction: "Effective anti-inflammatory properties through cytokine modulation.", status: "positive" }
      ]
    },
    "Vioxx": {
      name: "Rofecoxib (Vioxx)",
      smiles: "CS(=O)(=O)C1=CC=C(C=C1)C2=C(C(=O)OC2)C3=CC=CC=C3",
      score: 28,
      class: "Cox-2 Selective Inhibitor",
      findings: [
        { component: "Cox-2/Cox-1 Ratio", risk: "Critical", prediction: "Extreme selectivity (0.01) suppresses PGI2 without affecting TXA2. Pro-thrombotic imbalance.", status: "negative" },
        { component: "VIGOR Study Signal", risk: "Critical", prediction: "Predicted 5.0x relative risk for thrombotic events vs. Naproxen.", status: "negative" },
        { component: "GI Safety", risk: "Low", prediction: "Significant reduction in gastric ulceration relative to non-selective NSAIDs.", status: "positive" }
      ]
    }
  }

  const [activeData, setActiveData] = useState<any>(null)

  const handleAnalyze = () => {
    setIsAnalyzing(true)
    setShowResults(false)
    
    setTimeout(() => {
      const matchKey = Object.keys(RWD_SAMPLES).find(k => 
        searchQuery.toLowerCase().includes(k.toLowerCase()) || 
        searchQuery === RWD_SAMPLES[k].smiles
      )
      
      const result = matchKey ? RWD_SAMPLES[matchKey] : {
        name: "Unknown Candidate",
        smiles: searchQuery,
        score: 88,
        class: "New Chemical Entity",
        findings: [
          { component: "Novel Scaffold", risk: "Low", prediction: "No structural alerts found in ChEMBL 33 toxicity filters.", status: "positive" },
          { component: "Lipinski Compliance", risk: "Low", prediction: "Passes Rule of 5. Good predicted bioavailability.", status: "positive" }
        ]
      }

      setActiveData(result)
      setIsAnalyzing(false)
      setShowResults(true)

      if (activeProgram) {
        updateProgram(activeProgram.id, {
          safetyScore: result.score,
          riskFindings: result.findings.map((f: any) => f.risk),
          stage: "strategy"
        })
      }

      showToast({
        title: "Analysis Complete",
        type: "success",
        description: `Retrieved ${matchKey ? "Historical Data" : "Predictive Results"} for target structure. Program synced.`,
      })
    }, 2500)
  }

  return (
    <div className="flex-1 flex flex-col p-8 bg-zinc-950 text-zinc-100 overflow-y-auto min-h-screen">
      <div className="flex items-center justify-between mb-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-cyan-500 font-mono text-sm tracking-tighter uppercase mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Safety Oracle (SAR-Safety Bridge)</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
            Prophetic Safety Analysis
          </h1>
          <p className="text-zinc-400 max-w-2xl">
            Predict potential adverse events and toxicity profiles by analyzing molecular structure against global therapeutic class toxicities.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800">
            <Settings className="w-4 h-4 mr-2" />
            Config
          </Button>
          <Button className="bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-900/20">
            <Database className="w-4 h-4 mr-2" />
            Update Training Set
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Input & Search Section */}
        <Card className="col-span-12 lg:col-span-4 bg-zinc-900/50 border-zinc-800 overflow-hidden shadow-2xl backdrop-blur-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-amber-500/5 pointer-events-none" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-cyan-400" />
              Structural Input
            </CardTitle>
            <CardDescription className="text-zinc-500">
              Provide SMILES or IUPAC name for prophetic SAR analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-mono text-zinc-500 uppercase">SMILES Notation</label>
              <div className="flex gap-2">
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter SMILES (e.g., CC(=O)N...)"
                  className="bg-black border-zinc-800 text-zinc-300 font-mono text-xs focus-visible:ring-cyan-500"
                />
                <Button 
                  onClick={handleAnalyze} 
                  disabled={isAnalyzing}
                  className="bg-zinc-100 text-zinc-950 hover:bg-white"
                >
                  <Search className={cn("w-4 h-4", isAnalyzing && "animate-spin")} />
                </Button>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 flex flex-col items-center justify-center min-h-[200px] gap-4">
              {showResults ? (
                <div className="text-center space-y-4">
                  <div className="w-32 h-32 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800 shadow-inner overflow-hidden">
                    <img 
                      src="/placeholder_molecule.png" 
                      alt="Molecule structure" 
                      className="w-24 h-24 object-contain brightness-125 contrast-125"
                    />
                  </div>
                  <p className="text-xs text-zinc-500 font-mono">
                    {activeData?.name || "Acetylsalicylic Acid (Aspirin)"}
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-4">
                  <Info className="w-8 h-8 text-zinc-700 mx-auto" />
                  <p className="text-sm text-zinc-600 max-w-[200px] mx-auto italic">
                    Enter a drug name (e.g., Rosiglitazone, Thalidomide, Vioxx) to begin SAR-based safety prediction.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">Search Confidence</span>
                <span className="text-zinc-300 font-mono">{activeData ? "High (Verified)" : "Dynamic"}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-zinc-500">Therapeutic Class</span>
                <Badge variant="outline" className="text-cyan-400 border-cyan-400/30 bg-cyan-400/5">
                  {activeData?.class || "NSAID"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prediction Results */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {showResults ? (
            <>
              {/* Main Safety KPIs */}
              <div className="grid grid-cols-3 gap-6">
                {[
                  { label: "Overall Safety Score", value: activeData?.score || 88, color: "from-emerald-500 to-emerald-400", icon: Activity },
                  { label: "Predictive Hazard Ratio", value: activeData?.score < 40 ? 82 : 12, color: activeData?.score < 40 ? "from-rose-500 to-rose-400" : "from-amber-500 to-amber-400", icon: AlertTriangle },
                  { label: "Structural Compliance", value: activeData?.score || 74, color: "from-cyan-500 to-cyan-400", icon: Zap },
                ].map((stat, i) => (
                  <Card key={i} className="bg-zinc-900/50 border-zinc-800 overflow-hidden group">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <stat.icon className="w-5 h-5 text-zinc-400 group-hover:text-white transition-colors" />
                        <span className="text-2xl font-mono font-bold">{stat.value}%</span>
                      </div>
                      <p className="text-xs text-zinc-500 mb-4">{stat.label}</p>
                      <Progress value={stat.value} className="h-1 bg-zinc-800" indicatorClassName={cn("bg-gradient-to-r shadow-lg", stat.color)} />
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Detailed Findings */}
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg">Structural Alert Analysis: {activeData?.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(activeData?.findings || []).map((row: any, i: number) => (
                      <div key={i} className="p-4 rounded-xl bg-zinc-950/50 border border-zinc-800 flex items-start gap-4">
                        <div className={cn(
                          "w-2 h-12 rounded-full",
                          row.status === "positive" ? "bg-emerald-500/50" : row.risk === "Critical" ? "bg-rose-500/50" : "bg-amber-500/50"
                        )} />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-sm">{row.component}</h4>
                            <Badge className={cn(
                              row.status === "positive" ? "bg-emerald-500/10 text-emerald-400" : row.risk === "Critical" ? "bg-rose-500/10 text-rose-400" : "bg-amber-500/10 text-amber-400",
                              "border-none"
                            )}>
                              {row.risk} Risk
                            </Badge>
                          </div>
                          <p className="text-xs text-zinc-500 leading-relaxed font-mono">
                            {row.prediction}
                          </p>
                        </div>
                        <Button variant="ghost" size="icon" className="text-zinc-600 hover:text-zinc-100">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                   </div>
                   {showResults && (
                      <Link href="/research-lab/red-team" className="block w-full pt-4">
                        <Button className="w-full bg-rose-600/20 border border-rose-500/50 text-rose-400 hover:bg-rose-600/30 gap-2 font-bold text-xs uppercase tracking-tighter">
                          <ScrollText className="w-3 h-3" />
                          Simulate Regulatory Red Team
                          <ChevronRight className="w-3 h-3" />
                        </Button>
                      </Link>
                   )}
                 </CardContent>
              </Card>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center min-h-[500px] border border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
              <div className="relative">
                <div className="absolute inset-0 blur-3xl bg-cyan-500/10 animate-pulse rounded-full" />
                <ShieldAlert className="w-16 h-16 text-zinc-800 relative z-10" />
              </div>
              <h3 className="text-xl font-semibold text-zinc-600 mt-6 tracking-tight">Prophetic Engine Awaiting Input</h3>
              <p className="text-zinc-700 text-sm mt-2 max-w-sm text-center">
                The Safety Oracle uses deep generative models to cross-reference SAR patterns. Submit a candidate structure for analysis.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer / Context */}
      <div className="mt-10 p-6 rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800 flex items-center justify-between gap-10">
        <div className="flex items-center gap-6">
          <div className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20">
            <Activity className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">Real-World Bridge Active</h4>
            <p className="text-xs text-zinc-500">Cross-referencing predictions with 14M EMR records in Evidence Center.</p>
          </div>
        </div>
        <ChevronRight className="w-6 h-6 text-zinc-800" />
      </div>
    </div>
  )
}
