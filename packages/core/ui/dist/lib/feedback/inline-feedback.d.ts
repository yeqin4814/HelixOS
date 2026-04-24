export type FeedbackState = {
    status: 'idle' | 'loading' | 'success' | 'error';
    message?: string;
    timestamp?: number;
};
export declare const AUTO_DISMISS_MS = 3000;
export declare function createFeedbackState(): FeedbackState;
export declare function feedbackLoading(message?: string): FeedbackState;
export declare function feedbackSuccess(message?: string): FeedbackState;
export declare function feedbackError(message: string): FeedbackState;
export declare function isFeedbackActive(state: FeedbackState): boolean;
//# sourceMappingURL=inline-feedback.d.ts.map