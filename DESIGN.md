# DESIGN.md - Helix Dossier Suite

## 1. Visual Identity
- **Style**: Dark Mode (OLED) / Zen-Science Minimalist
- **Core Mood**: Precise, Data-Driven, Immersive, Trustworthy.

## 2. Design Tokens

### 2.1 Colors
- **Background**: `#020617` (Deep Midnight)
- **Primary**: `#0F172A` (Slate 900)
- **Secondary**: `#1E293B` (Slate 800)
- **CTA / Success**: `#22C55E` (Green 500) - Use for "Endorsed" findings.
- **Alert / Conflict**: `#EF4444` (Red 500) - Use for "Evidence Discrepancies."
- **Inference / Warning**: `#F59E0B` (Amber 500) - Use for "Agentic Inference" heatmapping.
- **Text (Primary)**: `#F8FAFC` (Slate 50)
- **Text (Muted)**: `#94A3B8` (Slate 400)

### 2.2 Typography
- **Headings**: `Fira Code`, monospace (Precision)
- **Body**: `Fira Sans`, sans-serif (Readability)
- **Google Fonts Import**:
  ```css
  @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap');
  ```

### 2.3 Effects & Borders
- **Glassmorphism**: `backdrop-blur-lg bg-white/5 border border-white/10`
- **Minimal Glow**: `box-shadow: 0 0 15px rgba(34, 197, 94, 0.1)` (for endorsed nodes)
- **Transitions**: `transition-all duration-300 ease-in-out`

## 3. Interaction Patterns
- **Contextual Visibility**: Sidebars and panels (Forest Plot, Audit Panel) are hidden by default and slide in on-demand.
- **Progressive Maturity**: Data flows from Surveillance -> Synthesis -> Authoring.
- **Deep Audit**: Hybrid heatmapping + Provenance Pulses (pixel-perfect source crops).

---
*Maintained by the Helix OS Design Agent. Refer to design-system/helix-dossier-suite/MASTER.md for extended tokens.*
