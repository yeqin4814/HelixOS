import { z } from 'zod';
export declare const marketplaceTools: ({
    name: string;
    description: string;
    parameters: z.ZodObject<{
        query: z.ZodString;
    }, z.core.$strip>;
    execute: ({ query }: {
        query: string;
    }) => Promise<import("@/lib/types/marketplace").MarketplaceAsset[]>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{}, z.core.$strip>;
    execute: () => Promise<import("@/lib/types/marketplace").DataProduct[]>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{
        title: z.ZodString;
        domain: z.ZodString;
        description: z.ZodString;
        tier: z.ZodEnum<{
            Gold: "Gold";
            Platinum: "Platinum";
            Silver: "Silver";
            Bronze: "Bronze";
        }>;
        useCases: z.ZodArray<z.ZodString>;
        sourceCount: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>;
    execute: (args: any) => Promise<import("@/lib/types/marketplace").DataProduct>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    execute: ({ id }: {
        id: string;
    }) => Promise<import("@/lib/services/marketplace-service").DataQualityReport>;
} | {
    name: string;
    description: string;
    parameters: z.ZodObject<{
        id: z.ZodString;
    }, z.core.$strip>;
    execute: ({ id }: {
        id: string;
    }) => Promise<import("@/lib/services/marketplace-service").LineageNode>;
})[];
//# sourceMappingURL=marketplace-tools.d.ts.map