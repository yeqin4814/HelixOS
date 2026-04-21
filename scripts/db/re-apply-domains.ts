import { getOpenMetadataConfig, getOpenMetadataLoginPayload } from '../lib/openmetadata/config';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const config = getOpenMetadataConfig(process.env);

const MAPPING = {
    "Trial Design Cohort": "RD",
    "Sales Planning Analytics": "Commercial",
    "Care Gaps Engine": "Medical",
    "Precision Treatment Response": "RD",
    "RWE Safety Signal Detection": "Safety",
    "Omnichannel Marketing 360": "Commercial",
    "KOL Influence Map": "Medical",
    "Supply Chain Risk Monitor": "Operations"
};

async function reApplyDomains() {
    console.log(`Connecting to OpenMetadata at ${config.baseUrl}...`);

    // 1. Get Access Token
    const loginRes = await fetch(`${config.baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getOpenMetadataLoginPayload(config))
    });

    if (!loginRes.ok) throw new Error('Login failed');
    const { accessToken } = await loginRes.json();

    // 2. Fetch all Domains to build ID map
    const domainRes = await fetch(`${config.baseUrl}/domains`, {
        headers: { 'Authorization': `Bearer ${accessToken}`, 'Accept': 'application/json' }
    });
    const domainData = await domainRes.json();
    const domainMap: Record<string, any> = {};
    for (const d of domainData.data) {
        domainMap[d.displayName || d.name] = d;
        domainMap[d.name] = d; // Also map by name
    }

    console.log(`Available Domain map keys: ${Object.keys(domainMap).join(', ')}`);

    // 3. Fetch all Data Products
    const dpRes = await fetch(`${config.baseUrl}/dataProducts`, {
        headers: { 'Authorization': `Bearer ${accessToken}`, 'Accept': 'application/json' }
    });
    const { data: dataProducts } = await dpRes.json();

    for (const dp of dataProducts) {
        const title = dp.displayName || dp.name;
        const targetDomainName = (MAPPING as Record<string, string>)[title];

        if (targetDomainName) {
            const domain = domainMap[targetDomainName];
            if (domain) {
                console.log(`Applying domain "${targetDomainName}" to "${title}" (${dp.id})...`);
                
                // Use JSON-PATCH to update domain
                // The field is usually 'domain'
                const patch = [
                    {
                        op: 'add',
                        path: '/domains',
                        value: [
                            {
                                id: domain.id,
                                type: 'domain',
                                name: domain.name,
                                displayName: domain.displayName || domain.name
                            }
                        ]
                    }
                ];

                const patchRes = await fetch(`${config.baseUrl}/dataProducts/${dp.id}`, {
                    method: 'PATCH',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json-patch+json'
                    },
                    body: JSON.stringify(patch)
                });

                if (patchRes.ok) {
                    console.log(`Successfully tagged "${title}".`);
                } else {
                    console.error(`Failed to tag "${title}":`, await patchRes.text());
                }
            } else {
                console.warn(`Target domain "${targetDomainName}" not found in OpenMetadata for product "${title}".`);
            }
        }
    }
}

reApplyDomains();
