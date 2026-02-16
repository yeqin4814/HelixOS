# UX Guardrails: Layout & Alignment

To ensure a "restful" and consistent user experience as Helix OS expands, we adhere to the following technical guardrails.

## 1. Global Layout Ownership

> [!IMPORTANT]
> **Individual pages are Layout-Agnostic.** They should only contain content, leaving shell concerns (padding, margins, overflow) to the `SidebarShell`.

### The Gutter Standard
- **Baseline Gutter**: **48px** (`px-12`).
- **Implementation**: Managed via `padding-left` in `SidebarShell.tsx`.
- **Module De-duplication**: All pages in `/app` must use `w-full` and avoid `px-6` or `p-6` on their root container.

## 2. Horizontal Overflow Prevention

- **Padding Over Margins**: Use `padding-left` on the content container instead of `margin-left`. Margins on fixed-width elements can cause overflow on small viewports when combined with `w-full`.
- **Shell Containment**: The root wrapper in `SidebarShell` should use `min-h-screen relative` and avoid `flex` on the outermost container to prevent horizontal stretching.
- **Main Scroll Container**: The `<main>` element handles vertical scrolling and horizontal clamping (`overflow-x-hidden`).

## 3. Component Alignment

### Page Headers
- **Component**: `<PageHeader />`
- **Rule**: All module pages must start with this component to ensure the title, description, and primary actions align with the **48px baseline**.

### Header (Top Bar)
- **Constraint**: The `Header` must align its internal content (`px-12`) with the main page gutter for a uniform vertical rhythm.

## 4. Verification Workflow

Before completing any UI work, the developer or agent MUST:
1. **Vertical Baseline Audit**: Confirm module title and global search align vertically.
2. **Horizontal Gutter Audit**: Confirm the 48px gap is consistent across 3 distinct routes.
3. **Resilience Check**: Collapse/expand the sidebar and confirm zero horizontal jumping or overflow.

---
*Version: v0.3.9 (UX Hardening Release)*
