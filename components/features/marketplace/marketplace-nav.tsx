"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ShoppingCart } from "lucide-react"
import { Button } from "@/components/atomic/button"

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
        <div className="border-b border-border bg-card">
            <div className="flex h-12 items-center justify-between px-0">
                <nav className="flex items-center gap-1">
                    {links.map((link) => {
                        const isActive = pathname === link.href
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={cn(
                                    "px-3 py-1.5 text-sm font-medium transition-colors rounded-md",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                )}
                            >
                                {link.name}
                            </Link>
                        )
                    })}
                </nav>

                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                        <ShoppingCart className="h-4 w-4" />
                        Cart
                    </Button>
                </div>
            </div>
        </div>
    )
}
