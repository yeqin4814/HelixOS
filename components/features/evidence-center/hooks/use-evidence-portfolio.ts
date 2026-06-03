import { useEffect, useMemo, useState } from 'react';
import { MOCK_STUDIES, EvidenceStudy } from "@/lib/data/evidence-studies-mock";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";

const PRODUCT_OPTIONS_BY_TA = {
    Oncology: ["Daratumumab", "Nivolumab"],
    Immunology: ["Dupilumab"],
    Cardiometabolic: ["Baxtrostat", "Spironolactone"],
} as const;

type TherapeuticArea = keyof typeof PRODUCT_OPTIONS_BY_TA;
type ProductOption = (typeof PRODUCT_OPTIONS_BY_TA)[TherapeuticArea][number];

const THERAPEUTIC_AREA_OPTIONS = Object.keys(PRODUCT_OPTIONS_BY_TA) as TherapeuticArea[];
const DEFAULT_TA: TherapeuticArea = "Cardiometabolic";
const DEFAULT_PRODUCT: ProductOption = PRODUCT_OPTIONS_BY_TA[DEFAULT_TA][0];

export function useEvidencePortfolio() {
    const [selectedTA, setSelectedTA] = useState<TherapeuticArea>(DEFAULT_TA);
    const [selectedProduct, setSelectedProduct] = useState<ProductOption>(DEFAULT_PRODUCT);

    const availableProducts = PRODUCT_OPTIONS_BY_TA[selectedTA] as readonly ProductOption[];

    useEffect(() => {
        if (!availableProducts.includes(selectedProduct)) {
            setSelectedProduct(availableProducts[0]);
        }
    }, [availableProducts, selectedProduct]);

    const filteredStudies = useMemo(() => 
        MOCK_STUDIES.filter(s => 
            s.therapeuticArea === selectedTA && s.product === selectedProduct
        ),
        [selectedTA, selectedProduct]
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
