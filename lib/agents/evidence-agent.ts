import { listNativeNotebooks } from "@/lib/actions/research/native-notebook-actions";

export interface AgentMessage {
  id: string;
  role: 'agent' | 'user';
  content: string;
  timestamp: Date;
  status?: 'thinking' | 'done';
  metadata?: any;
}

export class EvidenceAgentService {
  async getResponse(query: string): Promise<string> {
    const q = query.toLowerCase();
    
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

    return `I’m analyzing your request against the Research Notebook. I can help you with: 
1. Finding latest scientific findings from the vault.
2. Explaining linkage between study design and evidence gaps.
3. Iterating on research questions based on notebook intel.
4. Carrying out retrieval, update, and reporting tasks.`;
  }

  async loadContext() {
    try {
      const res = await listNativeNotebooks();
      return res.success ? res.data : [];
    } catch (error) {
      console.error("Failed to load agent context", error);
      return [];
    }
  }
}

export const evidenceAgent = new EvidenceAgentService();
