import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/api/route-security';
import { withApiHandler } from '@/lib/api/response-helpers';
import { safetyConfigService } from '@/lib/services/safety/config-service';
import { analyzeFaersSignals } from '@/lib/services/safety/faers-signal-service';

const OPENFDA_BASE = 'https://api.fda.gov/drug/event.json';

interface OpenFdaCountResult {
  term: string;
  count: number;
}

interface OpenFdaResponse {
  results?: OpenFdaCountResult[];
  error?: { code: string; message: string };
}

function escapeOpenFdaValue(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function buildDrugSearchClause(drug: string) {
  const normalized = escapeOpenFdaValue(drug).toUpperCase();
  return `(patient.drug.openfda.generic_name:"${normalized}"+patient.drug.openfda.brand_name:"${normalized}"+patient.drug.medicinalproduct:"${normalized}")`;
}

/**
 * Fetches adverse event counts from the OpenFDA FAERS database for a given drug.
 * Returns rows ready to be POSTed to /api/safety/imports.
 *
 * GET /api/safety/faers-query?productId=<id>&startDate=<ISO>&endDate=<ISO>
 */
export async function GET(request: Request) {
  return withApiHandler(async (req: Request): Promise<NextResponse> => {
    const authResult = await requireRole(req, ['pv_admin']);
    if ('response' in authResult) return authResult.response;

    const searchParams = new URL(req.url).searchParams;
    const productId = searchParams.get('productId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const bootstrap = searchParams.get('bootstrap') === 'true';

    if (!productId) {
      return NextResponse.json({ error: 'productId is required' }, { status: 400 });
    }

    // Load monitored products + events from config
    const config = await safetyConfigService.getConfigOverview();

    const product = config.products.find((p) => p.id === productId);
    if (!product) {
      return NextResponse.json({ error: `Product ${productId} not found in monitored products` }, { status: 404 });
    }

    const activeRules = config.rules.filter((rule) => rule.productId === productId && rule.active);
    const monitoredEvents = config.events.filter(
      (event) => event.status === 'active' && activeRules.some((rule) => rule.eventId === event.id),
    );

    if (activeRules.length === 0 || monitoredEvents.length === 0) {
      if (bootstrap) {
        const bootstrappedRows = await bootstrapFaersEvents(productId, product, startDate, endDate);

        if (bootstrappedRows.rows.length > 0) {
          return NextResponse.json(bootstrappedRows);
        }
      }

      return NextResponse.json({
        rows: [],
        productName: product.name,
        scannedEventCount: 0,
        matchedEventCount: 0,
        warning: 'No active monitored events configured. Add Safety events before running a FAERS scan.',
      });
    }

    // Build OpenFDA search term — prefer activeIngredient (INN) for better signal specificity
    const drugSearchTerm = product.activeIngredient || product.name;

    // Build date filter if provided
    let dateFilter = '';
    if (startDate && endDate) {
      const start = startDate.slice(0, 10).replace(/-/g, '');
      const end = endDate.slice(0, 10).replace(/-/g, '');
      dateFilter = `+AND+receivedate:[${start}+TO+${end}]`;
    }

    // Query OpenFDA: count adverse events by MedDRA preferred term for this drug
    const drugClause = buildDrugSearchClause(drugSearchTerm);
    const search = `${drugClause}${dateFilter}`;
    const fdaUrl = `${OPENFDA_BASE}?search=${search}&count=patient.reaction.reactionmeddrapt.exact&limit=1000`;

    let fdaResults: OpenFdaCountResult[] = [];
    try {
      const fdaResponse = await fetch(fdaUrl, {
        headers: { 'User-Agent': 'HelixOS-Safety/1.0' },
        signal: AbortSignal.timeout(15_000),
      });

      if (fdaResponse.ok) {
        const fdaData = (await fdaResponse.json()) as OpenFdaResponse;
        fdaResults = fdaData.results ?? [];
      }
      // If 404 (no records), we return empty — not an error
    } catch {
      // Network or timeout — return empty rows rather than crashing the import flow
      return NextResponse.json({
        rows: [],
        productName: product.name,
        scannedEventCount: 0,
        warning: 'OpenFDA query timed out or failed. You can still trigger a manual import with estimated values.',
      });
    }

    if (fdaResults.length === 0) {
      return NextResponse.json({
        rows: [],
        productName: product.name,
        scannedEventCount: 0,
        warning: `No FAERS adverse events found for "${drugSearchTerm}" in the specified window.`,
      });
    }

    // Build a lookup: term (uppercase) → faersCount
    const termCountMap = new Map<string, number>();
    for (const result of fdaResults) {
      termCountMap.set(result.term.toUpperCase(), result.count);
    }

    const maxCount = Math.max(...termCountMap.values(), 1);

    // Map monitored events to FAERS counts — match by MedDRA preferred term (case-insensitive)
    const rows = monitoredEvents
      .map((event) => {
        const meddra = (event.meddraPreferredTerm ?? '').toUpperCase();
        const faersCount = termCountMap.get(meddra) ?? 0;
        // Confidence: log-normalised to [0.3, 0.95], only for events with any count
        const confidence =
          faersCount === 0
            ? 0
            : Math.min(0.95, 0.3 + 0.65 * (Math.log1p(faersCount) / Math.log1p(maxCount)));
        return {
          productId,
          eventId: event.id,
          eventName: event.meddraPreferredTerm,
          faersCount,
          confidence: Math.round(confidence * 100) / 100,
        };
      })
      .filter((row) => row.faersCount > 0);

    if (rows.length === 0 && bootstrap && activeRules.length === 0) {
      return NextResponse.json(await bootstrapFaersEvents(productId, product, startDate, endDate));
    }

    return NextResponse.json({
      rows,
      productName: product.name,
      activeIngredient: product.activeIngredient,
      scannedEventCount: fdaResults.length,
      matchedEventCount: rows.length,
    });
  })(request);
}

async function bootstrapFaersEvents(
  productId: string,
  product: { name: string; activeIngredient?: string },
  startDate: string | null,
  endDate: string | null,
) {
  const drugLabel = product.activeIngredient || product.name;
  const analysis = await analyzeFaersSignals({
    drug: drugLabel,
    dateFrom: toFaersDate(startDate),
    dateTo: toFaersDate(endDate),
    limit: 8,
  });

  if (analysis.signals.length === 0) {
    return {
      rows: [],
      productName: product.name,
      activeIngredient: product.activeIngredient,
      scannedEventCount: 0,
      matchedEventCount: 0,
      warning: `No FAERS adverse events found for "${drugLabel}" in the specified window.`,
    };
  }

  const rows = [] as Array<{
    productId: string
    eventId: string
    eventName: string
    faersCount: number
    confidence: number
  }>;

  for (const signal of analysis.signals) {
    const event = await safetyConfigService.createMonitoredEvent({
      meddraPreferredTerm: signal.reaction,
      status: 'active',
    });

    await safetyConfigService.createDetectionRule({
      productId,
      eventId: event.id,
      minimumFaeersCount: 1,
      minimumLiteratureCount: 0,
      confidenceThreshold: 0.3,
      active: true,
      cadence: 'manual',
    });

    rows.push({
      productId,
      eventId: event.id,
      eventName: signal.reaction,
      faersCount: signal.count,
      confidence: toBootstrapConfidence(signal),
    });
  }

  return {
    rows,
    productName: product.name,
    activeIngredient: product.activeIngredient,
    scannedEventCount: analysis.signals.length,
    matchedEventCount: rows.length,
    warning: `No monitored events were configured. Bootstrapped ${rows.length} events from the top FAERS reactions for ${drugLabel}.`,
  };
}

function toFaersDate(value: string | null) {
  if (!value) {
    return undefined;
  }

  return value.slice(0, 10).replace(/-/g, '');
}

function toBootstrapConfidence(signal: { count: number; isStrongSignal: boolean; isSignal: boolean }) {
  if (signal.isStrongSignal) {
    return 0.95;
  }

  if (signal.isSignal) {
    return 0.85;
  }

  return signal.count >= 3 ? 0.7 : 0.5;
}
