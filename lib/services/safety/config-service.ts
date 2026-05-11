import { db, createSafetyRepository } from '@/packages/core/db/src';
import type {
  SafetyDetectionRule,
  SafetyMonitoredEvent,
  SafetyMonitoredProduct,
  SafetyRepository,
} from '@helix/core-domain';

export interface CreateDetectionRuleInput {
  productId: string;
  eventId: string;
  minimumFaeersCount: number;
  minimumLiteratureCount: number;
  confidenceThreshold: number;
  active: boolean;
  cadence: string;
}

export interface SafetyConfigOverview {
  products: SafetyMonitoredProduct[];
  events: SafetyMonitoredEvent[];
  rules: Array<SafetyDetectionRule & { cadence: string }>;
}

export interface SafetyDiagnosticsItem {
  signalId?: string;
  importId?: string;
  reason: string;
}

export interface SafetyOperationalDiagnostics {
  failedImports: SafetyDiagnosticsItem[];
  extractionFailures: SafetyDiagnosticsItem[];
  citationGaps: SafetyDiagnosticsItem[];
}

export class SafetyConfigService {
  constructor(private readonly repo: SafetyRepository = createSafetyRepository(db)) {}

  async createMonitoredProduct(input: Omit<SafetyMonitoredProduct, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.repo.createMonitoredProduct(input);
  }

  async createMonitoredEvent(input: Omit<SafetyMonitoredEvent, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.repo.createMonitoredEvent(input);
  }

  async createDetectionRule(input: CreateDetectionRuleInput) {
    const rule = await this.repo.createDetectionRule(input as SafetyDetectionRule & { cadence: string });
    return { ...rule, cadence: input.cadence };
  }

  async getConfigOverview(): Promise<SafetyConfigOverview> {
    const [products, events, rules] = await Promise.all([
      this.repo.listMonitoredProducts(),
      this.repo.listMonitoredEvents(),
      this.repo.listDetectionRules(),
    ]);

    return {
      products,
      events,
      rules: rules.map((rule) => ({
        ...rule,
        cadence: (rule as SafetyDetectionRule & { cadence?: string }).cadence ?? 'manual',
      })),
    };
  }

  async getOperationalDiagnostics(): Promise<SafetyOperationalDiagnostics> {
    const [imports, signals] = await Promise.all([
      this.repo.listImports(),
      this.repo.listCandidateSignals(),
    ])

    const failedImports = imports
      .filter((entry) => entry.failedRecords > 0 || entry.errorSummary)
      .map((entry) => ({
        importId: entry.id,
        reason: entry.errorSummary ?? `${entry.failedRecords} records failed during import.`,
      }))

    const extractionFailures: SafetyDiagnosticsItem[] = []
    const citationGaps: SafetyDiagnosticsItem[] = []

    for (const signal of signals) {
      const links = await this.repo.listLinksForSignal(signal.id)
      const activeLinks = links.filter((entry) => entry.status !== 'rejected')

      if (signal.literature_count > 0 && links.length === 0) {
        extractionFailures.push({
          signalId: signal.id,
          reason: 'Expected linked literature records but none were found.',
        })
      }

      if (signal.literature_count > activeLinks.length && activeLinks.length > 0) {
        citationGaps.push({
          signalId: signal.id,
          reason: 'Literature count exceeds persisted citation coverage.',
        })
      }
    }

    return {
      failedImports,
      extractionFailures,
      citationGaps,
    }
  }
}

export const safetyConfigService = new SafetyConfigService();
