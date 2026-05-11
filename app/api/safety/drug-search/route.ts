import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { safetyConfigService } from '@/lib/services/safety/config-service';

const OPENFDA_LABEL_BASE = 'https://api.fda.gov/drug/label.json';
const MIN_QUERY_LENGTH = 2;

interface OpenFdaLabelResult {
  openfda?: {
    brand_name?: string[];
    generic_name?: string[];
    manufacturer_name?: string[];
  };
}

interface OpenFdaLabelResponse {
  results?: OpenFdaLabelResult[];
}

interface DrugSearchMatch {
  id: string;
  name: string;
  activeIngredient?: string;
  manufacturerName?: string;
  source: 'watchlist' | 'openfda';
  alreadyMonitored: boolean;
}

export async function GET(request: Request) {
  const authResult = await requireRole(request, ['pv_admin', 'pv_reviewer', 'pv_read_only']);
  if ('response' in authResult) return authResult.response;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() ?? '';

  if (query.length < MIN_QUERY_LENGTH) {
    return NextResponse.json({ error: `Query must be at least ${MIN_QUERY_LENGTH} characters.` }, { status: 400 });
  }

  try {
    const config = await safetyConfigService.getConfigOverview();
    const matches = new Map<string, DrugSearchMatch>();

    for (const product of config.products) {
      if (!matchesProduct(product.name, product.activeIngredient, query)) {
        continue;
      }

      const dedupeKey = makeDedupeKey(product.name, product.activeIngredient);
      matches.set(dedupeKey, {
        id: product.id,
        name: product.name,
        activeIngredient: product.activeIngredient,
        source: 'watchlist',
        alreadyMonitored: product.status === 'active',
      });
    }

    const remoteMatches = await fetchOpenFdaMatches(query);
    for (const remoteMatch of remoteMatches) {
      const dedupeKey = makeDedupeKey(remoteMatch.name, remoteMatch.activeIngredient);
      const existing = matches.get(dedupeKey);
      if (existing) {
        matches.set(dedupeKey, {
          ...existing,
          manufacturerName: existing.manufacturerName ?? remoteMatch.manufacturerName,
          alreadyMonitored: existing.alreadyMonitored,
        });
        continue;
      }

      matches.set(dedupeKey, remoteMatch);
    }

    return NextResponse.json({
      matches: Array.from(matches.values()).slice(0, 8),
      query,
    });
  } catch (error) {
    console.error('Failed to search Safety drug watchlist candidates:', error);
    return NextResponse.json({ error: 'Failed to search drugs' }, { status: 500 });
  }
}

async function fetchOpenFdaMatches(query: string): Promise<DrugSearchMatch[]> {
  const clauses = [
    `openfda.brand_name:\"${escapeOpenFdaQuery(query)}*\"`,
    `openfda.generic_name:\"${escapeOpenFdaQuery(query)}*\"`,
  ];
  const url = `${OPENFDA_LABEL_BASE}?search=${encodeURIComponent(clauses.join('+'))}&limit=8`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    return [];
  }

  const payload = (await response.json()) as OpenFdaLabelResponse;
  return (payload.results ?? [])
    .map((result, index) => toDrugSearchMatch(result, index))
    .filter((match): match is DrugSearchMatch => Boolean(match));
}

function toDrugSearchMatch(result: OpenFdaLabelResult, index: number): DrugSearchMatch | null {
  const name = result.openfda?.brand_name?.[0] ?? result.openfda?.generic_name?.[0];
  if (!name) {
    return null;
  }

  const activeIngredient = result.openfda?.generic_name?.[0];
  const manufacturerName = result.openfda?.manufacturer_name?.[0];

  return {
    id: `openfda-${index}-${makeDedupeKey(name, activeIngredient)}`,
    name,
    activeIngredient,
    manufacturerName,
    source: 'openfda',
    alreadyMonitored: false,
  };
}

function matchesProduct(name: string, activeIngredient: string | undefined, query: string) {
  const normalizedQuery = query.toLowerCase();
  return name.toLowerCase().includes(normalizedQuery) || activeIngredient?.toLowerCase().includes(normalizedQuery);
}

function makeDedupeKey(name: string, activeIngredient?: string) {
  return `${name.trim().toLowerCase()}::${activeIngredient?.trim().toLowerCase() ?? ''}`;
}

function escapeOpenFdaQuery(value: string) {
  return value.replace(/[\\"]/g, ' ').trim();
}