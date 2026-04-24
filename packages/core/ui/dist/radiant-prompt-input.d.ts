export interface RadiantPromptInputProps {
    placeholder?: string;
    value?: string;
    onChange?: (value: string) => void;
    onSubmit?: (value: string) => void;
    className?: string;
    disabled?: boolean;
    variant?: 'header' | 'hero';
}
export declare function RadiantPromptInput({ placeholder, value: propValue, onChange: propOnChange, onSubmit, className, disabled, variant }: RadiantPromptInputProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=radiant-prompt-input.d.ts.map