"use client"

import { FileText, BookOpen, GraduationCap, Scale } from "lucide-react"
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
        color: "blue-500",
        tags: ["Regulatory", "Standard"]
    },
    {
        id: "target-trial",
        title: "Real World Evidence (RWE) study",
        description: "Protocol focused on causal inference and estimands for RWD studies.",
        icon: GraduationCap,
        color: "purple-500",
        tags: ["Causal", "RWE"]
    }
];

export const PUBLICATION_TEMPLATES = [
    {
        id: "nature-medicine",
        title: "Nature Medicine Format",
        description: "Optimized for high-impact clinical discoveries and deep learning studies.",
        icon: BookOpen,
        color: "emerald-500",
        tags: ["High Impact", "Clinical"]
    },
    {
        id: "nejm-brief",
        title: "NEJM Brief Report",
        description: "Structured for concise, impactful real-world evidence summaries.",
        icon: FileText,
        color: "amber-500",
        tags: ["Medical", "Brief"]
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
