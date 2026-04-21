import { getOpenMetadataConfig, getOpenMetadataLoginPayload } from '../lib/openmetadata/config';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const config = getOpenMetadataConfig(process.env);

async function cleanupDuplicates() {
    console.log(`Connecting to OpenMetadata at ${config.baseUrl}...`);

    // 1. Get Access Token
    const loginRes = await fetch(`${config.baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getOpenMetadataLoginPayload(config))
    });

    if (!loginRes.ok) {
        console.error('Login failed:', await loginRes.text());
        return;
    }

    const { accessToken } = await loginRes.json();
    console.log('Login successful.');

    // 2. List all Data Products
    // Data Products endpoint is /dataProducts
    const dpRes = await fetch(`${config.baseUrl}/dataProducts`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Accept': 'application/json'
        }
    });

    if (!dpRes.ok) {
        console.error('Failed to fetch data products:', await dpRes.text());
        return;
    }

    const { data } = await dpRes.json();
    console.log(`Found ${data.length} data products.`);

    const nameGroups: Record<string, any[]> = {};
    for (const dp of data) {
        const key = dp.displayName || dp.name;
        if (!nameGroups[key]) nameGroups[key] = [];
        nameGroups[key].push(dp);
    }

    for (const [key, group] of Object.entries(nameGroups)) {
        if (group.length > 1) {
            console.log(`Detected ${group.length} instances of "${key}".`);
            
            // Keep the first one, delete the others
            const toDelete = group.slice(1);
            for (const dp of toDelete) {
                console.log(`Deleting duplicate Data Product: ${dp.id} (${dp.name})...`);
                const delRes = await fetch(`${config.baseUrl}/dataProducts/${dp.id}?hardDelete=true`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Accept': 'application/json'
                    }
                });

                if (delRes.ok) {
                    console.log(`Successfully deleted ${dp.id}.`);
                } else {
                    console.error(`Failed to delete ${dp.id}:`, await delRes.text());
                }
            }
        }
    }
    
    if (Object.values(nameGroups).every(g => g.length === 1)) {
        console.log('No duplicate data products found.');
    }
}

cleanupDuplicates();
