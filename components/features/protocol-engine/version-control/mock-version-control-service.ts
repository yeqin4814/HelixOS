import type { ProtocolBranch, ProtocolCommit } from "@helix/protocol"
import type {
    VersionControlService,
    VersionControlSnapshot,
} from "./version-control-service"
import { findProtocolSummary } from "../fleet/mock-portfolio"

// Typed mock fixtures for the Version Control reference slice. Stands in for the
// git-style document server until the real backend lands, behind the
// VersionControlService seam.

const BASE_TS = "2026-06-12T09:00:00.000Z"

function ts(minutesAfter: number): string {
    return new Date(Date.parse(BASE_TS) + minutesAfter * 60_000).toISOString()
}

const BRANCHES: ProtocolBranch[] = [
    {
        name: "main-protocol",
        baseBranch: null,
        headCommitId: "c-4",
        isProtected: true,
    },
    {
        name: "branch-high-dose-arm",
        baseBranch: "main-protocol",
        headCommitId: "c-6",
        isProtected: false,
    },
]

const COMMITS: ProtocolCommit[] = [
    {
        id: "c-1",
        shortHash: "a3f29c1",
        branch: "main-protocol",
        parentId: null,
        message: "Seed protocol skeleton from intent",
        authorId: "authoring-agent",
        authorName: "Authoring Agent",
        timestamp: ts(2),
        diffs: [
            {
                blockId: "blk-title",
                kind: "insert",
                before: null,
                after: "A Phase II Randomized Trial of HLX-204 in Resistant Hypertension",
            },
            {
                blockId: "blk-background",
                kind: "insert",
                before: null,
                after: "Resistant hypertension affects 10–20% of treated adults…",
            },
        ],
        semanticSummary: {
            text: "Authoring Agent created the protocol skeleton with title and background grounded in PMID:38114502.",
            authorId: "authoring-agent",
        },
    },
    {
        id: "c-2",
        shortHash: "b71d004",
        branch: "main-protocol",
        parentId: "c-1",
        message: "Add inclusion criteria",
        authorId: "authoring-agent",
        authorName: "Authoring Agent",
        timestamp: ts(6),
        diffs: [
            {
                blockId: "blk-inclusion",
                kind: "insert",
                before: null,
                after: "Inclusion: adults 18–75 with office systolic BP ≥ 140 mmHg despite ≥ 3 agents.",
            },
        ],
        semanticSummary: {
            text: "Authoring Agent added inclusion criteria aligned to the ICH-M11 resistant-hypertension definition.",
            authorId: "authoring-agent",
        },
    },
    {
        id: "c-3",
        shortHash: "c92ab18",
        branch: "main-protocol",
        parentId: "c-2",
        message: "Set primary endpoint",
        authorId: "authoring-agent",
        authorName: "Authoring Agent",
        timestamp: ts(7),
        diffs: [
            {
                blockId: "blk-primary-endpoint",
                kind: "insert",
                before: null,
                after: "Primary endpoint: change in mean 24-hour ambulatory systolic BP at week 12.",
            },
        ],
        semanticSummary: {
            text: "Authoring Agent set the primary endpoint to 24-hour ambulatory systolic BP at week 12, citing PMID:37992210.",
            authorId: "authoring-agent",
        },
    },
    {
        id: "c-4",
        shortHash: "d4471f9",
        branch: "main-protocol",
        parentId: "c-3",
        message: "Fix sample size for dropout",
        authorId: "statistician-agent",
        authorName: "Statistician Agent",
        timestamp: ts(9),
        diffs: [
            {
                blockId: "blk-sample-size",
                kind: "modify",
                before: "Sample size: 196 subjects (98 per arm) for 90% power.",
                after: "Sample size: 220 subjects (110 per arm) for 90% power, inflated for a 12% predicted dropout rate.",
            },
        ],
        semanticSummary: {
            text: "Statistician Agent increased the sample size by 24 subjects (98→110 per arm) to adjust for a 12% predicted dropout rate.",
            authorId: "statistician-agent",
        },
    },
    {
        id: "c-5",
        shortHash: "e08c2aa",
        branch: "branch-high-dose-arm",
        parentId: "c-4",
        message: "Fork: add high-dose arm",
        authorId: "human",
        authorName: "Dr. Imani Okafor",
        timestamp: ts(20),
        diffs: [
            {
                blockId: "blk-arms",
                kind: "insert",
                before: null,
                after: "Add a third arm receiving HLX-204 at 2× the standard dose.",
            },
        ],
        semanticSummary: {
            text: "Study Physician forked main-protocol to explore a high-dose third arm.",
            authorId: "human",
        },
    },
    {
        id: "c-6",
        shortHash: "f1a9d3e",
        branch: "branch-high-dose-arm",
        parentId: "c-5",
        message: "Re-power for 3 arms",
        authorId: "statistician-agent",
        authorName: "Statistician Agent",
        timestamp: ts(24),
        diffs: [
            {
                blockId: "blk-sample-size",
                kind: "modify",
                before: "Sample size: 220 subjects (110 per arm) for 90% power, inflated for a 12% predicted dropout rate.",
                after: "Sample size: 330 subjects (110 per arm × 3 arms) for 90% power with Bonferroni-adjusted pairwise comparisons.",
            },
        ],
        semanticSummary: {
            text: "Statistician Agent re-powered the study for three arms (330 total), applying a Bonferroni correction to preserve family-wise α.",
            authorId: "statistician-agent",
        },
    },
]

function clone(s: VersionControlSnapshot): VersionControlSnapshot {
    return structuredClone(s)
}

export function createMockVersionControlService(
    protocolId?: string,
): VersionControlService {
    const snapshot: VersionControlSnapshot = {
        protocolTitle:
            findProtocolSummary(protocolId)?.title ??
            "HLX-204 Resistant Hypertension — Phase II",
        branches: BRANCHES.map((b) => ({ ...b })),
        commits: [...COMMITS].reverse(), // newest first
        activeBranch: "main-protocol",
    }

    return {
        async load() {
            return clone(snapshot)
        },
        async selectBranch(branch) {
            snapshot.activeBranch = branch
            return clone(snapshot)
        },
    }
}
