export const VENDOR_TIERS = {
    VENDOR: 'Vendor',
    PREFERRED: 'Preferred Vendor',
    PREMIER: 'Premier Vendor',
    EMERGING: 'Emerging Partner',
    STRATEGIC: 'Strategic Partner'
} as const;

export type VendorTier = typeof VENDOR_TIERS[keyof typeof VENDOR_TIERS];

export const PARTNERSHIP_PHASES = {
    I_DEFINE_NEEDS: 'Phase I: Define Needs',
    II_III_ASSESSMENT: 'Phase II & III: Strategy & Capability Assessment',
    IV_GOVERNANCE: 'Phase IV: Funding & Governance',
    V_EXECUTION: 'Phase V: Contract Execution',
    VI_ONBOARDING: 'Phase VI: Data Enablement & Monitoring'
} as const;

export type PartnershipPhase = typeof PARTNERSHIP_PHASES[keyof typeof PARTNERSHIP_PHASES];
