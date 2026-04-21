
const { omopAdapter } = require("./lib/adapters/omopConverter");

async function test() {
    try {
        console.log("Testing getQASamples for 'synthea_conditions'...");
        const res = await omopAdapter.getQASamples('synthea_conditions', 1);
        console.log("RESULT:", JSON.stringify(res, null, 2));
    } catch (e) {
        console.error("ERROR:", e);
    }
}

test();
