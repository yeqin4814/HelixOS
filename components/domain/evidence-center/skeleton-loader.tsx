import React from 'react';

export function EvidenceSkeleton() {
    return (
        <div className="space-y-8 animate-pulse">
            <div className="space-y-4">
                <div className="h-10 w-1/3 bg-muted rounded-xl" />
                <div className="h-4 w-2/3 bg-muted/50 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 bg-muted/30 border border-border rounded-2xl" />
                    ))}
                </div>
                <div className="space-y-6">
                    <div className="h-48 bg-muted/50 rounded-[2rem]" />
                    <div className="h-64 bg-muted/5 rounded-[2rem]" />
                </div>
            </div>
        </div>
    );
}

export function SidebarSkeleton() {
    return (
        <div className="space-y-6 animate-pulse p-4">
            <div className="flex items-center gap-4 mb-10">
                <div className="h-10 w-10 rounded-xl bg-muted" />
                <div className="h-4 w-24 bg-muted rounded-md" />
            </div>
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                    <div className="h-5 w-5 rounded-md bg-muted/50" />
                    <div className="h-3 w-20 bg-muted/50 rounded-sm" />
                </div>
            ))}
        </div>
    );
}
