import { NexusProvider } from "./nexus-provider";

export interface EvidenceItem {
    id: string;
    title: string;
    description: string;
    source: string;
    relevance: number;
    type: "evidence" | "trials" | "academic" | "status";
}

export interface IDiscoveryStrategy {
    execute(nexus: NexusProvider, query: string): Promise<EvidenceItem[]>;
}

export class PubMedStrategy implements IDiscoveryStrategy {
    async execute(nexus: NexusProvider, query: string): Promise<EvidenceItem[]> {
        const response = await nexus.callMedicalTool('search-pubmed', { query, limit: 10 }).catch(() => null);
        return this.parseResponse(response, "PubMed / Cochrane", "evidence");
    }

    private parseResponse(response: any, source: string, type: "evidence"): EvidenceItem[] {
        const content = response?.result?.content || response?.content;
        const str = String(content?.[0]?.text || content || "");
        if (!str || str.length < 50 || str.toLowerCase().includes("no results found")) return [];

        const segments = str.split(/\n(?=\d+\.\s+\*\*)/g);
        if (segments.length <= 1) {
            return [{
                id: `${type}-main`,
                title: `Synthesized ${source} Intelligence`,
                description: str,
                relevance: 0.95,
                type,
                source
            }];
        }

        return segments.map((seg, i) => {
            const titleMatch = seg.match(/\*\*(.*?)\*\*/);
            const title = titleMatch ? titleMatch[1] : `Finding ${i + 1}`;
            const cleanedDescription = seg.replace(/^\d+\.\s+\*\*.*?\*\*\s*/, "").trim();
            return {
                id: `ext-${type}-${i}`,
                title: title.length > 100 ? title.substring(0, 100) + '...' : title,
                description: cleanedDescription || seg,
                relevance: 0.98 - (i * 0.03),
                type,
                source
            };
        });
    }
}

export class ClinicalTrialsStrategy implements IDiscoveryStrategy {
    async execute(nexus: NexusProvider, query: string): Promise<EvidenceItem[]> {
        const response = await nexus.callMedicalTool('search-clinical-trials', { query, limit: 10 }).catch(() => null);
        return this.parseResponse(response, "ClinicalTrials.gov", "trials");
    }

    private parseResponse(response: any, source: string, type: "trials"): EvidenceItem[] {
        const content = response?.result?.content || response?.content;
        const str = String(content?.[0]?.text || content || "");
        if (!str || str.length < 50 || str.toLowerCase().includes("no results found")) return [];

        const segments = str.split(/\n(?=\d+\.\s+\*\*)/g);
        if (segments.length <= 1) {
            return [{
                id: `${type}-main`,
                title: `Active Clinical Landscape`,
                description: str,
                relevance: 0.92,
                type,
                source
            }];
        }

        return segments.map((seg, i) => {
            const titleMatch = seg.match(/\*\*(.*?)\*\*/);
            const title = titleMatch ? titleMatch[1] : `Trial Signal ${i + 1}`;
            const cleanedDescription = seg.replace(/^\d+\.\s+\*\*.*?\*\*\s*/, "").trim();
            return {
                id: `ext-${type}-${i}`,
                title: title.length > 100 ? title.substring(0, 100) + '...' : title,
                description: cleanedDescription || seg,
                relevance: 0.95 - (i * 0.04),
                type,
                source
            };
        });
    }
}

export class ScholarStrategy implements IDiscoveryStrategy {
    async execute(nexus: NexusProvider, query: string): Promise<EvidenceItem[]> {
        const response = await nexus.callMedicalTool('search-google-scholar', { query, limit: 10 }).catch(() => null);
        return this.parseResponse(response, "Google Scholar", "academic");
    }

    private parseResponse(response: any, source: string, type: "academic"): EvidenceItem[] {
        const content = response?.result?.content || response?.content;
        const str = String(content?.[0]?.text || content || "");
        if (!str || str.length < 50 || str.toLowerCase().includes("no results found")) return [];

        const segments = str.split(/\n(?=\d+\.\s+\*\*)/g);
        if (segments.length <= 1) {
            return [{
                id: `${type}-main`,
                title: `Global Scholarly Insights`,
                description: str,
                relevance: 0.88,
                type,
                source
            }];
        }

        return segments.map((seg, i) => {
            const titleMatch = seg.match(/\*\*(.*?)\*\*/);
            const title = titleMatch ? titleMatch[1] : `Publication ${i + 1}`;
            const cleanedDescription = seg.replace(/^\d+\.\s+\*\*.*?\*\*\s*/, "").trim();
            return {
                id: `ext-${type}-${i}`,
                title: title.length > 100 ? title.substring(0, 100) + '...' : title,
                description: cleanedDescription || seg,
                relevance: 0.90 - (i * 0.05),
                type,
                source
            };
        });
    }
}

export class DiscoveryDirector {
    private strategies: IDiscoveryStrategy[] = [
        new PubMedStrategy(),
        new ClinicalTrialsStrategy(),
        new ScholarStrategy()
    ];

    async discover(nexus: NexusProvider, query: string): Promise<EvidenceItem[]> {
        const results = await Promise.all(
            this.strategies.map(s => s.execute(nexus, query))
        );
        return results.flat();
    }
}
