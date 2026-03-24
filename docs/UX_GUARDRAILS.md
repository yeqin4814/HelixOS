# Helix OS UX Development Guardrails

These guardrails ensure the Helix OS remains a high-density, accessible, and premium expert system. 

> [!IMPORTANT]
> For all visual styling, color themes (Light/Dark), and typography standards, refer to the [PREMIUM_UI_GUIDELINES.md](./PREMIUM_UI_GUIDELINES.md).

## 1. Structural Standards

- **Horizontal Alignment**: All main page content must respect the **48px baseline horizontal gutter** (`px-12`).
- **Vertical Rhythm**: Use `space-y-6` or `space-y-8` for section spacing. Avoid excessive vertical gaps.
- **Root Container**: Ensure all modules use a consistent `SidebarShell` layout.

## 2. Component Usage

- **Headers**: Never build custom headers. Use `<PageHeader />` for consistency.
- **Cards**: Use `rounded-2xl` for standard cards. Use `glass` utility for dark mode cards.
- **Buttons**: Prefer the primary button variant for main actions. Use `size="sm"` or `compact` props for high-density triage interfaces.

## 3. Agentic Patterns

- **Global Agents**: AI agent triggers (e.g., KPI Agent, Assistant) that transcend specific sub-pages must be implemented at the **Layout Level**.
- **Trigger Location**: Standard trigger position is the top-right of the layout-level navigation/tab bar.
- **State Persistence**: Use layout-level state management for agent modals to ensure continuity as the user navigates between sub-pages.

## 4. Interaction & Accessibility

- **Loading States**: Use the `animate-beam` for active processing and `Skeleton` components for initial loads.
- **Focus Rings**: All interactive elements MUST have visible focus rings for keyboard navigation.
- **ARIA**: Use semantic HTML tags (`main`, `nav`, `section`) and ensure descriptive `aria-label` attributes on icon-only buttons.

## 4. Persona-Specific UX

- **Ops/Triage**: Prioritize action over reading. Use visible buttons and high-contrast status badges.
- **Governance/Clinical**: Prioritize reading over action. Use clear typography and ample line height for long-form protocols.

---
*Refer to PREMIUM_UI_GUIDELINES.md for the full design specification.*
