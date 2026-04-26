"use client";

import dynamic from "next/dynamic";
import { MediatorInterventionModal } from "./mediator-intervention-modal";

const AthenaConceptSelector = dynamic(() => import("@/components/features/agentic-dqm/athena-concept-selector").then(mod => mod.AthenaConceptSelector), { ssr: false });

interface OmopModalsProps {
  isAthenaBrowserOpen: boolean;
  setIsAthenaBrowserOpen: (open: boolean) => void;
  athenaSearchQuery: string;
  handleAthenaSelection: (concept: any) => void;
  isMediatorAlertOpen: boolean;
  setIsMediatorAlertOpen: (open: boolean) => void;
  conflictData: any;
}

export function OmopModals({
  isAthenaBrowserOpen,
  setIsAthenaBrowserOpen,
  athenaSearchQuery,
  handleAthenaSelection,
  isMediatorAlertOpen,
  setIsMediatorAlertOpen,
  conflictData
}: OmopModalsProps) {
  return (
    <>
      {/* Mediator Intervention Modal */}
      <MediatorInterventionModal
        isOpen={isMediatorAlertOpen}
        onClose={() => setIsMediatorAlertOpen(false)}
        conflictData={conflictData}
      />

      {/* Athena Browser Modal */}
      <AthenaConceptSelector
        isOpen={isAthenaBrowserOpen}
        onClose={() => setIsAthenaBrowserOpen(false)}
        initialQuery={athenaSearchQuery}
        onSelect={handleAthenaSelection}
      />
    </>
  );
}
