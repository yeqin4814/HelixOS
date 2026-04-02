const fs = require('fs');
const Papa = require('papaparse');
const csvText = fs.readFileSync('public/sample_clinical_data.csv', 'utf8');

Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    complete: async (results) => {
        const data = results.data;
        const columns = Object.keys(data[0]);
        const rows = data.map(r => columns.map(c => r[c]));
        const cleanTableName = "upld_test";
        console.log("Cols:", columns);
        console.log("Rows[0]:", rows[0]);
        
        try {
            const fetch = require('node-fetch');
            const res = await fetch('http://localhost:3000/api/omop', {
                method: 'POST',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: 'upload',
                    tableName: cleanTableName,
                    columns,
                    rows,
                })
            });
            console.log(res.status, await res.text());
        } catch(e) {
            console.error("API Error", e);
        }
    }
});
