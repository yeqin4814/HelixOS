/**
 * Quality Port (Hexagonal Architecture)
 *
 * Defines the contract for data quality evaluation, monitoring,
 * and rule enforcement within the domain layer.
 */

export interface QualityRule {
  id: string;
  name: string;
  type: 'Schema' | 'Freshness' | 'Uniqueness' | 'Custom';
  assetId: string;
  status: 'Healthy' | 'Warning' | 'Failing';
  lastRun?: string;
  lastRunResult?: string;
}

export interface QualityMetric {
  id: string;
  assetId: string;
  metricType: 'Completeness' | 'Accuracy' | 'Consistency' | 'Timeliness' | 'Validity';
  score: number; // 0.0 to 1.0
  trend: 'Up' | 'Down' | 'Stable';
}

export interface IQualityPort {
  /**
   * Retrieves all quality rules for a specific asset.
   */
  getRulesByAsset(assetId: string): Promise<QualityRule[]>;

  /**
   * Evaluates a specific quality rule.
   */
  evaluateRule(ruleId: string): Promise<QualityRule>;

  /**
   * Retrieves high-level quality metrics for an asset.
   */
  getAssetQualityMetrics(assetId: string): Promise<QualityMetric[]>;
}
