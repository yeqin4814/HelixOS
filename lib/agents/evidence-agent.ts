export interface AgentMessage {
  id: string;
  role: 'agent' | 'user';
  content: string;
  timestamp: Date;
  status?: 'thinking' | 'done';
  metadata?: any;
}

interface EvidenceAgentContext {
  therapeuticArea: string;
  product: string;
}

function isYeztugoContext(query: string, context?: EvidenceAgentContext) {
  const q = query.toLowerCase();
  const product = context?.product?.toLowerCase() ?? "";
  return q.includes("yeztugo") || q.includes("lenacapavir") || product.includes("yeztugo") || product.includes("lenacapavir");
}

export class EvidenceAgentService {
  async getResponse(query: string, context?: EvidenceAgentContext): Promise<string> {
    const q = query.toLowerCase();
    const productLabel = context?.product ?? "the selected product";
    const taLabel = context?.therapeuticArea ?? "the selected therapeutic area";
    const isYeztugo = isYeztugoContext(query, context);

    if (isYeztugo && (q.includes('finding') || q.includes('scientific'))) {
      return `I mapped Scientific Findings for ${productLabel} in ${taLabel} from the current evidence vault:
1. Long-acting prevention persistence is strongest when follow-up cadence is protocolized at point of care.
2. Breakthrough-event documentation quality is the biggest determinant of resistance signal interpretability.
3. Implementation outcomes diverge by delivery model (clinic vs community/mobile), creating evidence heterogeneity.

Would you like me to convert these into a structured findings memo or attach them to your IEP synthesis view?`;
    }

    if (isYeztugo && (q.includes('gap') || q.includes('linkage') || q.includes('design'))) {
      return `Gap Analysis for ${productLabel}:

Current focus: long-acting prevention deployment.
Primary evidence gaps:
1. Persistence and re-engagement outcomes by care setting are underpowered.
2. Sentinel thresholds for resistance surveillance are not harmonized across partners.
3. Equity-sensitive implementation evidence is fragmented and not yet synthesis-ready.

Recommended next step: prioritize a cross-setting persistence study concept plus a resistance surveillance trigger framework.`;
    }

    if (isYeztugo && (q.includes('medical intelligence') || q.includes('intelligence'))) {
      return `Medical Intelligence Brief for ${productLabel}:
- Signal theme: field narrative is moving from efficacy confidence to implementation precision.
- High-priority signals: visit cadence failure points, missed-dose recovery pathways, and early resistance detection readiness.
- Actionable synthesis: align MSL/KOL observations into an IEP addendum on persistence endpoints and surveillance governance.

I can generate the next draft in a regulator-ready format if you want.`;
    }
    
    if (q.includes('finding') || q.includes('scientific')) {
      return `I’ve analyzed your research vault. In the "Oncology RWE" notebook, I found 3 key findings regarding Daratumumab efficacy in stage IV patients:
1. Improved PFS by 15% in triplet therapy cohorts.
2. Higher response rates in patients with CD38+ expression.
3. Manageable safety profile in elderly populations.

Should I import these into your study PICO or generate a draft findings report?`;
    }
    
    if (q.includes('linkage') || q.includes('design') || q.includes('gap')) {
      return `Analysis of Linkage: Study Design vs. Evidence Gap
      
Current Study Design: Targeting "Multi-refractory MM" with a focus on Phase 01 escalation.
Evidence Gap: Your vault shows a significant lack of data regarding long-term cardiovascular outcomes for this specific dosage.

Rationale for Linkage:
The recent findings in Section 4.2 of your "Cardio-Oncology" vault suggest that the gap in CV data could be a regulatory hurdle. I recommend iterating on your research questions to include an exploratory endpoint for baseline cardiac markers.`;
    }

    if (q.includes('question') || q.includes('iterate')) {
      return `Iterating on Research Questions… Based on the Knowledge Vault:

1. Revised Primary: "How does treatment X impact PFS in patients with pre-existing renal impairment compared to standard SoC?"
2. New Secondary: "What is the correlation between CD38 expression levels and overall response rate in the real-world setting?"

Would you like to promote any of these to your Study Canvas?`;
    }

    if (q.includes('report') || q.includes('update')) {
      return `Task initiated. I am synthesizing the latest 5 evidence nodes from the vault into a "Study Design Rationale" document. This will be ready in the Evidence Center workspace shortly.`;
    }

    return `I’m analyzing your request for ${productLabel} in ${taLabel} against the Research Notebook. I can help you with: 
1. Finding latest scientific findings from the vault.
2. Explaining linkage between study design and evidence gaps.
3. Iterating on research questions based on notebook intel.
4. Carrying out retrieval, update, and reporting tasks.`;
  }

  async loadContext() {
    return [];
  }
}

export const evidenceAgent = new EvidenceAgentService();
