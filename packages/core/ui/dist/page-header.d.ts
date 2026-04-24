import React from "react";
interface PageHeaderProps {
    title: string;
    secondaryTitle?: string;
    description?: string;
    badge?: string;
    badgeVariant?: 'default' | 'indigo' | 'emerald' | 'violet' | 'amber';
    icon?: React.ComponentType<{
        className?: string;
    }>;
    children?: React.ReactNode;
    className?: string;
    size?: 'default' | 'compact';
}
export declare function PageHeader({ title, secondaryTitle, description, badge, badgeVariant, icon: Icon, children, className, size }: PageHeaderProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=page-header.d.ts.map