import { ProtocolRepository } from "../lib/repositories/protocol-repository";

async function test() {
    console.log("Testing ProtocolRepository.findAll()...");
    try {
        const protocols = await ProtocolRepository.findAll();
        console.log("Protocols found:", protocols.length);
        
        console.log("Testing ProtocolRepository.upsert()...");
        const id = "test-" + Date.now();
        await ProtocolRepository.upsert({
            id,
            title: "Test Protocol",
            status: "draft",
            pico: { population: "P", intervention: "I", comparison: "C", outcome: "O" }
        });
        console.log("Upsert successful.");
        
        const found = await ProtocolRepository.findById(id);
        console.log("Found by ID:", found?.title);
        
        await ProtocolRepository.delete(id);
        console.log("Deleted.");
    } catch (err) {
        console.error("Repository Test Failed:", err);
    }
}

test();
