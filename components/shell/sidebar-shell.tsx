"use client"

import { useSidebar } from "./sidebar-context"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { cn } from "@/lib/utils"

export function SidebarShell({ children }: { children: React.ReactNode }) {
    const { isCollapsed, isMobile } = useSidebar()

    return (
        <div className="min-h-screen bg-background relative">
            <Sidebar />

            <div className={cn(
                "flex flex-col min-h-screen transition-all duration-300 ease-in-out",
                isMobile ? "pl-0" : (isCollapsed ? "pl-16" : "pl-64")
            )}>
                <Header />
                <main className="flex-1 mt-16 px-12 py-6 overflow-y-auto overflow-x-hidden relative">
                    {children}
                </main>
            </div>
        </div>
    )
}
