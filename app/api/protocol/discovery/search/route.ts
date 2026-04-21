import { NextRequest, NextResponse } from 'next/server';
import { pubmedSearch, fetchPubMedDetails } from '@/packages/core/agents/src/tools/pubmed';
// import { searchClinicalTrials } from '@/packages/core/agents/src/tools/clinical-trials';
const searchClinicalTrials = { execute: async() => ({ studies: [] }) };
import { logger } from '@/packages/core/agents/src/voltagent-config';

export async function POST(req: NextRequest) {
    try {
        const { query } = await req.json();

        if (!query) {
            return NextResponse.json({ error: 'Query is required' }, { status: 400 });
        }

        logger.info(`[DISCOVERY FAST] Searching for: ${query}`);

        // Parallelize PubMed (Search + Details) and ClinicalTrials.gov
        const [pubmedDetailedResults, ctgovResult] = await Promise.allSettled([
            (async () => {
                const searchRes = await (pubmedSearch as any).execute({ query, maxResults: 10 });
                if (searchRes && searchRes.pmids && searchRes.pmids.length > 0) {
                    return await (fetchPubMedDetails as any).execute({ pmids: searchRes.pmids });
                }
                return { papers: [] };
            })(),
            (searchClinicalTrials as any).execute({ query, pageSize: 10 })
        ]);

        const results: any[] = [];

        // Map PubMed results
        if (pubmedDetailedResults.status === 'fulfilled') {
            const val = pubmedDetailedResults.value as any;
            if (val && val.papers) {
                val.papers.forEach((paper: any) => {
                    results.push({
                        id: `pmid-${paper.pmid}`,
                        title: paper.title,
                        source: 'PubMed',
                        url: `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`,
                        relevance: 0.85,
                        snippet: `Journal: ${paper.journal} | Date: ${paper.pubDate} | Authors: ${paper.authors?.slice(0, 3).join(', ')}...`,
                        type: 'external',
                        tier: paper.journal.toLowerCase().includes('meta') ? 'Level 1: Meta-Analysis' : 'Level 2: Clinical Evidence'
                    });
                });
            }
        }

        // Map ClinicalTrials.gov results
        if (ctgovResult.status === 'fulfilled') {
            const val = ctgovResult.value as any;
            if (val && val.studies) {
                val.studies.forEach((study: any) => {
                    results.push({
                        id: `nct-${study.nctId}`,
                        title: study.title,
                        source: 'ClinicalTrials.gov',
                        url: `https://clinicaltrials.gov/study/${study.nctId}`,
                        relevance: 0.80,
                        snippet: `Status: ${study.status} | Phase: ${study.phase} | Interventions: ${study.interventions?.join(', ')}`,
                        type: 'external',
                        tier: study.phase.includes('3') ? 'Level 1: Phase III Trial' : 'Level 2: Trial/Study'
                    });
                });
            }
        }

        // Sort by basic relevance
        const sortedResults = results.sort((a, b) => b.relevance - a.relevance);

        return NextResponse.json({
            results: sortedResults,
            summary: `Discovered ${results.length} studies from PubMed and ClinicalTrials.gov.`
        });

    } catch (error: any) {
        logger.error(`[DISCOVERY ERROR] ${error.message}`);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
