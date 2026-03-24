/**
 * Partnership Port (Hexagonal Architecture)
 *
 * Defines the contract for vendor partnership operations,
 * including health scoring, outreach, and relationship remediation.
 */

export interface PartnershipHealthResult {
  score: number; // 0.0 to 1.0
  capabilityScore: number;
  readinessScore: number;
  status: 'Critical' | 'Healthy' | 'Emerging' | 'ReviewRequired';
  flaggedRisks: string[];
}

export interface PartnershipActionInput {
  vendorId: string;
  vendorName: string;
  actionType: 'EVALUATE' | 'REMEDIATE' | 'OUTREACH' | 'SENTIMENT';
}

export interface IPartnershipPort {
  /**
   * Executes a specific partnership analysis or action.
   */
  executeAction(input: PartnershipActionInput): Promise<{
    message: string;
    results: any;
  }>;

  /**
   * Retrieves high-level health metrics for a vendor.
   */
  getPartnershipHealth(vendorId: string): Promise<PartnershipHealthResult>;
}
