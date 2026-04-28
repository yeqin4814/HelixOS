'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-col items-center justify-center py-20 px-6 text-center space-y-6",
        className
      )}
    >
      <div className="relative">
        <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full" />
        <div className="relative w-16 h-16 rounded-[1.5rem] bg-card dark:bg-white/[0.03] border border-border/50 dark:border-white/[0.08] flex items-center justify-center text-muted-foreground/60 shadow-xl">
          <Icon className="w-8 h-8" />
        </div>
      </div>
      
      <div className="max-w-xs space-y-2">
        <h3 className="text-lg font-black tracking-tight uppercase text-foreground/90">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {actionLabel && onAction && (
        <Button 
          onClick={onAction}
          variant="outline"
          className="rounded-full px-8 font-mono text-[10px] tracking-widest border-primary/20 hover:bg-primary/5 transition-all active:scale-95"
        >
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}
