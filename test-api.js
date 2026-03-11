async function run() {
    try {
        const res = await fetch('http://localhost:3000/api/omop', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: 'upload',
                tableName: 'test_table_123',
                columns: ['col1', 'col2'],
                rows: [['val1', 'val2']]
            })
        });
        console.log("Status:", res.status);
        console.log("Body:", await res.text());
    } catch (e) {
        console.error("Fetch failed", e);
    }
}
run();
