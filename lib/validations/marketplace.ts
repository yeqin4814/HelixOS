import { z } from "zod";

export const ComparisonScoreSchema = z.object({
    useCase: z.string(),
    completeness: z.number().min(0).max(100),
    accuracy: z.number().min(0).max(100),
    coverage: z.number().min(0).max(100),
    overall: z.number().min(0).max(100),
});

export const ComparisonSourceSchema = z.object({
    id: z.string(),
    rank: z.number(),
    title: z.string(),
    vendor: z.string(),
    domain: z.string(),
    type: z.string(),
    description: z.string(),
    trustScore: z.number().min(0).max(100),
    freshness: z.string(),
    owner: z.string(),
    tier: z.enum(["Gold", "Silver", "Bronze"]),
    status: z.enum(["Active", "Inactive", "Deprecated"]),
    source: z.string(),
    offering: z.string(),
    size: z.string(),
    rows: z.string(),
    patientsCount: z.string(),
    recordsHistory: z.string(),
    topIndications: z.array(z.string()),
    projectsUsed: z.number(),
    contract: z.object({
        id: z.string(),
        type: z.string(),
        renewal: z.string(),
    }).optional(),
    stakeholders: z.object({
        owner: z.string(),
        steward: z.string(),
        tech: z.string(),
    }).optional(),
    columns: z.array(z.any()).optional(),
    scores: z.array(ComparisonScoreSchema),
});
