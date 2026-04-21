async function run() {
    try {
        const res = await fetch('http://localhost:3000/api/omop?action=stats&table=test_table_123');
        console.log("Status:", res.status);
        console.log("Body:", await res.text());
    } catch (e) {
        console.error("Fetch failed", e);
    }
}
run();
