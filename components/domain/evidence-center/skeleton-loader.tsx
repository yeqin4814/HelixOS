import React from 'react';

export function EvidenceSkeleton() {
    return (
        <div className="space-y-8 animate-pulse">
            <div className="space-y-4">
                <div className="h-10 w-1/3 bg-slate-200 rounded-xl" />
                <div className="h-4 w-2/3 bg-slate-100 rounded-lg" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 bg-slate-50 border border-slate-100 rounded-2xl" />
                    ))}
                </div>
                <div className="space-y-6">
                    <div className="h-48 bg-slate-100 rounded-[2rem]" />
                    <div className="h-64 bg-slate-900/5 rounded-[2rem]" />
                </div>
            </div>
        </div>
    );
}

export function SidebarSkeleton() {
    return (
        <div className="space-y-6 animate-pulse p-4">
            <div className="flex items-center gap-4 mb-10">
                <div className="h-10 w-10 rounded-xl bg-slate-200" />
                <div className="h-4 w-24 bg-slate-200 rounded-md" />
            </div>
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                    <div className="h-5 w-5 rounded-md bg-slate-100" />
                    <div className="h-3 w-20 bg-slate-100 rounded-sm" />
                </div>
            ))}
        </div>
    );
}
