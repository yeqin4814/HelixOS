# Helix OS: Universal UI & UX Guidelines

This document is the master source of truth for the Helix OS interface design and development. It defines the visual language, layout systems, and technical implementation standards for both **Light Mode** and **Dark Mode**, ensuring a premium, consistent experience across all modules and personas.

---

## 1. Visual Philosophy: The "Expert System"

Helix OS is an **Agentic Operating System** for high-stakes clinical and data operations. The design follows a **"Signal" Architecture**—prioritizing high-density executive signals, automated verification loops, and clear path-to-action.

### Core Archetypes
*   **⚪ The Clinical Workspace (Light Mode)**: 
    *   **Persona**: Business User, Governance Officer, Data Steward.
    *   **Aesthetic**: "Clean Clinical" — Prioritizes legibility, paper-like clarity, and trusted administrative focus.
    *   **Palette**: FDFDFF background, Slate 950 text, Novartis Blue (#006A9E) accents.
*   **⚫ The Agentic Observatory (Dark Mode)**: 
    *   **Persona**: Ops Lead, Management Team, AI Architect.
    *   **Aesthetic**: "Modern Data Command" — Prioritizes depth, system-level monitoring, and real-time agentic oversight.
    *   **Palette**: 020617 background, Slate 50 text, Fuchsia/Violet AI accents.

---

## 2. Layout & Positioning

### The 48px Baseline (The Gutter)
To maintain a "restful" vertical rhythm and professional alignment:
- **Requirement**: A strict **48px** (`px-12`) horizontal gutter for all page-level content.
- **Implementation**: Managed by `SidebarShell` or root page containers. Components must respect this baseline to avoid "jagged" layouts.

### Page Headers (`<PageHeader />`)
Headers must be consistent across the entire OS:
- **Default Size**: Used for main module landings (e.g., Quality Center, Evidence Center).
- **Compact Size**: Used for sub-pages, tabbed views, or dense investigation panels.
- **Visuals**: Always include a 30% reduced icon, a tracking-tight title, and a subtle bottom accent gradient.

---

## 3. Surface & Styling Standards

### Glassmorphism (Dark Mode Only)
Premium layering is achieved via the `glass` utility and custom variants:
```css
/* Premium Glass Card */
.glass-premium {
  @apply bg-card/40 backdrop-blur-xl border border-border/50 shadow-premium;
}
```
*   **Rounding**: Outermost containers = `rounded-3xl` (32px). Internal cards = `rounded-2xl` (16px).

### Luminous Semantics (LUMEN Logic)
In dark mode, status is indicated through **glow and light** rather than solid fill:
- **Active state**: 1px vibrant border + matching glow (`shadow-glow`).
- **Inactive/Muted**: 50% opacity borders, no glow.

---

## 4. Typography Hierarchy

Consistent typography communicates "Expertise" and "Precision":
- **Primary Headers**: `font-black font-heading tracking-tighter` (Outfit). Use `leading-[1.1]`.
- **Labels/Ironmongery**: `text-[10px] font-black uppercase tracking-[0.15em] opacity-60`. Used for metadata, status headers, and small badges.
- **Metric Values**: `font-mono font-black tracking-tight`. Always use high-contrast primary or semantic colors for data.
- **Narratives**: `text-sm leading-relaxed text-muted-foreground`. Use `border-l-2 border-primary/20 pl-4` for emphasis blocks.
- **Zero-Italic Policy**: Italics are **strictly prohibited** across all interface layers. Use **SemiBold (600)** or **ExtraBold (800)** weights paired with muted-foreground colors for secondary emphasis.

---

## 5. Color & System Semantics

| Status | Mode | Logic |
| :--- | :--- | :--- |
| **Growth/Health** | Emerald | Used for passing quality checks, active pipelines. |
| **Risk/Triage** | Amber | Used for Sev 2 alerts, degraded status. |
| **Critical/Alert** | Rose/Red | Used for Sev 1 alerts, missing policies, security breaches. |
| **Intelligence** | Fuchsia | Reserved for AI Agent activity, LLM reasoning, or "mission control". |
| **Governance** | Indigo | Used for policy, legal, and compliance-related elements. |

---

## 6. Motion & Interaction

### Loading & State Animations
- **Beam Scan**: `animate-beam`. Use for table rows or cards that are actively being processed by background agents.
- **Pulse Subtle**: `animate-pulse-subtle`. Used for "Heartbeat" indicators (🟢 Active) to show the system is alive without distraction.
- **Shimmer**: `animate-shimmer`. Standard skeleton state for initial content loading.

### Hover Excellence
- All interactive cards must transition over `duration-300` or `duration-500`.
- Scale effects (`hover:scale-[1.01]`) should be subtle and restricted to "Actionable" cards.

---

## 7. Component Specifics

### Tables & Grids
- **Header**: High-density, no background, uppercase micro-labels.
- **Rows**: Subtle hover state, `h-px` separators in light mode, `glass` separators in dark mode.
- **Actions**: Visible on hover or always visible for critical triage workflows (Sev 1).

### Icons
- Use **Lucide React**.
- Standardize at `18px` for regular cards, `24px` for headers.
- Use `stroke-width={1.5}` for a refined, modern look.

---

## 8. Sidebar & Navigation
The Helix OS navigation uses a **Sectional Role-Based Drawer** system that provides context-aware access to modules while maintaining a consistent structural footprint.

#### Side Drawer Anatomy
1. **User Context Area (Primary)**:
   - High-contrast typography for user identity.
   - Dynamic Role Badges (e.g., "Editor", "Ops", "Reviewer").
   - Live status indicator (Online/Away).
2. **Sectional Groups**:
   - **Discover**: High-level entry points (Home, Dashboard, Insights).
   - **Workspace**: Core operational modules (Evidence Center, Quality Center).
   - **Admin**: Governance and infrastructure management.
3. **Interactive Patterns**:
   - **Accordions**: Multi-level navigation for complex modules (e.g., Marketplace sub-items).
   - **Restricted Visuals**: Visual dampening (0.4 opacity) and lock icons for items the user cannot currently access.
   - **Active State**: High-fidelity pill indicator and scale transformation (1.02) for current routes.

#### Animation Principles
- **Slide-in/out**: `duration-500` transitions for drawer expansion.
- **Accordion Elasticity**: `framer-motion` for height and opacity transitions in sub-menus.
- **Hover Micro-interactions**: Icon scaling (1.1) and subtle background shifts.

---

## 9. Development Guardrails

1.  **Don't use hardcoded colors**: Always use CSS variables (`--primary`, `--muted-foreground`).
2.  **Respect the dark variant**: Use `dark:` classes for all aesthetic modifications.
3.  **Density over whitespace**: This is an "Expert System." Prioritize data density (gap-4/gap-6) over excessive empty space.
4.  **Accessibility**: Ensure all interactive elements have focus rings and correct ARIA roles via the `ui-agents` skill.

---
*Version: v1.2.0 (Master Universal Framework)*
