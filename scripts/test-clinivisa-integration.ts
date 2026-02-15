import fetch from 'node-fetch';

async function testClinivisa() {
    console.log('Testing Clinivisa Integration (OpenAI Compatible Endpoint)...');
    const url = 'https://clinivisa.com/v1/chat/completions';
    const payload = {
        model: 'qwen3-coder-next:latest',
        messages: [{ role: 'user', content: 'Write a simple python hello world script.' }],
        stream: false
    };

    try {
        const startTime = Date.now();
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ollama'
            },
            body: JSON.stringify(payload)
        });

        const duration = Date.now() - startTime;
        console.log(`Request took ${duration}ms`);

        if (!response.ok) {
            console.error(`Error: ${response.status} ${response.statusText}`);
            const text = await response.text();
            console.error('Response body:', text);
            return;
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data: any = await response.json();
        console.log('Success! Response from Clinivisa:');
        console.log('---------------------------------------------------');
        console.log(data.response);
        console.log('---------------------------------------------------');
    } catch (error: unknown) {
        console.error('Failed to connect to Clinivisa:', error);
    }
}

testClinivisa();
