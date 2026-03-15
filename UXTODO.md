# Helix OS UX Improvement Checklist (ClickUp-inspired design)

## ✅ Completed Components

### Evidence Center - Core Layout & Navigation
- [x] `components/domain/evidence-center/evidence-sidebar.tsx` - Simplified sidebar with clean card-based navigation
- [x] `components/ui/page-header.tsx` - Reduced header sizes, added subtle accent lines
- [x] `components/shell/sidebar.tsx` - Added gradient accent at top

### Evidence Center - Main Workspace Components
- [x] `components/domain/evidence-center/study-canvas.tsx` - Streamlined design, reduced typography, compact layout
- [x] `components/domain/evidence-center/pico-card.tsx` - Visible action buttons, clean card styling
- [x] `components/domain/evidence-center/data-sandbox.tsx` - Complete redesign to match ClickUp patterns
- [x] `components/domain/evidence-center/evidence-sidebar.tsx` - Clean navigation items, simplified typography

### Evidence Center - Page-Level Components
- [x] `app/evidence-center/layout.tsx` - Uses PageHeader with horizontal tab navigation
- [x] `app/evidence-center/page.tsx` - Main workbench (uses EvidenceSidebar/EvidenceChat structure)
- [x] `app/evidence-center/studies/page.tsx` - Uses PageHeader component
- [x] `app/evidence-center/studies/new/page.tsx` - Replaced hardcoded colors with design system tokens
- [x] `app/evidence-center/cohorts/page.tsx` - Now uses PageHeader component
- [x] `app/evidence-center/variables/page.tsx` - Now uses PageHeader component

### Operations Lead Persona Pages
- [x] `app/triage-hub/page.tsx` - Uses PageHeader with metrics as children
- [x] `app/ai-observability/page.tsx` - Uses PageHeader with metrics and button as children
- [x] `app/observability/page.tsx` - Uses PageHeader component
- [x] `app/contracts/page.tsx` - Uses PageHeader with metrics as children
- [x] `app/omop-conversion/page.tsx` - Uses PageHeader with compliance status as children
- [x] `app/lineage/page.tsx` - Uses PageHeader in sidebar

### Business User Persona Pages
- [x] `app/marketplace/page.tsx` - Already uses PageHeader and ClickUp-inspired card design
- [x] `app/marketplace/datasets/page.tsx` - Already uses PageHeader and ClickUp-inspired design
- [x] `app/marketplace/products/page.tsx` - Already uses PageHeader and ClickUp-inspired design

## 🚧 In Progress / Needs Attention

### Evidence Center - Complex Components (Needs Refactoring)
- [ ] `components/domain/evidence-center/causal-inference-engine.tsx` - Complex visualization, needs simplification
- [ ] `components/domain/evidence-center/gap-hub.tsx` - Complex gap analysis UI, needs streamlining
- [ ] `components/domain/evidence-center/logic-terminal.tsx` - Script comparison UI, needs cleanup
- [ ] `components/domain/evidence-center/reporting-hub.tsx` - Report viewing/exporting, needs simplification
- [ ] `components/domain/evidence-center/stakeholder-portal.tsx` - Stakeholder selection, needs simplification
- [ ] `components/domain/evidence-center/population-study-workflow.tsx` - Study workflow, needs review
- [ ] `components/domain/evidence-center/governance-center.tsx` - Study governance (removed complex version, added simple placeholder)

### Other Modules
- [ ] Review remaining evidence-center components (study-card.tsx, study-templates.tsx, etc.)
- [ ] Review insights module components
- [ ] Review jarvis module components
- [ ] Review agentic-dqm module components
- [ ] Review access-request module components
- [ ] Review sematic module components
- [ ] Review kpi module components
- [ ] Review platform module components

## 🎨 Design Principles Applied (from ClickUp Analysis)

1. **Typography**: Reduced excessive font sizes, removed decorative italic/uppercase styling
2. **Spacing**: Reduced vertical spacing (space-y-20 → space-y-6/8)
3. **Cards**: Used `rounded-xl` instead of `rounded-[2.5rem]+`, visible actions by default
4. **Buttons**: Clear, visible CTAs with standard sizing
5. **Navigation**: Simplified to horizontal tabs where appropriate, clean active states
6. **Section Spacing**: Tight, efficient spacing (`gap-4`, `gap-6`)
7. **Color Usage**: Used design system tokens instead of hardcoded colors
8. **Consistency**: Unified header styling across all pages via PageHeader component

## ✅ Next Steps
1. Refactor remaining complex evidence-center components using the patterns established
2. Apply similar simplifications to insights, jarvis, agentic-dqm, and access-request modules
3. Ensure consistent responsive behavior across all updated components
4. Verify accessibility improvements (color contrast, focus states, screen reader support)
5. Run comprehensive UX testing with stakeholder personas