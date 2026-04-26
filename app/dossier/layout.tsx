import React from 'react';
import { DossierNav } from '@/components/dossier/dossier-nav';

export default function DossierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-slate-200 font-body-md selection:bg-blue-500/30 selection:text-white">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-500/5 blur-[150px] rounded-full animate-pulse-slow" />
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.02] mix-blend-overlay pointer-events-none" />
      </div>

      {/* Persistent Navigation - Removed from layout to integrate into PageHeader */}
      {/* <DossierNav /> */}

      {/* Main Content Area */}
      <main className="relative z-10 pt-4 pb-12 px-6 max-w-[1400px] mx-auto">
        {children}
      </main>
    </div>
  );
}
