"use server"

import { revalidatePath } from "next/cache";

// Mock in-memory evidence studies
let studies: any[] = [
    {
        id: "study_diabetes_rwe",
        title: "T2D Outcomes Study (Syntheia)",
        description: "Evaluating SGLT2 inhibitors vs GLP-1 analogues for cardiovascular risk reduction.",
        status: "active",
        createdAt: new Date().toISOString()
    }
];

export async function createEvidenceStudy(data: any) {
    const study = {
        ...data,
        id: data.id || `study_${Math.random().toString(36).substring(7)}`,
        createdAt: new Date().toISOString(),
        status: data.status || "drafting"
    };
    studies.push(study);
    revalidatePath("/evidence-center");
    return study;
}

export async function getEvidenceStudies() {
    return studies;
}

export async function updateEvidenceStudy(id: string, data: any) {
    const idx = studies.findIndex(s => s.id === id);
    if (idx !== -1) {
        studies[idx] = { ...studies[idx], ...data, lastModified: new Date().toISOString() };
        revalidatePath("/evidence-center");
        return studies[idx];
    }
    return null;
}
