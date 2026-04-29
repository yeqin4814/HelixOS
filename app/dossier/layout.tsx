'use client';
import React from 'react';
import { DossierNav } from '@/components/dossier/dossier-nav';
import { PersonaGuard } from '@/packages/core/shell/src/persona-guard';

export default function DossierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground font-body-md selection:bg-blue-500/30 selection:text-white transition-colors duration-500">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 dark:bg-blue-500/5 blur-[120px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-500/5 dark:bg-violet-500/[0.03] blur-[150px] rounded-full animate-pulse-slow" />
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] dark:opacity-[0.02] mix-blend-overlay pointer-events-none" />
      </div>

      {/* Persistent Navigation - Removed from layout to integrate into PageHeader */}
      {/* <DossierNav /> */}

      {/* Main Content Area */}
      <main className="relative z-10 pt-4 pb-12 px-6 max-w-[1400px] mx-auto">
        <PersonaGuard requiredRole="scientist">
          {children}
        </PersonaGuard>
      </main>
    </div>
  );
}
