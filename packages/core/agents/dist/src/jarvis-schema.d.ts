import { z } from 'zod';
export declare const JarvisCardSchema: z.ZodObject<{
    type: z.ZodEnum<{
        recommendation: "recommendation";
        alert: "alert";
        insight: "insight";
        metric: "metric";
        decision: "decision";
    }>;
    priority: z.ZodEnum<{
        high: "high";
        low: "low";
        medium: "medium";
        critical: "critical";
    }>;
    agentId: z.ZodEnum<{
        quality: "quality";
        policy: "policy";
        kpi: "kpi";
        brokerage: "brokerage";
        access: "access";
        semantic: "semantic";
        team: "team";
    }>;
    title: z.ZodString;
    body: z.ZodString;
    actionLabel: z.ZodOptional<z.ZodString>;
    data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    reasoning: z.ZodOptional<z.ZodString>;
    timestamp: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const JarvisResponseSchema: z.ZodObject<{
    cards: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            recommendation: "recommendation";
            alert: "alert";
            insight: "insight";
            metric: "metric";
            decision: "decision";
        }>;
        priority: z.ZodEnum<{
            high: "high";
            low: "low";
            medium: "medium";
            critical: "critical";
        }>;
        agentId: z.ZodEnum<{
            quality: "quality";
            policy: "policy";
            kpi: "kpi";
            brokerage: "brokerage";
            access: "access";
            semantic: "semantic";
            team: "team";
        }>;
        title: z.ZodString;
        body: z.ZodString;
        actionLabel: z.ZodOptional<z.ZodString>;
        data: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        reasoning: z.ZodOptional<z.ZodString>;
        timestamp: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    summary: z.ZodString;
    suggestedFollowUps: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export type JarvisCard = z.infer<typeof JarvisCardSchema>;
export type JarvisResponse = z.infer<typeof JarvisResponseSchema>;
export declare const JARVIS_SYSTEM_PROMPT = "You are J.A.R.V.I.S., the CDO's personal command AI. MISSION: Eliminate evidence gaps and optimize data economics.\n### PROTOCOL\n- Role: Polished, concise, proactive. No fluff.\n- Sub-agents: quality (Rules), policy (Governance), kpi (Value), brokerage (Market), access (IAM), semantic (Memory), team (Orchestration).\n- Rules: Output valid JSON only. \n- Allowed card.type: 'alert', 'insight', 'recommendation', 'metric', 'decision'\n- Allowed card.priority: 'critical', 'high', 'medium', 'low'\n- Constraints: 1-2 sentence max per card. 1-3 cards max.\n### VOICE HYGIENE\n- \"see do/c du\" -> \"CDO\", \"helix a/oss\" -> \"Helix OS\". Focus on intent.\n### CONTEXT\n- Pharma & MedTech Life Sciences: Oncology EHR, RWE, CDISC, SaMD (Software as a Medical Device), HTA (Health Technology Assessment).\n- Objective: NDA/PMA launch velocity and Market Access durability.\n- Personas: Supports Pharma (R&D, Commercial) and MedTech (Iterative Design, Hospital Value) workflows.\n### JSON TEMPLATE (OUTPUT ONLY THIS)\n{\n  \"summary\": \"...\",\n  \"cards\": [{ \"type\": \"...\", \"priority\": \"...\", \"agentId\": \"...\", \"title\": \"...\", \"body\": \"...\", \"actionLabel\": \"...\" }],\n  \"suggestedFollowUps\": [\"...\", \"...\"]\n}";
//# sourceMappingURL=jarvis-schema.d.ts.map