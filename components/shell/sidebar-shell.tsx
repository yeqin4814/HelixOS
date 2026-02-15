"use client"

import { useSidebar } from "./sidebar-context"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { cn } from "@/lib/utils"

export function SidebarShell({ children }: { children: React.ReactNode }) {
    const { isCollapsed, isMobile } = useSidebar()

    return (
        <div className="flex min-h-screen overflow-x-hidden bg-background">
            <Sidebar />

            <div className={cn(
                "flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out",
                isMobile ? "ml-0" : (isCollapsed ? "ml-16" : "ml-64")
            )}>
                <Header />
                <main className="flex-1 mt-16 p-6 overflow-y-auto overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    )
}
