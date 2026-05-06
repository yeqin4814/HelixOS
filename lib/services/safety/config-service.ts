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

export class SafetyConfigService {
  /**
   * LIMITATION: cadence is stored in-memory only — not persisted to DB.
   * Server restart or multi-instance deployment will reset all cadences to "manual".
   * Track in: TODO.md — "Persist detection rule cadence to safety_detection_rules table"
   */
  private readonly cadenceByRuleId = new Map<string, string>();

  constructor(private readonly repo: SafetyRepository = createSafetyRepository(db)) {}

  async createMonitoredProduct(input: Omit<SafetyMonitoredProduct, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.repo.createMonitoredProduct(input);
  }

  async createMonitoredEvent(input: Omit<SafetyMonitoredEvent, 'id' | 'createdAt' | 'updatedAt'>) {
    return this.repo.createMonitoredEvent(input);
  }

  async createDetectionRule(input: CreateDetectionRuleInput) {
    const { cadence, ...ruleInput } = input;
    const rule = await this.repo.createDetectionRule(ruleInput);
    this.cadenceByRuleId.set(rule.id, cadence);
    return { ...rule, cadence };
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
        cadence: this.cadenceByRuleId.get(rule.id) ?? 'manual',
      })),
    };
  }
}

export const safetyConfigService = new SafetyConfigService();
