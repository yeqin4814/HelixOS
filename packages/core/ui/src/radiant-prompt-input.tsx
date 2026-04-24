"use client";

import React, { useState } from 'react';
import { Plus, Mic, ArrowUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RadiantPromptInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  variant?: 'header' | 'hero';
}

export function RadiantPromptInput({
  placeholder = "Ask anything...",
  value: propValue,
  onChange: propOnChange,
  onSubmit,
  className,
  disabled,
  variant = 'header'
}: RadiantPromptInputProps) {
  const [internalValue, setInternalValue] = useState("");
  const isControlled = propValue !== undefined;
  const value = isControlled ? propValue : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    propOnChange?.(e.target.value);
  };

  const handleSubmit = () => {
    if (value && !disabled) {
      onSubmit?.(value);
      if (!isControlled) setInternalValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className={cn("relative w-full", className)}>
      <style dangerouslySetInnerHTML={{ __html: `
        @property --rotation {
          syntax: '<angle>';
          inherits: false;
          initial-value: 0deg;
        }
        
        @keyframes rotate-gradient {
          to {
            --rotation: 360deg;
          }
        }

        .radiant-input-wrapper {
          --border-size: ${variant === 'hero' ? '2px' : '1px'};
          --gradient: conic-gradient(
            from var(--rotation) 
            at 50% 50% in oklab, 
            oklch(0.63 0.2 251.22) 27%, 
            oklch(0.67 0.21 25.81) 33%, 
            oklch(0.9 0.19 93.93) 41%, 
            oklch(0.79 0.25 150.49) 49%, 
            oklch(0.63 0.2 251.22) 65%, 
            oklch(0.72 0.21 150.89) 93%, 
            oklch(0.63 0.2 251.22)
          );
          animation: rotate-gradient ${variant === 'hero' ? '7s' : '10s'} infinite linear;
        }

        .radiant-input-wrapper::before {
          content: '';
          position: absolute;
          inset: calc(var(--border-size) * -1);
          border-radius: inherit;
          background: var(--gradient);
          z-index: -1;
          filter: blur(${variant === 'hero' ? '12px' : '4px'});
          opacity: ${variant === 'hero' ? '0.25' : '0.15'};
        }

        .radiant-input-border {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: var(--border-size);
          background: var(--gradient);
          -webkit-mask: 
            linear-gradient(#fff 0 0) content-box, 
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }
      `}} />

      <div className="radiant-input-wrapper relative rounded-2xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl group transition-all duration-300 hover:shadow-lg hover:shadow-primary/5">
        
        {/* Animated Gradient Border */}
        <div className="radiant-input-border rounded-2xl" />
        
        {/* Inner Content */}
        <div className={cn(
          "relative z-10 flex items-center gap-2 p-1 pl-3 pr-1 transition-all duration-300",
          variant === 'hero' ? "h-14 md:h-16" : "h-8 md:h-9"
        )}>
          
          {/* Add Button */}
          <button 
            type="button"
            className={cn(
              "flex items-center justify-center rounded-lg text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground transition-colors",
              variant === 'hero' ? "w-9 h-9" : "w-6 h-6"
            )}
            aria-label="Add attachment"
          >
            <Plus size={variant === 'hero' ? 20 : 14} strokeWidth={2} />
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              "flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/60 font-medium tracking-tight h-full w-full min-w-0",
              variant === 'hero' ? "text-lg md:text-xl" : "text-sm"
            )}
          />

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            
            {/* Mic Button */}
            <button 
              type="button"
              className={cn(
                "hidden md:flex items-center justify-center rounded-lg text-muted-foreground hover:bg-black/5 dark:hover:bg-white/5 hover:text-foreground transition-colors",
                variant === 'hero' ? "w-9 h-9" : "w-6 h-6"
              )}
              aria-label="Use microphone"
            >
              <Mic size={variant === 'hero' ? 20 : 14} strokeWidth={2} />
            </button>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!value || disabled}
              className={cn(
                "flex items-center justify-center transition-all duration-500 rounded-lg",
                variant === 'hero' ? "w-10 h-10" : "w-7 h-7",
                value 
                  ? "bg-primary text-primary-foreground hover:scale-105 active:scale-95 shadow-lg shadow-primary/20" 
                  : "bg-muted text-muted-foreground cursor-not-allowed opacity-40"
              )}
              aria-label="Send message"
            >
              <ArrowUp size={variant === 'hero' ? 22 : 16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
