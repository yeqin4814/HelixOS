import { LucideIcon } from "lucide-react";
/** Roles recognised by the navigation system */
export type NavRole = "admin" | "business_user" | "operations_lead" | "scientist" | "medtech_user";
/**
 * BaseNavItem — core fields every nav link needs (ISP).
 */
export interface BaseNavItem {
    name: string;
    href: string;
    icon: LucideIcon;
}
/**
 * NavigationItem — extends BaseNavItem with declarative
 * role-visibility arrays (OCP-friendly, replaces boolean flags).
 *
 * • visibleTo — if set, ONLY these roles see the item.
 * • hiddenFrom — if set, these roles are denied (everyone else sees it).
 *
 * When BOTH are set, visibleTo takes priority.
 * When NEITHER is set, the item is visible to all.
 *
 * sortOrder — optional per-role ordering overrides.
 */
export interface NavigationItem extends BaseNavItem {
    visibleTo?: NavRole[];
    hiddenFrom?: NavRole[];
    sortOrder?: Partial<Record<NavRole, number>>;
    section?: "Discover" | "Workspace" | "Admin";
    sectionOverrides?: Partial<Record<NavRole, "Discover" | "Workspace" | "Admin">>;
    isRestricted?: boolean;
    items?: NavigationItem[];
}
/**
 * filterNavigation — pure function that returns only the items
 * visible for the resolved role, sorted by that role's sortOrder.
 */
export declare function filterNavigation(items: NavigationItem[], isBusinessUser: boolean, isOperationsLead?: boolean, showOperationsForAdmin?: boolean, isScientist?: boolean, isMedTechUser?: boolean): NavigationItem[];
//# sourceMappingURL=sidebar-logic.d.ts.map