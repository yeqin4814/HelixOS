# Design System Master File (Helix OS Modernization)

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Helix OS Modernization (Industrial Minimalist)
**Inspiration:** Elastic Cloud (Enterprise SaaS)
**Visual Goal:** 10-star professional, high-density, clean-industrial aesthetic.

---

## 🎨 Global Rules

### Color Palette (Enterprise Neutrals)

| Role | Hex | Tailwind Class | Usage |
|------|-----|----------------|-------|
| Primary | `#006BB4` | `bg-blue-600` | Primary actions, branding |
| Background | `#FFFFFF` | `bg-white` | Main canvas |
| Sub-canvas | `#F8FAFC` | `bg-slate-50` | Sidebar, header bg |
| Border | `#E2E8F0` | `border-slate-200` | Dividers, card edges |
| Text (Primary) | `#1E293B` | `text-slate-900` | Headings, body |
| Text (Muted) | `#64748B` | `text-slate-500` | Subtitles, helper text |
| Success | `#00BFB3` | `bg-[#00BFB3]` | "Healthy" status, success |

### 🔍 Typography (Functional & Data-Dense)

- **UI Font:** [Inter](https://fonts.google.com/specimen/Inter) (Variable) - Weights: 400, 500, 700, 900
- **Data/Code Font:** [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) - Weights: 400, 700
- **Scale:** 
  - `xs`: 11px (Labels, small meta)
  - `sm`: 13px (Sidebar, table content)
  - `base`: 15px (Main body)
  - `lg`: 18px (Card titles)
  - `xl`: 24px (Page headers)

---

## 🏗️ Layout & Components

### 1. The Slim Sidebar
- **Width**: `w-20` (Collapsed) / `w-64` (Expanded)
- **Background**: `bg-slate-50`
- **Items**: Centered icons (`w-6 h-6`) with labels (`text-[10px]`) below or beside.
- **Active State**: `border-l-4 border-blue-600 bg-blue-50/50 text-blue-700`

### 2. High-Density Cards
- **Border**: `1px solid #E2E8F0`
- **Radius**: `rounded-xl` (12px)
- **Shadow**: `shadow-sm` (Subtle)
- **Hover**: `border-slate-300 shadow-md transition-all`

### 3. Glassmorphism (The "Quartz" Overlay)
- Use for headers, floating bars, and dropdowns.
- `bg-white/70 backdrop-blur-md border border-white/20 shadow-lg`

---

## 📏 Interaction Guidelines

| Interaction | Rule | implementation |
|-------------|------|----------------|
| **Hover** | 200ms transition | `transition-all duration-200` |
| **Cursor** | Always pointer on clickable | `cursor-pointer` |
| **Borders** | Subtle grey, never black | `border-slate-200` |
| **Icons** | Lucide / Heroicons only | Consistent `stroke-width={2}` |

---

## 🚫 Anti-Patterns (NEVER USE)

- ❌ **Emoji icons** (Use SVG only)
- ❌ **Rounded corners > 16px** (Keep it industrial/sharp)
- ❌ **Vibrant gradients** (Use solid neutrals or soft primary tints)
- ❌ **Dark mode by default** (Optimize for clean enterprise white first)
- ❌ **Floating elements without backdrop-blur**

---

## ✅ Pre-Delivery Checklist

- [ ] Vertical sidebar aligns with Elastic "slim" pattern.
- [ ] Typography uses `Inter` for UI and `JetBrains Mono` for stats/technical data.
- [ ] Hover states provide clear, industrial feedback (border darkening).
- [ ] Responsive states verified (mobile sidebar behaves as a drawer).
