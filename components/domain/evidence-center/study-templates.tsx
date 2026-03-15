"use client"

import { FileText, BookOpen, GraduationCap, Scale, ShieldCheck, Activity } from "lucide-react"
import { PicoCard } from "./pico-card"

/**
 * Standardized SAP and Publication Templates
 */

export const SAP_TEMPLATES = [
    {
        id: "ich-e9",
        title: "ICH E9 Compliant SAP",
        description: "Full regulatory-grade Statistical Analysis Plan following ICH E9 guidelines.",
        icon: Scale,
        color: "indigo-600" as const,
        tags: ["Regulatory", "Standard"]
    },
    {
        id: "target-trial",
        title: "Target Trial Emulation (TTE)",
        description: "Protocol focused on causal inference and estimands for RWD studies.",
        icon: GraduationCap,
        color: "violet-600" as const,
        tags: ["Causal", "RWE"]
    },
    {
        id: "ich-m14-safety",
        title: "ICH M14 Safety Protocol",
        description: "Aligned with March 2026 FDA standard for pharmacoepidemiological safety studies.",
        icon: ShieldCheck,
        color: "emerald-600" as const,
        tags: ["Safety", "New Standard"]
    },
    {
        id: "meddevice-expansion",
        title: "MedDevice Label Expansion",
        description: "Protocol for RWE-supported label expansion per Feb 2026 FDA guidance.",
        icon: Activity,
        color: "amber-600" as const,
        tags: ["Device", "PMP"]
    }
];

export const PUBLICATION_TEMPLATES = [
    {
        id: "darwin-eu",
        title: "DARWIN EU® Alignment",
        description: "Pre-approved protocol structure for EMA's Data Analysis and Real World Interrogation Network.",
        icon: BookOpen,
        color: "blue-600" as const,
        tags: ["EMA", "Network"]
    },
    {
        id: "nature-medicine",
        title: "Nature Medicine Format",
        description: "Optimized for high-impact clinical discoveries and deep learning studies.",
        icon: BookOpen,
        color: "emerald-600" as const,
        tags: ["High Impact", "Clinical"]
    },
    {
        id: "nejm-brief",
        title: "NEJM Brief Report",
        description: "Structured for concise, impactful real-world evidence summaries.",
        icon: FileText,
        color: "amber-600" as const,
        tags: ["Medical", "Brief"]
    },
    {
        id: "amcp-dossier",
        title: "AMCP Format Dossier",
        description: "Standardized evidence formatting geared towards payer formulary and P&T committees.",
        icon: Scale,
        color: "indigo-600" as const,
        tags: ["Payer", "Value", "HEOR"]
    }
];


interface TemplateGalleryProps {
    type: "sap" | "publication";
    onSelect: (id: string) => void;
}

export function TemplateGallery({ type, onSelect }: TemplateGalleryProps) {
    const templates = type === "sap" ? SAP_TEMPLATES : PUBLICATION_TEMPLATES;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((template) => (
                <div
                    key={template.id}
                    onClick={() => onSelect(template.id)}
                    className="cursor-pointer transition-all hover:scale-[1.02]"
                >
                    <PicoCard
                        icon={template.icon}
                        title={template.title}
                        description={template.description}
                        color={template.color}
                    />
                </div>
            ))}
        </div>
    );
}
