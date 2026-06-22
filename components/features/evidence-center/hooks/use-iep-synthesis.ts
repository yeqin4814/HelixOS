import { useState } from 'react';
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";

export interface IEPSynthesisContext {
    therapeuticArea?: string;
    product?: string;
}

export function useIEPSynthesis(
    initialStrategy = MOCK_STRATEGY,
    context?: IEPSynthesisContext,
) {
    const [activePillar, setActivePillar] = useState(initialStrategy.pillars[0].id);

    // Overlay the live Focus/Product selection onto the (mock) strategy so the
    // synthesis view reflects whatever the route-layout switcher has selected.
    // A real implementation would fetch the strategy keyed by this context.
    const strategy = {
        ...initialStrategy,
        therapeuticArea: context?.therapeuticArea ?? initialStrategy.therapeuticArea,
        product: context?.product ?? initialStrategy.product,
    };

    return {
        activePillar,
        setActivePillar,
        strategy
    };
}
