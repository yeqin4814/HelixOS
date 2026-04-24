import { type FeedbackState } from '@/lib/feedback/inline-feedback';
interface InlineStatusProps {
    feedback: FeedbackState;
    className?: string;
    autoDismiss?: boolean;
    onDismiss?: () => void;
}
export declare function InlineStatus({ feedback, className, autoDismiss, onDismiss, }: InlineStatusProps): import("react/jsx-runtime").JSX.Element | null;
export {};
//# sourceMappingURL=inline-status.d.ts.map