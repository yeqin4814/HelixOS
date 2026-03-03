import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { Sidebar } from "@/components/shell/sidebar";
import { Header } from "@/components/shell/header";
import { AuthProvider } from "@/components/auth-context";
import { ResearchCommandPalette } from "@/components/domain/evidence-center/research-command-palette";
import { MarketplaceProvider } from "@/components/domain/marketplace/marketplace-context";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Helix OS | ZS",
  description: "Enterprise Data & AI Operating System",
};

import { SidebarProvider } from "@/components/shell/sidebar-context";
import { SidebarShell } from "@/components/shell/sidebar-shell";
import { ToastProvider } from "@/components/ui/toast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${outfit.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          <MarketplaceProvider>
            <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
              <SidebarProvider>
                <ToastProvider>
                  <SidebarShell>
                    {children}
                    <ResearchCommandPalette />
                  </SidebarShell>
                </ToastProvider>
              </SidebarProvider>
            </ThemeProvider>
          </MarketplaceProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
