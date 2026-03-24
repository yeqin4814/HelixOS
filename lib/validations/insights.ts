import { z } from "zod";

export const FunctionalZoneSchema = z.enum([
    "Clinical Development",
    "Medical Affairs",
    "Market Access",
    "Commercial Insights",
    "MedTech R&D",
    "MedTech Commercial",
]);

export const StencilParameterSchema = z.object({
    id: z.string(),
    label: z.string(),
    type: z.enum(["select", "range", "text", "boolean"]),
    options: z.array(z.object({
        label: z.string(),
        value: z.string(),
    })).optional(),
    defaultValue: z.union([z.string(), z.number(), z.boolean()]),
});

export const StencilSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    functionalZone: FunctionalZoneSchema,
    isCertified: z.boolean(),
    parameters: z.array(StencilParameterSchema),
    icon: z.string(),
});

export const InsightResultSchema = z.object({
    id: z.string(),
    stencilId: z.string(),
    title: z.string(),
    timestamp: z.string(),
    zone: FunctionalZoneSchema,
    status: z.enum(["completed", "draft", "running"]),
    parameters: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
    summary: z.string().optional(),
});
