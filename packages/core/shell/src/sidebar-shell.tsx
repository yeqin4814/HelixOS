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
    const isPresident = pathname === "/president"

    if (isJarvis || isPresident) {
        return <div className="min-h-screen bg-[#020408] overflow-hidden">{children}</div>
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
        <div className="min-h-screen bg-background relative flex flex-col md:flex-row font-sans selection:bg-primary/10 selection:text-primary">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:z-[10001] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-md m-2"
            >
                Skip to main content
            </a>

            <Sidebar />

            <div className={cn(
                "flex-1 flex flex-col min-h-screen transition-all duration-500 ease-in-out",
                isMobile ? "pl-0" : (isCollapsed ? "pl-20" : "pl-64")
            )}>
                <Header />
                <main
                    id="main-content"
                    tabIndex={-1}
                    className={cn(
                        "flex-1 mt-20 overflow-y-auto overflow-x-hidden relative transition-all duration-500 focus:outline-none",
                        // Policy Center and Evidence Center handle their own internal layout for full-width components
                        pathname.startsWith("/policies") || 
                        pathname.startsWith("/evidence-center") ? "p-0" : "px-6 pt-4 pb-10"
                    )}
                >
                    {children}
                </main>
            </div>
        </div>
    )
}
