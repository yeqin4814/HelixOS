
const { omopAdapter } = require("./lib/adapters/omopConverter");

async function test() {
    try {
        console.log("Checking synthea_conditions mapping...");
        const mapping = await omopAdapter.generateSchemaMapping('synthea_conditions');
        console.log("Mapping:", mapping);
        
        const res = await omopAdapter.getQASamples('synthea_conditions', 1);
        console.log("Sample Result 0:", JSON.stringify(res.samples[0], null, 2));
    } catch (e) {
        console.error("ERROR:", e);
    }
}

test();
