export const MOCK_RESULTS = [
    {
        id: "INS-001",
        stencilId: "oncology-drift",
        title: "Oncology Patient Drift Detected",
        headline: "A 12% shift in patient enrollment demographics detected in the last quarter for lung cancer trials.",
        summary: "Patient demographic shift requires re-calibration of site selection models.",
        status: "active",
        updatedAt: "2 hours ago",
        domain: "R&D",
        confidence: 0.94,
        metrics: [
            { label: "Drift Score", value: "0.12", trend: "up", change: "+15%" },
            { label: "Confidence", value: "94%", trend: "stable" }
        ],
        impact: "High",
        nextActions: ["Recalibrate Site Selection Model", "Review Recruitment Strategy"]
    },
    {
        id: "INS-002",
        stencilId: "sc-resilience",
        title: "Supply Chain Resilience Opportunity",
        headline: "Diversification of raw material sourcing could reduce supply chain risk by 25%.",
        summary: "Analyzing alternative suppliers in the APAC region.",
        status: "review",
        updatedAt: "5 hours ago",
        domain: "Operations",
        confidence: 0.88,
        metrics: [
            { label: "Risk Reduction", value: "25%", trend: "up" },
            { label: "Lead Time", value: "-14d", trend: "down" }
        ],
        impact: "Medium",
        nextActions: ["Qualify Vendor B", "Risk Assessment Workshop"]
    },
    {
        id: "INS-003",
        stencilId: "comm-coverage",
        title: "Commercial Coverage Optimization",
        headline: "Overlap in territory coverage detected in Northeastern region, impacting 45 HCP accounts.",
        summary: "Territory re-alignment recommended for improved efficiency.",
        status: "active",
        updatedAt: "1 day ago",
        domain: "Commercial",
        confidence: 0.96,
        metrics: [
            { label: "Redundancy Hub", value: "NE-01", trend: "stable" },
            { label: "HCP Impact", value: "45", trend: "up" }
        ],
        impact: "High",
        nextActions: ["Re-map Territory NE-01", "Update Sales CRM"]
    }
];
//# sourceMappingURL=insights-results.js.map