import { useState, useMemo } from 'react';
import { MOCK_STUDIES, EvidenceStudy } from "@/lib/data/evidence-studies-mock";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";

export function useEvidencePortfolio() {
    const [selectedTA, setSelectedTA] = useState("Oncology");
    const [selectedProduct, setSelectedProduct] = useState("Daratumumab");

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
        selectedProduct,
        setSelectedProduct,
        filteredStudies,
        currentStrategy
    };
}
