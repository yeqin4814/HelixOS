export declare const calculatePartnershipScoreTool: import("ai").Tool<any, {
    vendorId: any;
    score: number;
    radar: {
        subject: string;
        A: number;
        fullMark: number;
    }[];
    notes: string[];
}>;
export declare const initiatePartnershipReviewTool: import("ai").Tool<any, {
    status: string;
    reviewId: string;
    vendorId: any;
    nextSteps: string[];
}>;
export declare const scanLeadershipSentimentTool: import("ai").Tool<any, {
    vendorId: any;
    sentimentScore: number;
    sentimentClass: string;
    keyPhrases: string[];
}>;
export declare const generateOutreachTemplateTool: import("ai").Tool<any, {
    draft: string;
    status: string;
}>;
export declare const suggestWorkshopAgendaTool: import("ai").Tool<any, {
    vendorName: any;
    stakeholders: string[];
    agenda: string[];
}>;
//# sourceMappingURL=tools.d.ts.map