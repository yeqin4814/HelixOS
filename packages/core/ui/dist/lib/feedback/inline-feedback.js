export const AUTO_DISMISS_MS = 3000;
export function createFeedbackState() {
    return { status: 'idle' };
}
export function feedbackLoading(message) {
    return { status: 'loading', message, timestamp: Date.now() };
}
export function feedbackSuccess(message) {
    return { status: 'success', message, timestamp: Date.now() };
}
export function feedbackError(message) {
    return { status: 'error', message, timestamp: Date.now() };
}
export function isFeedbackActive(state) {
    return state.status !== 'idle';
}
//# sourceMappingURL=inline-feedback.js.map