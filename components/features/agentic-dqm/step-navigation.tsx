import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Button } from "@/components/atomic/button";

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
    <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
        <div>
            {showBack && onBack && (
                <Button 
                    variant="outline" 
                    onClick={onBack}
                    className="border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold uppercase tracking-wider px-8 h-12 rounded-[20px] hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                >
                    <ArrowLeft className="mr-3 h-4 w-4" /> {backLabel}
                </Button>
            )}
        </div>
        <div className="flex gap-4">
            {showSave && onSave && (
                <Button 
                    variant="ghost" 
                    onClick={onSave} 
                    className="text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold uppercase tracking-wider px-6 h-12 rounded-[20px] transition-all"
                >
                    <Save className="mr-3 h-4 w-4" /> Save Progress
                </Button>
            )}
            {showNext && onNext && (
                <Button 
                    onClick={onNext} 
                    data-testid="step-next"
                    className="bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-black dark:hover:bg-slate-100 font-bold uppercase tracking-wider px-10 h-12 rounded-[20px] shadow-2xl hover:-translate-y-1 transition-all"
                >
                    {nextLabel} <ArrowRight className="ml-3 h-4 w-4" />
                </Button>
            )}
        </div>
    </div>
);
