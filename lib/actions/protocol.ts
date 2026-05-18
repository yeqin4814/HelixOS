"use server"

import { revalidatePath } from "next/cache"

// Mock in-memory protocol engine storage
const protocols: any[] = [];

export async function createProtocol(data: any) {
    const protocol = {
        ...data,
        id: `prot_${Math.random().toString(36).substring(7)}`,
        createdAt: new Date().toISOString()
    };
    protocols.push(protocol);
    revalidatePath("/protocol-engine");
    return protocol;
}

export async function getProtocols() {
    return protocols;
}
