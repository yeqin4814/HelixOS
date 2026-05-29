import { createContext, createElement, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { MOCK_STUDIES, EvidenceStudy } from "@/lib/data/evidence-studies-mock";
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";

const PRODUCT_OPTIONS_BY_TA = {
    Oncology: ["Daratumumab", "Nivolumab"],
    Immunology: ["Dupilumab"],
    Cardiometabolic: ["Baxtrostat", "Spironolactone"],
    Virology: ["Yeztugo (lenacapavir)"],
} as const;

type TherapeuticArea = keyof typeof PRODUCT_OPTIONS_BY_TA;
type ProductOption = (typeof PRODUCT_OPTIONS_BY_TA)[TherapeuticArea][number];

const THERAPEUTIC_AREA_OPTIONS = Object.keys(PRODUCT_OPTIONS_BY_TA) as TherapeuticArea[];
const DEFAULT_TA: TherapeuticArea = "Cardiometabolic";
const DEFAULT_PRODUCT: ProductOption = PRODUCT_OPTIONS_BY_TA[DEFAULT_TA][0];

type EvidencePortfolioValue = {
    selectedTA: TherapeuticArea;
    setSelectedTA: (value: TherapeuticArea) => void;
    therapeuticAreaOptions: TherapeuticArea[];
    selectedProduct: ProductOption;
    setSelectedProduct: (value: ProductOption) => void;
    availableProducts: readonly ProductOption[];
    filteredStudies: EvidenceStudy[];
    currentStrategy: typeof MOCK_STRATEGY;
};

const STRATEGY_GAP_BY_PRODUCT: Record<ProductOption, string> = {
    Daratumumab: "Optimal Duration & Functional Cure",
    Nivolumab: "Checkpoint Duration & Retreatment Strategy",
    Dupilumab: "Steroid-Sparing Control in Refractory Patients",
    Baxtrostat: "Resistant Hypertension Durability & Adherence",
    Spironolactone: "Hyperkalemia Monitoring Burden",
    "Yeztugo (lenacapavir)": "Long-acting Prevention Persistence & Resistance Surveillance",
};

const EvidencePortfolioContext = createContext<EvidencePortfolioValue | null>(null);

function buildStrategyForProduct(therapeuticArea: TherapeuticArea, product: ProductOption) {
    const gapTitle = STRATEGY_GAP_BY_PRODUCT[product];

    return {
        ...MOCK_STRATEGY,
        id: `IEP-${product.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}`,
        therapeuticArea,
        product,
        pillars: MOCK_STRATEGY.pillars.map((pillar, pillarIndex) => {
            if (pillarIndex !== 0) {
                return pillar;
            }

            return {
                ...pillar,
                gaps: pillar.gaps.map((gap, gapIndex) => {
                    if (gapIndex !== 0) {
                        return gap;
                    }

                    return {
                        ...gap,
                        title: gapTitle,
                        description: `Priority evidence gap for ${product} in ${therapeuticArea.toLowerCase()} planning.`,
                    };
                }),
            };
        }),
            agentInsights: (MOCK_STRATEGY.agentInsights ?? []).map((insight, insightIndex) =>
            insightIndex === 0
                ? {
                    ...insight,
                    text: `${product} field signals indicate the next evidence investment should focus on ${gapTitle.toLowerCase()}.`,
                }
                : insight
        ),
    };
}

function useEvidencePortfolioState(): EvidencePortfolioValue {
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

    const currentStrategy = useMemo(
        () => buildStrategyForProduct(selectedTA, selectedProduct),
        [selectedProduct, selectedTA]
    );

    return useMemo(() => ({
        selectedTA,
        setSelectedTA,
        therapeuticAreaOptions: THERAPEUTIC_AREA_OPTIONS,
        selectedProduct,
        setSelectedProduct,
        availableProducts,
        filteredStudies,
        currentStrategy,
    }), [availableProducts, currentStrategy, filteredStudies, selectedProduct, selectedTA]);
}

export function EvidencePortfolioProvider({ children }: { children: ReactNode }) {
    const value = useEvidencePortfolioState();

    return createElement(EvidencePortfolioContext.Provider, { value }, children);
}

export function useEvidencePortfolio() {
    const context = useContext(EvidencePortfolioContext);
    const fallbackState = useEvidencePortfolioState();

    return context ?? fallbackState;
}
