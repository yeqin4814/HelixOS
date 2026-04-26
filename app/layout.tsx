import type { Metadata } from "next";
import { Inter, Outfit, Figtree, Fira_Sans, Fira_Code } from "next/font/google";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { SidebarShell } from "@/components/layout/sidebar-shell";
import { ToastProvider } from "@/components/atomic/toast";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-context";
import { ResearchCommandPalette } from "@/components/features/evidence-center/research-command-palette";
import { MarketplaceProvider } from "@/components/features/marketplace/marketplace-context";
import { BackgroundWarmer } from "@/components/features/operations/background-warmer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const firaSans = Fira_Sans({
  variable: "--font-fira-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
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
        className={`${inter.variable} ${outfit.variable} ${figtree.variable} ${firaSans.variable} ${firaCode.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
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
