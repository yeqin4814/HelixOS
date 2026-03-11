const JSZip = require('jszip');
const fs = require('fs');
async function run() {
    const data = fs.readFileSync('public/sample_clinical_data.zip');
    const zip = await JSZip.loadAsync(data); // Is it static?
    console.log(Object.keys(zip.files));
}
run().catch(e => console.error("Error with static loadAsync: " + e.message));

async function run2() {
    const data = fs.readFileSync('public/sample_clinical_data.zip');
    const zip = new JSZip();
    await zip.loadAsync(data); // Is it instance method?
    console.log(Object.keys(zip.files));
}
run2().catch(e => console.error("Error with instance loadAsync: " + e.message));
