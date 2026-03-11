import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface StepNavigationProps {
    onNext?: () => void;
    onBack?: () => void;
    onSave?: () => void;
    nextLabel?: string;
    backLabel?: string;
    showBack?: boolean;
    showNext?: boolean;
    showSave?: boolean;
}

/**
 * Navigation footer for the multi-step OMOP conversion process.
 */
export const StepNavigation = ({
    onNext,
    onBack,
    onSave,
    nextLabel = "Next",
    backLabel = "Back",
    showBack = true,
    showNext = true,
    showSave = true
}: StepNavigationProps) => (
    <div className="flex items-center justify-between w-full">
        <div>
            {showBack && onBack && (
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> {backLabel}
                </Button>
            )}
        </div>
        <div className="flex gap-3">
            {showSave && onSave && (
                <Button variant="ghost" onClick={onSave} className="text-slate-500">
                    <Save className="mr-2 h-4 w-4" /> Save Progress
                </Button>
            )}
            {showNext && onNext && (
                <Button onClick={onNext} className="bg-indigo-600 hover:bg-indigo-700 shadow-sm px-6">
                    {nextLabel} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            )}
        </div>
    </div>
);
