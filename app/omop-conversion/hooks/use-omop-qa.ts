import { useState } from "react";

export const useOmopQA = (stagingTable: string) => {
    const [qaSamples, setQaSamples] = useState<any[]>([]);
    const [isLoadingQa, setIsLoadingQa] = useState(false);
    const [flaggedRows, setFlaggedRows] = useState<Record<number, string>>({});

    const fetchQASamples = async (onConflict?: (record: any) => void) => {
        setIsLoadingQa(true);
        try {
            const res = await fetch(`/api/omop?action=qa&table=${stagingTable}`);
            if (res.ok) {
                const data = await res.json();
                setQaSamples(data.samples || []);

                // Mocking auto-mediator intervention on 1st record for conflict demonstration
                if (data.samples && data.samples.length > 0 && onConflict) {
                    setTimeout(() => onConflict(data.samples[0]), 1000);
                }
                return true;
            }
        } catch (err) {
            console.error("QA Sampling failed", err);
        } finally {
            setIsLoadingQa(false);
        }
    };

    const toggleFlag = (idx: number) => {
        setFlaggedRows(prev => {
            const next = { ...prev };
            if (next[idx]) delete next[idx];
            else next[idx] = "Generic mismatch logic";
            return next;
        });
    };

    return {
        qaSamples,
        isLoadingQa,
        flaggedRows,
        fetchQASamples,
        toggleFlag
    };
};
