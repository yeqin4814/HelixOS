import { useMemo } from "react";
import { MOCK_STUDIES } from "@/lib/data/evidence-studies-mock";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";
import {
    useEvidencePortfolioStore,
    PRODUCT_OPTIONS_BY_TA,
    THERAPEUTIC_AREA_OPTIONS,
    type ProductOption,
} from "@/lib/stores/evidence-portfolio-store";

/**
 * Reads the shared Focus (therapeutic area) + Product selection from the store
 * so every consumer — the route-layout switcher, the landing recents, and the
 * page-level modals — observes the same live selection and cascades together.
 * Public API is unchanged from the previous local-state implementation.
 */
export function useEvidencePortfolio() {
    const selectedTA = useEvidencePortfolioStore((s) => s.selectedTA);
    const selectedProduct = useEvidencePortfolioStore((s) => s.selectedProduct);
    const setSelectedTA = useEvidencePortfolioStore((s) => s.setSelectedTA);
    const setSelectedProduct = useEvidencePortfolioStore(
        (s) => s.setSelectedProduct,
    );

    const availableProducts = PRODUCT_OPTIONS_BY_TA[
        selectedTA
    ] as readonly ProductOption[];

    const filteredStudies = useMemo(
        () =>
            MOCK_STUDIES.filter(
                (s) =>
                    s.therapeuticArea === selectedTA &&
                    s.product === selectedProduct,
            ),
        [selectedTA, selectedProduct],
    );

    // In a real scenario, this would fetch the strategy for the selected TA/Product
    const currentStrategy = MOCK_STRATEGY;

    return {
        selectedTA,
        setSelectedTA,
        therapeuticAreaOptions: THERAPEUTIC_AREA_OPTIONS,
        selectedProduct,
        setSelectedProduct,
        availableProducts,
        filteredStudies,
        currentStrategy
    };
}
