import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { fetchPubMedDetails } from '@/packages/core/agents/src/tools/pubmed';

const PUBMED_ESEARCH = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi';

interface PubMedSearchResult {
  productId: string;
  eventId: string;
  eventName: string;
  pubmedCount: number;
  sampleIds: string[];
  confidence: number;
  summary: string;
  sampleLinks: Array<{
    pubmedId: string;
    title: string;
    journal?: string;
    publicationDate?: string;
    url: string;
  }>;
  followUpSteps: string[];
}

/**
 * GET /api/safety/pubmed-scan?productId=<id>&startDate=<ISO>&endDate=<ISO>
 *
 * Queries NCBI PubMed for literature signals (drug + adverse event co-occurrence).
 * Returns a list of results ready to be surfaced as literature evidence in the Review tab.
 */
export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin']);
  if ('response' in authResult) return authResult.response;

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  if (!productId) {
    return NextResponse.json({ error: 'productId is required' }, { status: 400 });
  }

  const config = await safetyConfigService.getConfigOverview().catch(() => null);
  if (!config) {
    return NextResponse.json({ error: 'Failed to load safety config' }, { status: 500 });
  }

  const product = config.products.find((p) => p.id === productId);
  if (!product) {
    return NextResponse.json({ error: `Product ${productId} not found in monitored products` }, { status: 404 });
  }

  const activeRules = config.rules.filter((rule) => rule.productId === productId && rule.active);
  const monitoredEvents = config.events
    .filter((event) => event.status === 'active' && activeRules.some((rule) => rule.eventId === event.id))
    .slice(0, 8);

  if (activeRules.length === 0 || monitoredEvents.length === 0) {
    return NextResponse.json({
      productName: product.name,
      drugTerm: product.activeIngredient || product.name,
      results: [],
      scannedEventCount: 0,
      matchedEventCount: 0,
      warning: 'No active monitored events configured. Add Safety events before running a literature scan.',
    });
  }

  const drugTerm = product.activeIngredient || product.name;

  // Build date filter for PubMed (YYYY/MM/DD format)
  let dateParams = '';
  if (startDate && endDate) {
    const start = startDate.slice(0, 10).replace(/-/g, '/');
    const end = endDate.slice(0, 10).replace(/-/g, '/');
    dateParams = `&datetype=pdat&mindate=${start}&maxdate=${end}`;
  }

  const results: PubMedSearchResult[] = [];

  for (const event of monitoredEvents) {
    const term = encodeURIComponent(
      `"${drugTerm}"[Title/Abstract] AND "${event.meddraPreferredTerm}"[Title/Abstract]`,
    );
    const url = `${PUBMED_ESEARCH}?db=pubmed&term=${term}&retmax=5&retmode=json${dateParams}`;

    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'HelixOS-SafetyAgent/1.0' },
        signal: AbortSignal.timeout(8000),
      });

      if (!res.ok) continue;

      const data = (await res.json()) as {
        esearchresult?: { idlist?: string[]; count?: string };
      };

      const count = parseInt(data.esearchresult?.count ?? '0', 10);
      const ids = data.esearchresult?.idlist ?? [];

      if (count > 0) {
        const samplePmids = ids.slice(0, 3);
        const detailPayload = samplePmids.length
          ? ((await (fetchPubMedDetails as any).execute({ pmids: samplePmids })) as {
              papers?: Array<{
                pmid?: string;
                title?: string;
                journal?: string;
                pubDate?: string;
              }>;
            })
          : { papers: [] };
        const sampleLinks = (detailPayload.papers ?? []).map((paper) => ({
          pubmedId: String(paper.pmid ?? ''),
          title: String(paper.title ?? 'PubMed article'),
          journal: paper.journal,
          publicationDate: paper.pubDate,
          url: `https://pubmed.ncbi.nlm.nih.gov/${paper.pmid}/`,
        }));
        const leadArticle = sampleLinks[0];

        // Confidence scales with literature depth — capped at 0.85 for PubMed-only source
        const confidence = Math.min(0.85, 0.3 + (Math.log10(count + 1) / Math.log10(50)) * 0.55);
        results.push({
          productId,
          eventId: event.id,
          eventName: event.meddraPreferredTerm,
          pubmedCount: count,
          sampleIds: samplePmids,
          confidence: Math.round(confidence * 100) / 100,
          summary: leadArticle
            ? `PubMed found ${count} records for ${drugTerm} and ${event.meddraPreferredTerm}. Leading article: ${leadArticle.title}${leadArticle.journal ? ` in ${leadArticle.journal}` : ''}.`
            : `PubMed found ${count} records for ${drugTerm} and ${event.meddraPreferredTerm}.`,
          sampleLinks,
          followUpSteps: [
            `Open the leading PubMed abstract for ${event.meddraPreferredTerm} and confirm the phenotype matches the monitored event.`,
            'Refresh literature for the imported signal in Review to persist reviewer-traceable evidence.',
          ],
        });
      }
    } catch {
      // Skip events that time out or fail — don't block the whole scan
    }
  }

  return NextResponse.json({
    productName: product.name,
    drugTerm,
    results,
    scannedEventCount: monitoredEvents.length,
    matchedEventCount: results.length,
  });
}
