import type { NavigationItem } from "./sidebar-logic";
/**
 * Navigation configuration for the sidebar.
 *
 * Separated from the Sidebar component (SRP):
 * - This file defines WHAT navigation items exist
 * - sidebar-logic.ts defines HOW they are filtered/sorted
 * - sidebar.tsx defines HOW they are rendered
 *
 * Uses declarative visibleTo / hiddenFrom arrays (OCP):
 * Adding a new nav item only requires modifying this file.
 */
export declare const NAVIGATION_ITEMS: NavigationItem[];
//# sourceMappingURL=sidebar-config.d.ts.map