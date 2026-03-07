"use client"

import { useSidebar } from "./sidebar-context"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"

export function SidebarShell({ children }: { children: React.ReactNode }) {
    const { isCollapsed, isMobile } = useSidebar()
    const pathname = usePathname()
    const isJarvis = pathname.startsWith("/jarvis")

    if (isJarvis) {
        return <div className="min-h-screen bg-background overflow-hidden">{children}</div>
    }

    const isCDO = pathname === "/cdo"

    if (isCDO) {
        return (
            <div className="min-h-screen bg-[#050A14] overflow-hidden">
                {children}
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background relative">
            <Sidebar />

            <div className={cn(
                "flex flex-col min-h-screen transition-all duration-300 ease-in-out",
                isMobile ? "pl-0" : (isCollapsed ? "pl-16" : "pl-64")
            )}>
                <Header />
                <main className={cn(
                    "flex-1 mt-16 overflow-y-auto overflow-x-hidden relative transition-all duration-300",
                    // Policy Center handles its own padding for full-width internal layouts
                    pathname.startsWith("/policies") ? "p-0" : "px-4 sm:px-8 lg:px-12 py-6"
                )}>
                    {children}
                </main>
            </div>
        </div>
    )
}
