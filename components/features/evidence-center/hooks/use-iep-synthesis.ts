import { useState } from 'react';
import { MOCK_STRATEGY } from "@/lib/data/evidence-strategy-mock";

export function useIEPSynthesis(initialStrategy = MOCK_STRATEGY) {
    const [activePillar, setActivePillar] = useState(initialStrategy.pillars[0].id);

    return {
        activePillar,
        setActivePillar,
        strategy: initialStrategy
    };
}
