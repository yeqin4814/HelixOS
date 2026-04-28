'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Microscope, PenTool, Home, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { name: 'Surveillance', href: '/dossier/surveillance', icon: LayoutGrid },
  { name: 'Synthesis', href: '/dossier/synthesis', icon: Microscope },
  { name: 'Authoring', href: '/dossier/authoring', icon: PenTool },
  { name: 'Data Room', href: '/dossier/data-room', icon: Database },
];

export function DossierNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] px-4 py-2 rounded-full border border-border/60 bg-background/80 backdrop-blur-xl shadow-lg transition-all duration-300">
      <div className="flex items-center gap-1">
        <Link 
          href="/dossier"
          className="p-2 hover:bg-muted dark:hover:bg-white/10 rounded-full transition-colors group"
          title="Dossier Home"
        >
          <Home className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
        </Link>
        
        <div className="w-px h-4 bg-border mx-1" />

        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-300",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]" 
                  : "text-muted-foreground hover:text-primary hover:bg-primary/5 dark:hover:bg-white/5"
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="font-mono tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
