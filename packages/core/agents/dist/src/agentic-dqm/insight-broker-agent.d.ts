export interface BrokerResponse {
    message: string;
    suggestedActions: string[];
    confidence: number;
    intent: 'GREETING' | 'ASSESS_QUALITY' | 'EXPLAIN' | 'OTHER';
    user_intent?: string;
    visualization?: {
        type: 'scorecard' | 'chart';
        data: any;
    };
}
/**
 * The Insight Broker: Human-AI Interface
 * Responsibilities:
 * 1. Translate technical jargon into business confidence
 * 2. Guide user selection (Selection Assistant)
 * 3. Negotiate remediation
 */
export declare function runBrokerChat(userMessage: string, context: any): Promise<BrokerResponse>;
//# sourceMappingURL=insight-broker-agent.d.ts.map