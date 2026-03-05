import fetch from 'node-fetch';

async function testClinivisa() {
    console.log('--- Clinivisa Performance & Output Report ---');
    const url = 'https://clinivisa.com/v1/chat/completions';
    const payload = {
        model: 'qwen3.5:122b',
        messages: [{ role: 'user', content: 'What is the current state of clinical trial diversity in 2024?' }],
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

        const durationMs = Date.now() - startTime;

        if (!response.ok) {
            console.error(`Status: ${response.status} ${response.statusText}`);
            return;
        }

        const data: any = await response.json();
        const content = data.choices?.[0]?.message?.content || 'No content';
        const usage = data.usage || {};
        
        console.log(`Total Request Time: ${durationMs}ms`);
        console.log(`Prompt Tokens: ${usage.prompt_tokens || 'Unknown'}`);
        console.log(`Completion Tokens: ${usage.completion_tokens || 'Unknown'}`);
        
        if (usage.completion_tokens) {
            const tokensPerSecond = (usage.completion_tokens / (durationMs / 1000)).toFixed(2);
            console.log(`Tokens per Second: ${tokensPerSecond} t/s`);
        }

        console.log('\n--- Sample Output ---');
        console.log(content.substring(0, 500) + (content.length > 500 ? '...' : ''));
        console.log('--- End of Report ---');

    } catch (error) {
        console.error('Connection Failed:', error);
    }
}

testClinivisa();
