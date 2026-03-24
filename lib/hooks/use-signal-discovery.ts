import { useState, useEffect, useCallback, useMemo } from 'react';
import { MOCK_SIGNALS, InsightSignal } from '@/lib/insights/signals';
import { useAuth } from '@/components/auth-context';

export function useSignalDiscovery() {
    const [signals, setSignals] = useState<InsightSignal[]>([]);
    const [isScanning, setIsScanning] = useState(false);
    const [hasNewSignals, setHasNewSignals] = useState(false);
    const [selectedSignal, setSelectedSignal] = useState<InsightSignal | null>(null);
    const [lastScanTime, setLastScanTime] = useState<string | null>(null);

    const scanForSignals = useCallback(async () => {
        setIsScanning(true);
        // Simulate API latency
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        setSignals(MOCK_SIGNALS);
        setHasNewSignals(true);
        setLastScanTime(new Date().toISOString());
        setIsScanning(false);
    }, []);

    const markAsRead = useCallback(() => {
        setHasNewSignals(false);
    }, []);

    const { isMedTechUser } = useAuth();

    const filteredSignals = useMemo(() => {
        return signals.filter(signal => 
            isMedTechUser ? signal.zone.startsWith('MedTech') : !signal.zone.startsWith('MedTech')
        );
    }, [signals, isMedTechUser]);

    const selectSignal = useCallback((signal: InsightSignal | null) => {
        setSelectedSignal(signal);
        if (signal) markAsRead();
    }, [markAsRead]);

    // Initial scan on mount
    useEffect(() => {
        scanForSignals();
        
        // Polling every 60 seconds (simulated)
        const interval = setInterval(scanForSignals, 60000);
        return () => clearInterval(interval);
    }, [scanForSignals]);

    return {
        signals: filteredSignals,
        allSignals: signals,
        isScanning,
        hasNewSignals,
        selectedSignal,
        lastScanTime,
        scanForSignals,
        selectSignal,
        markAsRead,
    };
}
