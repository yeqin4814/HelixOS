
import fetch from 'node-fetch';

async function checkTags() {
    console.log("Checking Ollama Tags at https://clinivisa.com/api/tags...");
    try {
        const response = await fetch('https://clinivisa.com/api/tags');
        if (!response.ok) {
            throw new Error(`Failed to fetch tags: ${response.status} ${response.statusText}`);
        }
        const data = await response.json() as any;
        console.log("Response Status:", response.status);
        console.log("Available Models:");
        if (data.models) {
            data.models.forEach((m: any) => console.log(` - ${m.name}`));
        } else {
            console.log("No models field in response:", data);
        }
    } catch (error) {
        console.error("Error checking tags:", error instanceof Error ? error.message : error);
    }
}

checkTags();
