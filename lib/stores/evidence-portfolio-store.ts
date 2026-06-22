import { create } from "zustand"

// Single source of truth for the Evidence Center's Focus (therapeutic area) +
// Product selection. Previously each caller of `useEvidencePortfolio` held its
// own `useState`, so the layout switcher, the landing recents, and the page-level
// modals drifted out of sync. Backing the selection with a store lets the
// switcher in the route layout cascade to every surface (recents, IEP Synthesis,
// Medical Intelligence, Evidence Agent) across the layout/page boundary.

export const PRODUCT_OPTIONS_BY_TA = {
    Oncology: ["Daratumumab", "Nivolumab"],
    Immunology: ["Dupilumab"],
    Cardiometabolic: ["Baxtrostat", "Spironolactone"],
} as const

export type TherapeuticArea = keyof typeof PRODUCT_OPTIONS_BY_TA
export type ProductOption =
    (typeof PRODUCT_OPTIONS_BY_TA)[TherapeuticArea][number]

export const THERAPEUTIC_AREA_OPTIONS = Object.keys(
    PRODUCT_OPTIONS_BY_TA,
) as TherapeuticArea[]

const DEFAULT_TA: TherapeuticArea = "Cardiometabolic"
const DEFAULT_PRODUCT: ProductOption = PRODUCT_OPTIONS_BY_TA[DEFAULT_TA][0]

interface EvidencePortfolioStore {
    selectedTA: TherapeuticArea
    selectedProduct: ProductOption
    setSelectedTA: (ta: TherapeuticArea) => void
    setSelectedProduct: (product: ProductOption) => void
}

export const useEvidencePortfolioStore = create<EvidencePortfolioStore>(
    (set) => ({
        selectedTA: DEFAULT_TA,
        selectedProduct: DEFAULT_PRODUCT,
        // Switching TA cascades the product to the first valid option for that
        // area (products never overlap across areas), so the selection can never
        // be left pointing at a product that doesn't belong to the active TA.
        setSelectedTA: (ta) =>
            set(() => ({
                selectedTA: ta,
                selectedProduct: PRODUCT_OPTIONS_BY_TA[ta][0],
            })),
        setSelectedProduct: (product) => set({ selectedProduct: product }),
    }),
)
