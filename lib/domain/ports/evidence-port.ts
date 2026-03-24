/**
 * Evidence Port (Hexagonal Architecture)
 *
 * Defines the contract for clinical evidence generation,
 * study protocols, and evidence maps.
 */

export interface EvidenceAsset {
  id: string;
  name: string;
  type: 'StudyProtocol' | 'Biomarker' | 'RWE' | 'MarketProduct';
  description: string;
  status: 'InDraft' | 'Active' | 'Completed' | 'Published';
  owner: string;
  lastUpdated: string;
}

export interface IEvidencePort {
  /**
   * Retrieves all evidence assets matching the filter.
   */
  listEvidence(filter?: string): Promise<EvidenceAsset[]>;

  /**
   * Retrieves full details for a specific protocol or study.
   */
  getEvidenceById(id: string): Promise<EvidenceAsset | null>;

  /**
   * Generates a new protocol based on natural language intent.
   */
  generateProtocol(params: {
    intent: string;
    domain: string;
    author: string;
  }): Promise<EvidenceAsset>;
}
