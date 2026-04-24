/**
 * The Trust Broker Sub-Agent
 *
 * Responsible for synthesizing low-level compliance data into
 * high-level executive insights for management users.
 */
import { type TrustReport } from './types';
export type { TrustReport };
/**
 * Generate a Trust Report through Trust Graph Orchestration
 */
export declare function generateTrustReport(models: any[]): Promise<TrustReport>;
//# sourceMappingURL=trust-broker.d.ts.map