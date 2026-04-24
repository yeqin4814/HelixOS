export declare class LoopArbiter {
    /**
     * Bootstraps the team in the Unified Brain if available.
     */
    initializeTeam(): Promise<void>;
    /**
     * Seeds a new mission into the memory graph.
     */
    seedMission(id: string, title: string, description: string, sessionId: string): Promise<string>;
    /**
     * Records a turn taken by an agent during a mission.
     */
    recordDeveloperTurn(agentName: string, missionId: string, filesChanged: string[], summary: string): Promise<void>;
    getReviewContext(missionId: string): Promise<any>;
}
export declare const loopArbiter: LoopArbiter;
//# sourceMappingURL=loop-arbiter.d.ts.map