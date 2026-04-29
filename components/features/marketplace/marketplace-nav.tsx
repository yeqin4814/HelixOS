"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/atomic/button"
import { motion } from "framer-motion"

const links = [
    { name: "Home", href: "/marketplace" },
    { name: "Vendors", href: "/marketplace/vendors" },
    { name: "Datasets", href: "/marketplace/datasets" },
    { name: "Products", href: "/marketplace/products" },
    { name: "Use Cases", href: "/marketplace/use-cases" },
    { name: "Data Comparison", href: "/marketplace/compare" },
]

export function MarketplaceNav() {
    const pathname = usePathname()

    return (
        <div className="relative z-50 mb-4 px-1">
            <div className="glass-quartz rounded-2xl border-border/30 px-4 h-14 flex items-center justify-between shadow-lg shadow-black/5">
                <div className="flex items-center gap-6">
                    <nav className="flex items-center gap-1">
                        {links.map((link) => {
                            const isActive = pathname === link.href
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className={cn(
                                        "relative px-4 py-2 text-[10px] font-heading font-black uppercase tracking-[0.2em] transition-all duration-300",
                                        isActive
                                            ? "text-primary"
                                            : "text-muted-foreground hover:text-foreground/80"
                                    )}
                                >
                                    <span className="relative z-10">{link.name}</span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="active-nav-pill"
                                            className="absolute inset-0 bg-primary/5 rounded-xl border border-primary/10"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                </Link>
                            )
                        })}
                    </nav>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" className="h-9 rounded-xl gap-2 text-muted-foreground hover:text-foreground hover:bg-primary/5 border border-transparent hover:border-primary/10 transition-all">
                        <ShoppingCart className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Cart</span>
                    </Button>
                </div>
            </div>
        </div>
    )
}
