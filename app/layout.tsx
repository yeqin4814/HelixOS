import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { SidebarProvider } from "@/components/shell/sidebar-context";
import { SidebarShell } from "@/components/shell/sidebar-shell";
import { ToastProvider } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-context";
import { ResearchCommandPalette } from "@/components/domain/evidence-center/research-command-palette";
import { MarketplaceProvider } from "@/components/domain/marketplace/marketplace-context";
import { BackgroundWarmer } from "@/components/domain/operations/background-warmer";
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

import { ProgramProvider } from "@/context/program-context";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${outfit.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <MarketplaceProvider>
              <SidebarProvider>
                <ToastProvider>
                  <ProgramProvider>
                    <SidebarShell>
                      {children}
                      <ResearchCommandPalette />
                      <BackgroundWarmer />
                    </SidebarShell>
                  </ProgramProvider>
                </ToastProvider>
              </SidebarProvider>
            </MarketplaceProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
